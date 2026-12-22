"use client";

import { useEffect, useRef, useState } from "react";

export const CURSOR_CSS = `
html.has-custom-cursor,
html.has-custom-cursor * {
  cursor: none !important;
}

html.has-custom-cursor :is(input, textarea, select, [contenteditable="true"], [contenteditable=""]) {
  cursor: auto !important;
}

.custom-cursor {
  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: none;
  color: #fff;
  mix-blend-mode: difference;
  opacity: 0;
  transition: opacity 0.18s ease;
  contain: layout style;
}

.custom-cursor[data-visible="true"] {
  opacity: 1;
}

.custom-cursor[data-mode="hidden"] {
  opacity: 0;
}

/* Внутри цветных заливок (колонки выпусков, активный таб) инверсия даёт
   грязный комплементарный оттенок, поэтому там курсор становится светлым
   с тёмной обводкой — она держит контраст поверх светлого текста. */
.custom-cursor[data-surface="color"] {
  color: #f4efe4;
  mix-blend-mode: normal;
}

.custom-cursor__ring,
.custom-cursor__dot {
  position: absolute;
  top: 0;
  left: 0;
  will-change: transform;
}

.custom-cursor__ring {
  width: 48px;
  height: 48px;
}

.custom-cursor__presence {
  position: absolute;
  inset: 0;
  transform: scale(1.15);
  transform-origin: 50% 50%;
  transition: scale 0.16s ease;
}

.custom-cursor.is-down .custom-cursor__presence {
  scale: 0.9;
}

.custom-cursor__svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.custom-cursor__outline {
  fill: none;
  stroke: #17140f;
  stroke-width: 2.6;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.custom-cursor[data-surface="color"] .custom-cursor__outline {
  opacity: 0.55;
}

.custom-cursor__circle {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.25;
}

.custom-cursor__dot {
  width: 6px;
  height: 6px;
}

.custom-cursor__dot-core {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 0 rgba(23, 20, 15, 0);
  transition: box-shadow 0.2s ease;
}

.custom-cursor[data-surface="color"] .custom-cursor__dot-core {
  box-shadow: 0 0 0 1px rgba(23, 20, 15, 0.55);
}

@media (prefers-reduced-motion: reduce) {
  .custom-cursor {
    display: none;
  }
}
`;

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""]';
const COLOR_SURFACE_SELECTOR = ".home-issue, .vtab.is-active";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hoverMq = window.matchMedia(HOVER_QUERY);
    const reduceMq = window.matchMedia(REDUCE_QUERY);
    const sync = () => setEnabled(hoverMq.matches && !reduceMq.matches);

    sync();
    hoverMq.addEventListener("change", sync);
    reduceMq.addEventListener("change", sync);
    return () => {
      hoverMq.removeEventListener("change", sync);
      reduceMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const root = rootRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!root || !ring || !dot) return;

    const html = document.documentElement;
    html.classList.add("has-custom-cursor");

    let visible = false;
    let targetX = 0;
    let targetY = 0;
    let dotX = 0;
    let dotY = 0;
    let ringX = 0;
    let ringY = 0;
    let lastElement: Element | null = null;
    let lastTime = 0;
    let raf = 0;

    const applyHover = (target: EventTarget | null) => {
      if (!(target instanceof Element) || target === lastElement) return;
      lastElement = target;

      const editable = target.closest(EDITABLE_SELECTOR);
      root.dataset.mode = editable ? "hidden" : "default";
      root.dataset.surface = target.closest(COLOR_SURFACE_SELECTOR)
        ? "color"
        : "mono";
    };

    const snap = () => {
      ringX = targetX;
      ringY = targetY;
      dotX = targetX;
      dotY = targetY;
    };

    const hide = () => {
      if (!visible) return;
      visible = false;
      lastElement = null;
      root.dataset.visible = "false";
      root.classList.remove("is-down");
    };

    const show = () => {
      if (visible) return;
      visible = true;
      snap();
      root.dataset.visible = "true";
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) show();
      applyHover(event.target);
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !visible) return;
      root.classList.add("is-down");
    };

    const onUp = () => {
      root.classList.remove("is-down");
    };

    const onVisibility = () => {
      if (document.hidden) hide();
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) {
        lastTime = now;
        return;
      }

      const elapsed = lastTime ? now - lastTime : 16.667;
      lastTime = now;
      const frames = Math.min(3, elapsed / 16.667);

      const dotK = 1 - Math.pow(0.5, frames);
      const ringK = 1 - Math.pow(0.12, frames);

      dotX += (targetX - dotX) * dotK;
      dotY += (targetY - dotY) * dotK;
      ringX += (targetX - ringX) * ringK;
      ringY += (targetY - ringY) * ringK;

      ring.style.transform = `translate3d(${ringX - 24}px, ${ringY - 24}px, 0)`;
      dot.style.transform = `translate3d(${dotX - 3}px, ${dotY - 3}px, 0)`;
    };

    /* Над архивными снимками в iframe возвращаем системный курсор:
       у снимков своя среда, и родительский документ не получает событий мыши. */
    const frameDocs = new Set<Document>();
    const bindFrame = (frame: HTMLIFrameElement) => {
      try {
        const doc = frame.contentDocument;
        if (!doc || frameDocs.has(doc)) return;
        frameDocs.add(doc);
        doc.addEventListener("pointermove", hide, { passive: true });
        doc.addEventListener("pointerenter", hide, { passive: true });
      } catch {
        /* Чужой документ недоступен — курсор просто останется снаружи. */
      }
    };

    const boundFrames = new WeakSet<HTMLIFrameElement>();
    const scanFrames = () => {
      document.querySelectorAll("iframe").forEach((frame) => {
        if (boundFrames.has(frame)) return;
        boundFrames.add(frame);
        frame.addEventListener("load", () => bindFrame(frame));
        bindFrame(frame);
      });
    };

    const frameObserver = new MutationObserver(scanFrames);
    if (document.body) {
      frameObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
    scanFrames();

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointercancel", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", onVisibility);

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      frameObserver.disconnect();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", onVisibility);
      html.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      className="custom-cursor"
      data-visible="false"
      data-mode="default"
      data-surface="mono"
      aria-hidden="true"
    >
      <div ref={ringRef} className="custom-cursor__ring">
        <div className="custom-cursor__presence">
          <svg
            className="custom-cursor__svg"
            viewBox="0 0 48 48"
            focusable="false"
          >
            <circle
              className="custom-cursor__outline"
              cx="24"
              cy="24"
              r="10"
            />
            <circle
              className="custom-cursor__circle"
              cx="24"
              cy="24"
              r="10"
            />
          </svg>
        </div>
      </div>
      <div ref={dotRef} className="custom-cursor__dot">
        <span className="custom-cursor__dot-core" />
      </div>
    </div>
  );
}
