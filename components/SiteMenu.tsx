"use client";

import { useEffect, useId, useRef, useState } from "react";

export function SiteMenu() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const header =
      menuButtonRef.current?.closest<HTMLElement>(".vbar") ?? null;
    const syncBarHeight = () => {
      if (header) {
        document.documentElement.style.setProperty(
          "--bar-h",
          `${header.offsetHeight}px`,
        );
      }
    };
    syncBarHeight();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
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
  }, [menuOpen]);

  return (
    <>
      <button
        ref={menuButtonRef}
        type="button"
        className={`vbar__menu${menuOpen ? " is-open" : ""}`}
        aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className="vbar__menu-icon" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {menuOpen && (
        <nav className="vmenu" id={menuId} aria-label="Меню сайта">
          <a className="vmenu__link" href="/" onClick={() => setMenuOpen(false)}>
            Сайты
          </a>
          <a
            className="vmenu__link"
            href="#about"
            onClick={(event) => {
              event.preventDefault();
              setMenuOpen(false);
            }}
          >
            О проекте
          </a>
          <a
            className="vmenu__link"
            href="#author"
            onClick={(event) => {
              event.preventDefault();
              setMenuOpen(false);
            }}
          >
            Об авторе
          </a>
        </nav>
      )}
    </>
  );
}
