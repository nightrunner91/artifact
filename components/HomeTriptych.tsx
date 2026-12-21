"use client";

import { Brand } from "@/components/Brand";
import { useEffect, useState, useRef, type CSSProperties, type FocusEvent, type PointerEvent as ReactPointerEvent } from "react";

const ISSUE_COLORS = ["#111", "#be392c", "#1f7a3d"] as const;

type WashState = {
  active: number | null;
  pos: number;
  moving: boolean;
};

function RegistrationMark({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  return (
    <svg
      className={`regmark regmark--${position}`}
      viewBox="0 0 12 12"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="6" cy="6" r="3.25" />
      <path d="M6 0v12M0 6h12" />
    </svg>
  );
}

export function HomeTriptych() {
  const [wash, setWash] = useState<WashState>({
    active: null,
    pos: 0,
    moving: false,
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const lightRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function moveLight(event: ReactPointerEvent<HTMLElement>) {
    const light = lightRef.current;
    if (!light || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    light.style.transform = `translate3d(${event.clientX - rect.left}px, ${event.clientY - rect.top}px, 0)`;
  }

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

  function focusIssue(index: number, event: FocusEvent<HTMLAnchorElement>) {
    if (event.currentTarget.matches(":focus-visible")) enter(index);
  }

  function blurTriptych(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      leave();
    }
  }

  const washStyle = {
    "--wash-pos": String(wash.pos),
    "--wash-color": ISSUE_COLORS[wash.pos],
  } as CSSProperties;

  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержанию
      </a>

      <header className="vbar vbar--home">
        <div className="vbar__main">
          <Brand />
          <button
            ref={menuButtonRef}
            type="button"
            className={`vbar__menu${menuOpen ? " is-open" : ""}`}
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="vmenu" id="site-menu" aria-label="Меню сайта">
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

      <main
        className="triptych"
        id="main"
        onMouseLeave={leave}
        onBlur={blurTriptych}
        onPointerEnter={moveLight}
        onPointerMove={moveLight}
      >
        <h1 className="visually-hidden">Архив восстановленных сайтов</h1>

        <div
          className={`triptych__wash${wash.active !== null ? " is-on" : ""}${wash.moving ? " is-moving" : ""
            }`}
          style={washStyle}
          aria-hidden="true"
        />

        <svg
          className="triptych__fx"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <clipPath id="triptych-light-shape" clipPathUnits="objectBoundingBox">
              <path d="M 0.48 0.02 C 0.6 0.05 0.73 0.2 0.78 0.44 C 0.83 0.63 0.86 0.74 0.83 0.8 C 0.78 0.89 0.67 0.94 0.5 0.94 C 0.34 0.94 0.22 0.9 0.18 0.82 C 0.14 0.75 0.19 0.58 0.25 0.42 C 0.3 0.28 0.38 0.09 0.48 0.02 Z" />
            </clipPath>
            <filter
              id="triptych-light-blot"
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.009"
                numOctaves={2}
                seed={3}
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={24}
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feGaussianBlur stdDeviation={44} />
            </filter>
          </defs>
        </svg>

        <div
          ref={lightRef}
          className="triptych__light"
          aria-hidden="true"
        >
          <span className="triptych__light-blot" />
        </div>

        <a
          className="col home-issue home-issue--hitman"
          href="/hitmangame/2013/"
          onMouseEnter={() => enter(0)}
          onFocus={(event) => focusIssue(0, event)}
        >
          <div className="home-issue__top">
            <span
              className="home-issue__logo home-issue__logo--hitman"
              aria-hidden="true"
            />
          </div>
          <div className="home-issue__head">
            <h2 className="home-issue__title">HitmanGame.ru</h2>
            <p className="home-issue__desc">
              <span className="home-issue__desc-text">
                Сайт, с которого всё началось. Первые знакомства, тёплые
                срачи в «Оффтопике», подтрунивания над школотой, статьи про
                «SA» и аудиоподкасты с Джеком.
              </span>
            </p>
          </div>
          <div className="home-issue__void" aria-hidden="true" />
          <div className="home-issue__foot">
            <p className="home-issue__years">2009 — 2013</p>
            <p className="home-issue__meta">
              <span className="home-issue__count">3 версии</span>
              <span className="home-issue__arrow" aria-hidden="true">
                →
              </span>
            </p>
          </div>
          <RegistrationMark position="tl" />
          <RegistrationMark position="bl" />
        </a>

        <a
          className="col home-issue home-issue--assassin"
          href="/assassingame/2015/"
          onMouseEnter={() => enter(1)}
          onFocus={(event) => focusIssue(1, event)}
        >
          <div className="home-issue__top">
            <span
              className="home-issue__logo home-issue__logo--assassin"
              aria-hidden="true"
            />
          </div>
          <div className="home-issue__head">
            <h2 className="home-issue__title">AssassinGame.ru</h2>
            <p className="home-issue__desc">
              <span className="home-issue__desc-text">
                Проект, прошедший через множество стадий и переездов — от
                фан-сайта на коленке до популярного сайта в рунете, угасший
                вместе с серией Assassin's Creed.
              </span>
            </p>
          </div>
          <div className="home-issue__void" aria-hidden="true" />
          <div className="home-issue__foot">
            <p className="home-issue__years">2010 — 2015</p>
            <p className="home-issue__meta">
              <span className="home-issue__count">5 версий</span>
              <span className="home-issue__arrow" aria-hidden="true">
                →
              </span>
            </p>
          </div>
        </a>

        <a
          className="col home-issue home-issue--splinter"
          href="/splintergame/2013/"
          onMouseEnter={() => enter(2)}
          onFocus={(event) => focusIssue(2, event)}
        >
          <div className="home-issue__top">
            <span
              className="home-issue__logo home-issue__logo--splinter"
              aria-hidden="true"
            />
          </div>
          <div className="home-issue__head">
            <h2 className="home-issue__title">SplinterGame.ru</h2>
            <p className="home-issue__desc">
              <span className="home-issue__desc-text">
                Оплот любителей порубиться в «Versus» и посоревноваться в скорости
                прохождения миссий Splinter Cell. Место, где многие нашли себе
                партнёров для игры.
              </span>
            </p>
          </div>
          <div className="home-issue__void" aria-hidden="true" />
          <div className="home-issue__foot">
            <p className="home-issue__years">2012 — 2013</p>
            <p className="home-issue__meta">
              <span className="home-issue__count">2 версии</span>
              <span className="home-issue__arrow" aria-hidden="true">
                →
              </span>
            </p>
          </div>
          <RegistrationMark position="tr" />
          <RegistrationMark position="br" />
        </a>
      </main>
    </>
  );
}
