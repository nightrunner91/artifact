"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteView } from "@/components/SiteShell";
import { pageHref, type Site, type SiteVersion, type SnapshotPage } from "@/content/sites";
import { snapshotQueryOptions } from "@/lib/queries";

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

function scrollFrameAt(
  frame: HTMLIFrameElement,
  clientX: number,
  clientY: number,
  deltaX: number,
  deltaY: number,
) {
  let win: Window | null = null;
  let doc: Document | null = null;
  try {
    win = frame.contentWindow;
    doc = frame.contentDocument;
  } catch {
    return;
  }
  if (!win || !doc) return;

  const rect = frame.getBoundingClientRect();
  let target =
    (doc.scrollingElement as HTMLElement | null) ?? doc.documentElement;
  let element = doc.elementFromPoint(
    clientX - rect.left,
    clientY - rect.top,
  ) as HTMLElement | null;

  while (element && element !== doc.body && element !== doc.documentElement) {
    const style = win.getComputedStyle(element);
    const scrollsY =
      element.scrollHeight > element.clientHeight &&
      /(auto|scroll)/.test(style.overflowY);
    const scrollsX =
      element.scrollWidth > element.clientWidth &&
      /(auto|scroll)/.test(style.overflowX);
    if (scrollsY || scrollsX) {
      target = element;
      break;
    }
    element = element.parentElement;
  }

  if (deltaY) target.scrollTop += deltaY;
  if (deltaX) target.scrollLeft += deltaX;
}

/* Снимок готов к показу, как только браузер разобрал документ и загрузил
   его стили. Событие load ждать нельзя: внешние счётчики и скрипты из
   архивных страниц могут отвечать секундами. */
function isFrameContentReady(
  frame: HTMLIFrameElement,
  expectedHref: string,
  ignorePendingStyles = false,
): boolean {
  let doc: Document | null = null;
  try {
    doc = frame.contentDocument;
    if (!doc || doc.URL !== expectedHref) return false;
    if (!doc.body || doc.body.childElementCount === 0) return false;
    if (!ignorePendingStyles) {
      const stylesheets = doc.querySelectorAll<HTMLLinkElement>(
        'link[rel~="stylesheet" i]',
      );
      for (const link of stylesheets) {
        if (!link.sheet) return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export default function Viewer({ site }: { site: Site }) {
  const {
    version: currentVersion,
    activePage,
    resolved: urlPageResolved,
  } = useSiteView();
  const pages = currentVersion.pages;

  const activeKey = frameKey(currentVersion, activePage);
  const { data: activeSnapshot } = useQuery(
    snapshotQueryOptions(site, activePage),
  );

  const nextLayerId = useRef(1);
  const frameRefs = useRef(new Map<number, HTMLIFrameElement>());
  const shieldRef = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<FrameLayer[]>(() => [
    {
      id: 0,
      key: frameKey(currentVersion, activePage),
      version: currentVersion,
      page: activePage,
      loaded: true,
    },
  ]);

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

  /* Щит не пропускает клики и наведение в iframe, но прокрутку передаём
     активному снимку вручную. */
  useEffect(() => {
    const shield = shieldRef.current;
    if (!shield) return;

    const activeFrame = () =>
      shield
        .closest(".vstage")
        ?.querySelector<HTMLIFrameElement>(".vframe.is-visible") ?? null;

    const onWheel = (event: WheelEvent) => {
      const frame = activeFrame();
      if (!frame) return;
      event.preventDefault();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? frame.clientHeight || 1
            : 1;
      scrollFrameAt(
        frame,
        event.clientX,
        event.clientY,
        event.deltaX * unit,
        event.deltaY * unit,
      );
    };

    let lastTouch: { x: number; y: number } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        lastTouch = null;
        return;
      }
      const touch = event.touches[0];
      lastTouch = { x: touch.clientX, y: touch.clientY };
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!lastTouch || event.touches.length !== 1) return;
      const frame = activeFrame();
      if (!frame) return;
      event.preventDefault();
      const touch = event.touches[0];
      const deltaX = lastTouch.x - touch.clientX;
      const deltaY = lastTouch.y - touch.clientY;
      lastTouch = { x: touch.clientX, y: touch.clientY };
      scrollFrameAt(
        frame,
        touch.clientX,
        touch.clientY,
        deltaX,
        deltaY,
      );
    };
    const onTouchEnd = () => {
      lastTouch = null;
    };

    shield.addEventListener("wheel", onWheel, { passive: false });
    shield.addEventListener("touchstart", onTouchStart, { passive: true });
    shield.addEventListener("touchmove", onTouchMove, { passive: false });
    shield.addEventListener("touchend", onTouchEnd);
    shield.addEventListener("touchcancel", onTouchEnd);

    return () => {
      shield.removeEventListener("wheel", onWheel);
      shield.removeEventListener("touchstart", onTouchStart);
      shield.removeEventListener("touchmove", onTouchMove);
      shield.removeEventListener("touchend", onTouchEnd);
      shield.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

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

  /* Показываем новый снимок сразу после разбора документа и загрузки CSS,
     не дожидаясь внешних счётчиков и медленных картинок. */
  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    const startedAt = performance.now();

    const tick = () => {
      if (cancelled) return;
      let pending = false;
      const readyIds: number[] = [];
      /* Битая ссылка на CSS (она есть в старых снимках) не должна
         задерживать показ страницы. */
      const ignorePendingStyles = performance.now() - startedAt > 350;

      for (const layer of layers) {
        if (layer.loaded) continue;
        const frame = frameRefs.current.get(layer.id);
        if (!frame) {
          pending = true;
          continue;
        }
        const expectedHref = new URL(
          pageHref(site, layer.page),
          window.location.href,
        ).href;
        if (
          isFrameContentReady(frame, expectedHref, ignorePendingStyles)
        ) {
          readyIds.push(layer.id);
        } else {
          pending = true;
        }
      }

      if (readyIds.length > 0) {
        for (const id of readyIds) {
          prepareFrame(frameRefs.current.get(id) ?? null);
        }
        setLayers((previous) =>
          previous.map((layer) =>
            readyIds.includes(layer.id) && !layer.loaded
              ? { ...layer, loaded: true }
              : layer,
          ),
        );
      }

      if (pending) raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [layers, prepareFrame, site]);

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
  const activeLoaded = layers.some(
    (layer) => layer.key === activeKey && layer.loaded,
  );

  return (
    <div className="viewer-page">
      <main
        className={`vstage${activeLoaded ? "" : " is-loading"}`}
        id="stage"
      >
        {layers.map((layer, index) => {
          const visible = index === lastLoadedIndex;
          return (
            <iframe
              key={layer.id}
              className={`vframe${visible ? " is-visible" : ""}`}
              src={
                layer.key === activeKey && activeSnapshot
                  ? activeSnapshot.href
                  : pageHref(site, layer.page)
              }
              title={layer.page.frameTitle}
              sandbox="allow-same-origin allow-scripts"
              inert={true}
              aria-hidden="true"
              tabIndex={-1}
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
        <div
          ref={shieldRef}
          className="vshield"
          aria-hidden="true"
          onContextMenu={(event) => event.preventDefault()}
        />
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
