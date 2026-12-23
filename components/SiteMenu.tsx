"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

type MenuPhase = "closed" | "open" | "closing";

const MENU_CLOSE_MS = 560;

type WashState = {
  active: number | null;
  pos: number;
  moving: boolean;
};

export function SiteMenu() {
  const [phase, setPhase] = useState<MenuPhase>("closed");
  const [wash, setWash] = useState<WashState>({
    active: null,
    pos: 0,
    moving: false,
  });
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const menuActive = phase !== "closed";

  function enter(index: number) {
    setWash((prev) => {
      if (prev.active === index) return prev;
      if (prev.active === null) {
        return { active: index, pos: index, moving: false };
      }
      return { active: index, pos: index, moving: true };
    });
  }

  function leave() {
    setWash((prev) =>
      prev.active === null ? prev : { ...prev, active: null },
    );
  }

  useEffect(() => {
    if (!menuActive) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const header =
      menuButtonRef.current?.closest<HTMLElement>(".vbar") ?? null;
    const topBar =
      header?.querySelector<HTMLElement>(".vbar__main") ?? null;
    const syncBarHeight = () => {
      if (header) {
        document.documentElement.style.setProperty(
          "--bar-h",
          `${header.offsetHeight}px`,
        );
      }
      if (topBar) {
        document.documentElement.style.setProperty(
          "--bar-top-h",
          `${topBar.offsetHeight}px`,
        );
      }
    };
    syncBarHeight();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPhase("closing");
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("resize", syncBarHeight);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("resize", syncBarHeight);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuActive]);

  useEffect(() => {
    if (phase !== "closing") return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => setPhase("closed"),
      reduceMotion ? 0 : MENU_CLOSE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  const toggleMenu = () => {
    setPhase((current) => (current === "closed" ? "open" : "closing"));
  };

  const closeMenu = () => {
    setPhase((current) => (current === "open" ? "closing" : current));
  };

  return (
    <>
      <button
        ref={menuButtonRef}
        type="button"
        className={`vbar__menu${menuActive ? " is-open" : ""}`}
        aria-label={menuActive ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={phase === "open"}
        aria-controls={menuId}
        onClick={toggleMenu}
      >
        <span className="vbar__menu-icon" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {menuActive && (
        <nav
          className={`vmenu${phase === "closing" ? " is-closing" : ""}`}
          id={menuId}
          aria-label="Меню сайта"
          onMouseLeave={leave}
          onBlur={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            ) {
              leave();
            }
          }}
        >
          <div
            className={`vmenu__wash${wash.active !== null ? " is-on" : ""}${wash.moving ? " is-moving" : ""}`}
            style={{ "--wash-pos": String(wash.pos) } as CSSProperties}
            aria-hidden="true"
          />
          <a
            className="vmenu__link"
            href="/"
            onMouseEnter={() => enter(0)}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) enter(0);
            }}
            onClick={closeMenu}
          >
            Артефакты
          </a>
          <a
            className="vmenu__link"
            href="/about/"
            onMouseEnter={() => enter(1)}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) enter(1);
            }}
            onClick={closeMenu}
          >
            О проекте
          </a>
          <a
            className="vmenu__link"
            href="#author"
            onMouseEnter={() => enter(2)}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) enter(2);
            }}
            onClick={(event) => {
              event.preventDefault();
              closeMenu();
            }}
          >
            Об авторе
          </a>
        </nav>
      )}
    </>
  );
}
