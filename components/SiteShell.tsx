"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Brand } from "@/components/Brand";
import { SiteMenu } from "@/components/SiteMenu";
import { SiteModeSwitch } from "@/components/SiteModeSwitch";
import { useSlidingIndicator } from "@/components/useSlidingIndicator";
import type { Site, SiteVersion, SnapshotPage } from "@/content/sites";
import {
  prefetchSnapshot,
  prefetchVersionSnapshots,
} from "@/lib/queries";

export const LAST_SNAPSHOT_KEY = (siteId: string) =>
  `artifact:last-snapshot:${siteId}`;

type SiteMode = "snapshots" | "people" | "events";

type SiteViewValue = {
  site: Site;
  version: SiteVersion;
  activePage: SnapshotPage;
  mode: SiteMode;
  resolved: boolean;
  navigateYear: (targetVersion: SiteVersion) => void;
  navigatePage: (page: SnapshotPage) => void;
};

const SiteViewContext = createContext<SiteViewValue | null>(null);

export function useSiteView() {
  const value = useContext(SiteViewContext);
  if (!value) {
    throw new Error("useSiteView must be used inside SiteShell");
  }
  return value;
}

function yearFromPath(site: Site, pathname: string): number | undefined {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] !== site.id) return undefined;
  const year = Number(segments[1]);
  const version = site.versions.find((item) => item.year === year);
  return version?.year;
}

function mainPageOf(version: SiteVersion): SnapshotPage {
  return (
    version.pages.find((page) => page.id === "main") ?? version.pages[0]
  );
}

function pageFromQuery(
  version: SiteVersion,
  query: string,
): SnapshotPage {
  const requested = new URLSearchParams(query).get("page");
  return (
    version.pages.find((page) => page.id === requested) ??
    mainPageOf(version)
  );
}

function snapshotHref(
  siteId: string,
  version: SiteVersion,
  page: SnapshotPage,
): string {
  const main = mainPageOf(version);
  const query =
    page.id === main.id ? "" : `?page=${encodeURIComponent(page.id)}`;
  return `/${siteId}/${version.year}/${query}`;
}

function savedSnapshot(site: Site): { version: SiteVersion; page: SnapshotPage } | null {
  try {
    const saved = sessionStorage.getItem(LAST_SNAPSHOT_KEY(site.id));
    if (!saved || !saved.startsWith(`/${site.id}/`)) return null;
    if (saved.startsWith(`/${site.id}/people/`)) return null;
    const url = new URL(saved, window.location.origin);
    const segments = url.pathname.split("/").filter(Boolean);
    const year = Number(segments[1]);
    const version = site.versions.find((item) => item.year === year);
    if (!version) return null;
    return {
      version,
      page: pageFromQuery(version, url.search),
    };
  } catch {
    return null;
  }
}

export function SiteShell({
  site,
  children,
}: {
  site: Site;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const defaultVersion = site.versions[0];
  const [snapshotYear, setSnapshotYear] = useState(
    () => yearFromPath(site, pathname) ?? defaultVersion.year,
  );
  const [pageId, setPageId] = useState("main");
  const [resolved, setResolved] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const queryClient = useQueryClient();

  const mode: SiteMode = pathname.startsWith(`/${site.id}/people`)
    ? "people"
    : pathname.startsWith(`/${site.id}/events`)
      ? "events"
      : "snapshots";
  const collapsed = mode !== "snapshots";

  const currentVersion =
    site.versions.find((item) => item.year === snapshotYear) ??
    defaultVersion;
  const mainPage = mainPageOf(currentVersion);
  const activePage =
    currentVersion.pages.find((page) => page.id === pageId) ?? mainPage;

  /* Восстанавливаем год и страницу из адреса или последнего снимка. */
  useEffect(() => {
    const pathYear = yearFromPath(site, window.location.pathname);
    if (pathYear) {
      const version =
        site.versions.find((item) => item.year === pathYear) ??
        defaultVersion;
      const page = pageFromQuery(version, window.location.search);
      setSnapshotYear(version.year);
      setPageId(page.id);
    } else {
      const saved = savedSnapshot(site);
      if (saved) {
        setSnapshotYear(saved.version.year);
        setPageId(saved.page.id);
      }
    }
    setResolved(true);
  }, [site, defaultVersion]);

  /* Синхронизируем состояние при переходах между разделами через Link. */
  useEffect(() => {
    if (!resolved) return;
    const pathYear = yearFromPath(site, pathname);
    if (!pathYear) return;
    const version =
      site.versions.find((item) => item.year === pathYear) ?? defaultVersion;
    const page = pageFromQuery(version, window.location.search);
    setSnapshotYear(version.year);
    setPageId(page.id);
  }, [pathname, resolved, site, defaultVersion]);

  /* История браузера: переходы по годам и страницам снимка. */
  useEffect(() => {
    const onPopState = () => {
      const pathYear = yearFromPath(site, window.location.pathname);
      if (!pathYear) return;
      const version =
        site.versions.find((item) => item.year === pathYear) ??
        defaultVersion;
      const page = pageFromQuery(version, window.location.search);
      setSnapshotYear(version.year);
      setPageId(page.id);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [site, defaultVersion]);

  /* Запоминаем последний открытый снимок. */
  useEffect(() => {
    if (!resolved) return;
    try {
      sessionStorage.setItem(
        LAST_SNAPSHOT_KEY(site.id),
        snapshotHref(site.id, currentVersion, activePage),
      );
    } catch {
      /* Игнорируем недоступность sessionStorage. */
    }
  }, [resolved, site.id, currentVersion, activePage]);

  /* Высота закреплённой панели для сцены и страницы людей. */
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const update = () => {
      const height = `${bar.offsetHeight}px`;
      if (
        document.documentElement.style.getPropertyValue("--bar-h") !== height
      ) {
        document.documentElement.style.setProperty("--bar-h", height);
      }
      const topBar = bar.querySelector<HTMLElement>(".vbar__main");
      const topHeight = `${topBar?.offsetHeight ?? bar.offsetHeight}px`;
      if (
        document.documentElement.style.getPropertyValue("--bar-top-h") !==
        topHeight
      ) {
        document.documentElement.style.setProperty("--bar-top-h", topHeight);
      }
    };
    update();
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(update)
        : undefined;
    observer?.observe(bar);
    window.addEventListener("resize", update);
    document.fonts?.ready.then(update).catch(() => {});
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const pushUrl = useCallback(
    (targetVersion: SiteVersion, targetPage: SnapshotPage) => {
      try {
        window.history.pushState(
          { artifactPage: targetPage.id, artifactYear: targetVersion.year },
          "",
          snapshotHref(site.id, targetVersion, targetPage),
        );
      } catch {}
    },
    [site.id],
  );

  const navigateYear = useCallback(
    (targetVersion: SiteVersion) => {
      const targetPage =
        targetVersion.pages.find((page) => page.id === activePage.id) ??
        mainPageOf(targetVersion);
      setSnapshotYear(targetVersion.year);
      setPageId(targetPage.id);
      pushUrl(targetVersion, targetPage);
    },
    [activePage.id, pushUrl],
  );

  const navigatePage = useCallback(
    (page: SnapshotPage) => {
      setPageId(page.id);
      pushUrl(currentVersion, page);
    },
    [currentVersion, pushUrl],
  );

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
    navigateYear(targetVersion);
  };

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
    navigatePage(page);
  };

  const yearsIndicator = useSlidingIndicator<HTMLElement>(
    collapsed ? "hidden" : currentVersion.year,
  );
  const pagesIndicator = useSlidingIndicator<HTMLElement>(
    collapsed ? "hidden" : activePage.id,
  );

  const contextValue = useMemo<SiteViewValue>(
    () => ({
      site,
      version: currentVersion,
      activePage,
      mode,
      resolved,
      navigateYear,
      navigatePage,
    }),
    [
      site,
      currentVersion,
      activePage,
      mode,
      resolved,
      navigateYear,
      navigatePage,
    ],
  );

  return (
    <SiteViewContext.Provider value={contextValue}>
      <header
        className={`vbar vbar--${site.id}${collapsed ? ` vbar--${mode}` : ""}`}
        id="vbar"
        ref={barRef}
      >
        <div className="vbar__main">
          <Brand />
          <div className="vbar__center">
            <SiteModeSwitch
              active={mode}
              snapshotHref={snapshotHref(
                site.id,
                currentVersion,
                activePage,
              )}
              peopleHref={`/${site.id}/people/`}
              eventsHref={`/${site.id}/events/`}
            />
          </div>
          <SiteMenu />
        </div>
        {!collapsed ? (
          <div className="vbar__subbar-slot">
            <div className="vbar__subbar">
            <nav
              className="vseg vyears"
              aria-label="Год снимка"
              ref={yearsIndicator.ref}
            >
              <span
                className="vswitch__indicator"
                style={yearsIndicator.style}
                aria-hidden="true"
              />
              {site.versions.map((item) => {
                const active = item.year === currentVersion.year;
                const targetPage =
                  item.pages.find((page) => page.id === activePage.id) ??
                  mainPageOf(item);
                return (
                  <a
                    key={item.year}
                    className={`vyear${active ? " is-active" : ""}`}
                    href={snapshotHref(site.id, item, targetPage)}
                    aria-current={active ? "page" : undefined}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "touch") {
                        prefetchVersionSnapshots(queryClient, site, item);
                      }
                    }}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) {
                        prefetchVersionSnapshots(queryClient, site, item);
                      }
                    }}
                    onClick={(event) => handleYearClick(event, item)}
                  >
                    {item.year}
                  </a>
                );
              })}
            </nav>
            <nav
              className="vseg vpages"
              aria-label="Страницы снимка"
              ref={pagesIndicator.ref}
            >
              <span
                className="vswitch__indicator"
                style={pagesIndicator.style}
                aria-hidden="true"
              />
              {currentVersion.pages.length > 1 ? (
                currentVersion.pages.map((page) => {
                  const active = page.id === activePage.id;
                  return (
                    <a
                      key={page.id}
                      className={`vpage${active ? " is-active" : ""}`}
                      href={snapshotHref(site.id, currentVersion, page)}
                      aria-current={active ? "page" : undefined}
                      title={page.hint}
                      onPointerEnter={(event) => {
                        if (event.pointerType !== "touch") {
                          prefetchSnapshot(queryClient, site, page);
                        }
                      }}
                      onFocus={(event) => {
                        if (event.currentTarget.matches(":focus-visible")) {
                          prefetchSnapshot(queryClient, site, page);
                        }
                      }}
                      onClick={(event) => handlePageClick(event, page)}
                    >
                      {page.label}
                    </a>
                  );
                })
              ) : (
                <span
                  className="vpage is-active"
                  aria-current="page"
                  title={mainPage.hint}
                >
                  {mainPage.label}
                </span>
              )}
            </nav>
            </div>
          </div>
        ) : null}
      </header>
      {children}
    </SiteViewContext.Provider>
  );
}
