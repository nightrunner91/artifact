"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteView } from "@/components/SiteShell";
import { pageHref, type Site, type SiteVersion, type SnapshotPage } from "@/content/sites";

const VIRTUAL_WIDTH = 1280;

type FrameLayer = {
  id: number;
  key: string;
  version: SiteVersion;
  page: SnapshotPage;
  loaded: boolean;
};

function frameKey(version: SiteVersion, page: SnapshotPage): string {
  return `${version.year}:${page.file}`;
}

export default function Viewer({ site }: { site: Site }) {
  const {
    version: currentVersion,
    activePage,
    resolved: urlPageResolved,
  } = useSiteView();
  const pages = currentVersion.pages;

  const stageRef = useRef<HTMLElement>(null);

  const activeKey = frameKey(currentVersion, activePage);

  const nextLayerId = useRef(1);
  const frameRefs = useRef(new Map<number, HTMLIFrameElement>());
  const [layers, setLayers] = useState<FrameLayer[]>(() => [
    {
      id: 0,
      key: frameKey(currentVersion, activePage),
      version: currentVersion,
      page: activePage,
      loaded: true,
    },
  ]);

  const layoutFrame = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const frames = stage.querySelectorAll<HTMLIFrameElement>(".vframe");
    if (!frames.length) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const fit = width < VIRTUAL_WIDTH;
    const scale = fit ? width / VIRTUAL_WIDTH : 1;
    frames.forEach((frame) => {
      if (fit) {
        frame.style.width = `${VIRTUAL_WIDTH}px`;
        frame.style.height = `${Math.ceil(height / scale)}px`;
        frame.style.transform = `scale(${scale})`;
      } else {
        frame.style.width = "100%";
        frame.style.height = "100%";
        frame.style.transform = "none";
      }
    });
  }, []);

  /* Заголовок вкладки для активной страницы. Next выставляет заголовок из
     метаданных страницы после гидратации, поэтому возвращаем своё значение,
     если его перезаписали. */
  useEffect(() => {
    const desired = activePage.title;
    document.title = desired;

    const applyTitle = () => {
      if (document.title !== desired) document.title = desired;
    };
    const timer = window.setTimeout(applyTitle, 0);
    const frame = window.requestAnimationFrame(applyTitle);
    const observer = new MutationObserver(applyTitle);
    observer.observe(document.head, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    window.addEventListener("load", applyTitle);

    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("load", applyTitle);
    };
  }, [activePage]);

  /* Каждый переход добавляет новый слой iframe. Старый остаётся видимым,
     пока новый не загрузится, затем слои плавно сменяют друг друга. */
  useEffect(() => {
    setLayers((previous) => {
      if (previous[previous.length - 1]?.key === activeKey) return previous;
      return [
        ...previous,
        {
          id: nextLayerId.current++,
          key: activeKey,
          version: currentVersion,
          page: activePage,
          loaded: false,
        },
      ];
    });
  }, [activeKey, currentVersion, activePage]);

  /* Показываем просмотрщик, когда нужная страница из адреса уже отрисована. */
  useEffect(() => {
    if (!urlPageResolved) return;
    let last = -1;
    for (let index = layers.length - 1; index >= 0; index -= 1) {
      if (layers[index].loaded) {
        last = index;
        break;
      }
    }
    if (last >= 0 && layers[last].key === activeKey) {
      document.documentElement.classList.remove("is-page-pending");
    }
  }, [urlPageResolved, layers, activeKey]);

  /* Убираем старые слои после завершения плавного перехода. */
  useEffect(() => {
    let lastLoaded = -1;
    for (let index = layers.length - 1; index >= 0; index -= 1) {
      if (layers[index].loaded) {
        lastLoaded = index;
        break;
      }
    }
    if (lastLoaded <= 0) return;

    const timer = window.setTimeout(() => {
      setLayers((previous) => {
        let last = -1;
        for (let index = previous.length - 1; index >= 0; index -= 1) {
          if (previous[index].loaded) {
            last = index;
            break;
          }
        }
        return last > 0 ? previous.slice(last) : previous;
      });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [layers]);

  /* Масштаб снимка на узких экранах. */
  useEffect(() => {
    const onResize = () => layoutFrame();

    layoutFrame();
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);

    let stageObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && stageRef.current) {
      stageObserver = new ResizeObserver(layoutFrame);
      stageObserver.observe(stageRef.current);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      stageObserver?.disconnect();
    };
  }, [layoutFrame]);

  useEffect(() => {
    layoutFrame();
  }, [layers.length, layoutFrame]);

  /* Внешние ссылки внутри снимка открываем в новой вкладке, чтобы просмотрщик
     не терял страницу. */
  const prepareFrame = useCallback((frame: HTMLIFrameElement | null) => {
    if (!frame) return;
    try {
      const doc = frame.contentDocument;
      if (!doc) return;

      const links = doc.querySelectorAll<HTMLAnchorElement>("a[href]");
      links.forEach((link) => {
        const href = link.getAttribute("href") || "";
        if (/^https?:/i.test(href) || href.indexOf("//") === 0) {
          link.setAttribute("target", "_blank");
          link.setAttribute("rel", "noopener");
        }
      });

      /* Документ мог загрузиться до гидратации: пересканирование ссылок
         безопасно, а обработчик клика ставим только один раз. */
      const preparedDoc = doc as Document & {
        __artifactLinksPrepared?: boolean;
      };
      if (preparedDoc.__artifactLinksPrepared) return;
      preparedDoc.__artifactLinksPrepared = true;

      doc.addEventListener(
        "click",
        (event) => {
          let target = event.target as Node | null;
          while (target && target !== doc && target.nodeType !== 1) {
            target = target.parentNode;
          }
          if (!target || target.nodeType !== 1) return;
          const element = target as Element;
          if (!element.closest) return;
          const link = element.closest("a[href]") as HTMLAnchorElement | null;
          if (!link) return;
          const href = link.getAttribute("href") || "";
          if (/^https?:/i.test(href) || href.indexOf("//") === 0) {
            event.preventDefault();
            window.open(link.href, "_blank", "noopener");
          }
        },
        true,
      );
    } catch {
      /* Если документ недоступен, оставляем ссылки как есть. */
    }
  }, []);

  const handleFrameLoad = useCallback(
    (id: number, frame: HTMLIFrameElement) => {
      prepareFrame(frame);
      setLayers((previous) =>
        previous.map((layer) =>
          layer.id === id && !layer.loaded
            ? { ...layer, loaded: true }
            : layer,
        ),
      );
    },
    [prepareFrame],
  );

  /* iframe может успеть загрузиться до гидратации — тогда React не получит
     его onLoad. Сканируем документ после монтирования слоёв. */
  useEffect(() => {
    const prepareAll = () => {
      layers.forEach((layer) => {
        prepareFrame(frameRefs.current.get(layer.id) ?? null);
      });
    };

    prepareAll();
    const raf = window.requestAnimationFrame(prepareAll);
    const timer = window.setTimeout(prepareAll, 250);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [layers, prepareFrame]);

  let lastLoadedIndex = -1;
  for (let index = layers.length - 1; index >= 0; index -= 1) {
    if (layers[index].loaded) {
      lastLoadedIndex = index;
      break;
    }
  }

  return (
    <div className="viewer-page">
      <main className="vstage" id="stage" ref={stageRef}>
        {layers.map((layer, index) => {
          const visible = index === lastLoadedIndex;
          return (
            <iframe
              key={layer.id}
              className={`vframe${visible ? " is-visible" : ""}`}
              src={pageHref(site, layer.page)}
              title={layer.page.frameTitle}
              aria-hidden={visible ? undefined : true}
              tabIndex={visible ? undefined : -1}
              style={{ zIndex: index + 1 }}
              ref={(node) => {
                if (node) frameRefs.current.set(layer.id, node);
                else frameRefs.current.delete(layer.id);
              }}
              onLoad={(event) =>
                handleFrameLoad(layer.id, event.currentTarget)
              }
            />
          );
        })}
        <noscript>
          <p className="vnoscript">
            Для переключения {pages.length > 1 ? "страниц" : "версий"} включите
            JavaScript.{" "}
            {pages.map((page, index) => (
              <span key={page.id}>
                {index > 0 ? (index === pages.length - 1 ? " или " : ", ") : null}
                <a href={pageHref(site, page)}>
                  Открыть {page.direct} напрямую
                </a>
              </span>
            ))}
            .
          </p>
        </noscript>
      </main>
    </div>
  );
}
