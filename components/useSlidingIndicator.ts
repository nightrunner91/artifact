"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

type IndicatorState = {
  left: number;
  width: number;
  ready: boolean;
};

/**
 * Измеряет активный пункт внутри контейнера и возвращает координаты
 * для общего «бегунка». При смене активного пункта CSS плавно
 * переводит бегунок на новое место.
 */
export function useSlidingIndicator<T extends HTMLElement>(
  activeKey: string | number,
) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<IndicatorState>({
    left: 0,
    width: 0,
    ready: false,
  });
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimate(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;

    const measure = () => {
      const active = container.querySelector<HTMLElement>(".is-active");
      if (!active) return;
      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const next = {
        left: activeRect.left - containerRect.left - container.clientLeft,
        width: activeRect.width,
        ready: true,
      };
      setState((previous) => {
        if (
          previous.ready &&
          Math.abs(previous.left - next.left) < 0.1 &&
          Math.abs(previous.width - next.width) < 0.1
        ) {
          return previous;
        }
        return next;
      });
    };

    measure();

    let raf = 0;
    const schedule = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(measure);
    };

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : undefined;
    observer?.observe(container);
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [activeKey]);

  const style: CSSProperties = {
    width: state.width,
    transform: `translateX(${state.left}px)`,
    opacity: state.ready ? 1 : 0,
    transition: state.ready && animate ? undefined : "none",
  };

  return { ref, style, ready: state.ready };
}
