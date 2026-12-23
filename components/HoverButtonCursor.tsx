"use client";

import { useEffect, useRef } from "react";

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const TARGET_SELECTOR = ".triptych .home-issue";

/**
 * Кнопка-подсказка вместо курсора при наведении на колонки выпусков.
 * Повторяет приём с confederationstudio.com: системный курсор скрывается,
 * а под указателем появляется кнопка «Вспомнить →», которая следует за мышью.
 */
export function HoverButtonCursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const html = document.documentElement;
    const hoverMq = window.matchMedia(HOVER_QUERY);
    const reduceMq = window.matchMedia(REDUCE_QUERY);
    let enabled = hoverMq.matches && !reduceMq.matches;
    let active = false;
    let targetX = 0;
    let targetY = 0;
    let posX = 0;
    let posY = 0;
    let lastTime = 0;
    let raf = 0;

    const setActive = (next: boolean, snap = false) => {
      if (active === next) return;
      active = next;
      root.dataset.active = next ? "true" : "false";
      root.classList.toggle("is-down", false);
      html.classList.toggle("has-hover-cursor", next);
      if (next) {
        if (snap) {
          posX = targetX;
          posY = targetY;
        }
        lastTime = 0;
        root.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        if (!raf) raf = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!enabled || !active) {
        lastTime = 0;
        return;
      }
      const elapsed = lastTime ? now - lastTime : 16.667;
      lastTime = now;
      const frames = Math.min(3, elapsed / 16.667);
      const k = 1 - Math.pow(0.22, frames);
      posX += (targetX - posX) * k;
      posY += (targetY - posY) * k;
      root.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      if (!enabled || event.pointerType === "touch") return;

      const target =
        event.target instanceof Element
          ? event.target.closest(TARGET_SELECTOR)
          : null;

      if (!target) {
        setActive(false);
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;
      if (!active) {
        setActive(true, true);
      } else if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    const down = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !active) return;
      root.classList.add("is-down");
    };

    const up = () => {
      root.classList.remove("is-down");
    };

    const hide = () => {
      setActive(false);
    };

    const onVisibility = () => {
      if (document.hidden) hide();
    };

    const sync = () => {
      enabled = hoverMq.matches && !reduceMq.matches;
      if (!enabled) {
        hide();
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }
    };

    hoverMq.addEventListener("change", sync);
    reduceMq.addEventListener("change", sync);

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointercancel", up, { passive: true });
    html.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      hoverMq.removeEventListener("change", sync);
      reduceMq.removeEventListener("change", sync);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      html.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", onVisibility);
      html.classList.remove("has-hover-cursor");
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="hover-cursor"
      data-active="false"
      aria-hidden="true"
    >
      <div className="hover-cursor__inner">
        <span>Вспомнить</span>
        <svg
          className="hover-cursor__icon"
          viewBox="0 0 14 12"
          focusable="false"
          aria-hidden="true"
        >
          <path d="M5.75546 11.118L10.5615 6.32997H0.355469V4.85397H10.5615L5.75546 0.0479736H7.69946L13.2435 5.59197L7.69946 11.118H5.75546Z" />
        </svg>
      </div>
    </div>
  );
}
