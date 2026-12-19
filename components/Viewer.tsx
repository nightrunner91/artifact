"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { pageHref, type Site, type SiteVersion, type SnapshotPage } from "@/content/sites";

const VIRTUAL_WIDTH = 1280;
const SCALE_KEY = "artifact-view-scale";

type ScaleMode = "fit" | "actual";

type FrameLayer = {
  id: number;
  key: string;
  version: SiteVersion;
  page: SnapshotPage;
  loaded: boolean;
};

function currentPageFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get("page") || "main";
}

function versionFromUrl(site: Site): SiteVersion | undefined {
  const segments = window.location.pathname.split("/").filter(Boolean);
  if (segments[0] !== site.id) return undefined;
  return site.versions.find((item) => String(item.year) === segments[1]);
}

function frameKey(version: SiteVersion, page: SnapshotPage): string {
  return `${version.year}:${page.file}`;
}

export default function Viewer({
  site,
  version,
}: {
  site: Site;
  version: SiteVersion;
}) {
  const [currentVersion, setCurrentVersion] = useState(version);
  const [urlPageResolved, setUrlPageResolved] = useState(false);
  const pages = currentVersion.pages;
  const mainPage = pages.find((page) => page.id === "main") ?? pages[0];

  const barRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);

  const [activePageId, setActivePageId] = useState(mainPage.id);
  const [scaleMode, setScaleMode] = useState<ScaleMode>("fit");
  const [canScale, setCanScale] = useState(false);

  const activePage =
    pages.find((page) => page.id === activePageId) ?? mainPage;
  const activeKey = frameKey(currentVersion, activePage);

  const nextLayerId = useRef(1);
  const frameRefs = useRef(new Map<number, HTMLIFrameElement>());
  const [layers, setLayers] = useState<FrameLayer[]>(() => [
    {
      id: 0,
      key: frameKey(version, mainPage),
      version,
      page: mainPage,
      loaded: true,
    },
  ]);

  const scaleModeRef = useRef<ScaleMode>("fit");

  const findPage = useCallback(
    (name: string, list: SnapshotPage[] = pages): SnapshotPage | undefined =>
      list.find((page) => page.id === name),
    [pages],
  );

  const updateBarHeight = useCallback(() => {
    const bar = barRef.current;
    if (!bar) return;
    const height = `${bar.offsetHeight}px`;
    if (document.documentElement.style.getPropertyValue("--bar-h") !== height) {
      document.documentElement.style.setProperty("--bar-h", height);
    }
  }, []);

  const layoutFrame = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const frames = stage.querySelectorAll<HTMLIFrameElement>(".vframe");
    if (!frames.length) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const can = width < VIRTUAL_WIDTH;
    setCanScale((previous) => (previous === can ? previous : can));

    const fit = can && scaleModeRef.current === "fit";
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

  /* Начальная страница из ?page=. */
  useEffect(() => {
    const name = currentPageFromUrl();
    const page = findPage(name);
    if (page) setActivePageId(page.id);
    setUrlPageResolved(true);
  }, [findPage]);

  /* Переключение страниц и годов через историю браузера. */
  useEffect(() => {
    const onPopState = () => {
      const nextVersion = versionFromUrl(site) ?? version;
      const nextMain =
        nextVersion.pages.find((page) => page.id === "main") ??
        nextVersion.pages[0];
      const page =
        nextVersion.pages.find((item) => item.id === currentPageFromUrl()) ??
        nextMain;
      setCurrentVersion(nextVersion);
      setActivePageId(page.id);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [site, version]);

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

  /* Размер панели, масштаб снимка на узких экранах, сохранённый режим. */
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SCALE_KEY);
      if (saved === "actual" || saved === "fit") {
        scaleModeRef.current = saved;
        setScaleMode(saved);
      }
    } catch {}

    const onResize = () => {
      updateBarHeight();
      layoutFrame();
    };

    updateBarHeight();
    layoutFrame();
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);

    let barObserver: ResizeObserver | undefined;
    let stageObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      if (barRef.current) {
        barObserver = new ResizeObserver(onResize);
        barObserver.observe(barRef.current);
      }
      if (stageRef.current) {
        stageObserver = new ResizeObserver(layoutFrame);
        stageObserver.observe(stageRef.current);
      }
    }

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      barObserver?.disconnect();
      stageObserver?.disconnect();
    };
  }, [layoutFrame, updateBarHeight]);

  useEffect(() => {
    layoutFrame();
  }, [scaleMode, layers.length, layoutFrame]);

  const pushUrl = useCallback(
    (targetVersion: SiteVersion, targetPage: SnapshotPage) => {
      const targetMain =
        targetVersion.pages.find((page) => page.id === "main") ??
        targetVersion.pages[0];
      const query =
        targetPage.id === targetMain.id
          ? ""
          : `?page=${encodeURIComponent(targetPage.id)}`;
      const url = `/${site.id}/${targetVersion.year}/${query}`;
      try {
        window.history.pushState(
          { page: targetPage.id, version: targetVersion.year },
          "",
          url,
        );
      } catch {}
    },
    [site.id],
  );

  const navigateToPage = useCallback(
    (name: string, push: boolean) => {
      const page = findPage(name);
      if (!page) return;
      setActivePageId(page.id);
      if (push) pushUrl(currentVersion, page);
    },
    [currentVersion, findPage, pushUrl],
  );

  const navigateToVersion = useCallback(
    (targetVersion: SiteVersion, push: boolean) => {
      const targetMain =
        targetVersion.pages.find((page) => page.id === "main") ??
        targetVersion.pages[0];
      const targetPage =
        targetVersion.pages.find((page) => page.id === activePage.id) ??
        targetMain;
      setCurrentVersion(targetVersion);
      setActivePageId(targetPage.id);
      if (push) pushUrl(targetVersion, targetPage);
    },
    [activePage.id, pushUrl],
  );

  const handlePageClick = (
    event: MouseEvent<HTMLAnchorElement>,
    page: SnapshotPage,
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    navigateToPage(page.id, true);
  };

  const handleYearClick = (
    event: MouseEvent<HTMLAnchorElement>,
    targetVersion: SiteVersion,
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    navigateToVersion(targetVersion, true);
  };

  const toggleScale = () => {
    const next: ScaleMode = scaleModeRef.current === "fit" ? "actual" : "fit";
    scaleModeRef.current = next;
    try {
      sessionStorage.setItem(SCALE_KEY, next);
    } catch {}
    setScaleMode(next);
    layoutFrame();
  };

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

  const toggleLabel =
    scaleMode === "fit"
      ? "Показать страницу в натуральную величину"
      : "Вписать страницу по ширине экрана";

  let lastLoadedIndex = -1;
  for (let index = layers.length - 1; index >= 0; index -= 1) {
    if (layers[index].loaded) {
      lastLoadedIndex = index;
      break;
    }
  }

  return (
    <div className="viewer-page">
      <header className="vbar" id="vbar" ref={barRef}>
        <div className="vbar__main">
          <a className="vbrand" href="/" aria-label="Артефакт, на главную">
            <span className="vbrand__mark" aria-hidden="true">
              А
            </span>
            <span className="vbrand__name">Артефакт</span>
          </a>
          <span className="vbar__site">{site.title}</span>
          <nav className="vyears" aria-label="Год снимка">
            {site.versions.map((item) => {
              const active = item.year === currentVersion.year;
              const targetMain =
                item.pages.find((page) => page.id === "main") ?? item.pages[0];
              const targetPage = item.pages.find(
                (page) => page.id === activePage.id,
              );
              const pageQuery =
                targetPage && targetPage.id !== targetMain.id
                  ? `?page=${encodeURIComponent(targetPage.id)}`
                  : "";
              return (
                <a
                  key={item.year}
                  className={`vyear${active ? " is-active" : ""}`}
                  href={`/${site.id}/${item.year}/${pageQuery}`}
                  aria-current={active ? "page" : undefined}
                  onClick={(event) => handleYearClick(event, item)}
                >
                  {item.year}
                </a>
              );
            })}
          </nav>
          {pages.length > 1 ? (
            <nav className="vpages" aria-label="Страницы снимка">
              {pages.map((page) => {
                const active = page.id === activePage.id;
                return (
                  <a
                    key={page.id}
                    className={`vpage${active ? " is-active" : ""}`}
                    href={`?page=${encodeURIComponent(page.id)}`}
                    aria-current={active ? "page" : undefined}
                    title={page.hint}
                    onClick={(event) => handlePageClick(event, page)}
                  >
                    {page.label}
                  </a>
                );
              })}
            </nav>
          ) : (
            <div className="vpages" aria-label="Страницы снимка">
              <span className="vpage is-active" aria-current="page">
                {pages[0].label}
              </span>
            </div>
          )}
          <div className="vbar__tools">
            <button
              className="vtool"
              type="button"
              id="scaleToggle"
              hidden={!canScale}
              onClick={toggleScale}
              aria-label={toggleLabel}
              aria-pressed={scaleMode === "actual"}
            >
              {scaleMode === "fit" ? "100%" : "Вписать"}
            </button>
            <a
              className="vbar__origin"
              id="originLink"
              href={activePage.original}
              target="_blank"
              rel="noopener"
              aria-label={`Открыть оригинальный снимок ${currentVersion.year} года в веб-архиве`}
            >
              <span className="vbar__origin-text">Оригинал</span>{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </header>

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
