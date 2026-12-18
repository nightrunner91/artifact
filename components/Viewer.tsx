"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { pageHref, type Site, type SiteVersion, type SnapshotPage } from "@/content/sites";

const VIRTUAL_WIDTH = 1280;
const SCALE_KEY = "artifact-view-scale";

type ScaleMode = "fit" | "actual";

function currentPageFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get("page") || "main";
}

export default function Viewer({
  site,
  version,
}: {
  site: Site;
  version: SiteVersion;
}) {
  const pages = version.pages;
  const mainPage = pages.find((page) => page.id === "main") ?? pages[0];

  const barRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const [activePageId, setActivePageId] = useState(mainPage.id);
  const [scaleMode, setScaleMode] = useState<ScaleMode>("fit");
  const [canScale, setCanScale] = useState(false);

  const scaleModeRef = useRef<ScaleMode>("fit");
  const activePage =
    pages.find((page) => page.id === activePageId) ?? mainPage;

  const findPage = useCallback(
    (name: string): SnapshotPage | undefined =>
      pages.find((page) => page.id === name),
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
    const frame = frameRef.current;
    if (!stage || !frame) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const can = width < VIRTUAL_WIDTH;
    setCanScale((previous) => (previous === can ? previous : can));

    if (can && scaleModeRef.current === "fit") {
      const scale = width / VIRTUAL_WIDTH;
      frame.style.width = `${VIRTUAL_WIDTH}px`;
      frame.style.height = `${Math.ceil(height / scale)}px`;
      frame.style.transform = `scale(${scale})`;
    } else {
      frame.style.width = "100%";
      frame.style.height = "100%";
      frame.style.transform = "none";
    }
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

  /* Переключение страниц по ?page=, состояние из адреса и история. */
  useEffect(() => {
    const name = currentPageFromUrl();
    if (name !== mainPage.id) {
      const page = findPage(name);
      if (page) setActivePageId(page.id);
    }

    const onPopState = () => {
      const next = currentPageFromUrl();
      const page = findPage(next);
      if (page) setActivePageId(page.id);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [findPage, mainPage.id]);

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
  }, [scaleMode, layoutFrame]);

  const navigateToPage = useCallback(
    (name: string, push: boolean) => {
      const page = findPage(name);
      if (!page) return;
      setActivePageId(page.id);
      if (push) {
        const url =
          window.location.pathname +
          (name === mainPage.id ? "" : `?page=${encodeURIComponent(name)}`);
        try {
          window.history.pushState({ page: name }, "", url);
        } catch {}
      }
    },
    [findPage, mainPage.id],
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
  const prepareFrame = useCallback(() => {
    const frame = frameRef.current;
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

  const toggleLabel =
    scaleMode === "fit"
      ? "Показать страницу в натуральную величину"
      : "Вписать страницу по ширине экрана";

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
              const active = item.year === version.year;
              return (
                <a
                  key={item.year}
                  className={`vyear${active ? " is-active" : ""}`}
                  href={`/${site.id}/${item.year}/`}
                  aria-current={active ? "page" : undefined}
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
              aria-label={`Открыть оригинальный снимок ${version.year} года в веб-архиве`}
            >
              <span className="vbar__origin-text">Оригинал</span>{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </header>

      <main className="vstage" id="stage" ref={stageRef}>
        <iframe
          className="vframe"
          id="frame"
          ref={frameRef}
          src={pageHref(site, activePage)}
          title={activePage.frameTitle}
          onLoad={prepareFrame}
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
