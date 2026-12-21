"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

const BRAND_NAME = "АРТЕФАКТ";
const CHARS = Array.from(BRAND_NAME);
const GLYPHS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-={}[];:,.<>/?";
const SCRAMBLE_MS = 960;
const REVEAL_STEP_MS = 110;
const FLIP_MS = 55;

type ScrambleState = {
  glyphs: readonly string[];
  locked: number;
};

const REST_STATE: ScrambleState = {
  glyphs: CHARS,
  locked: CHARS.length,
};

function randomGlyph(index: number, previous?: string) {
  const target = CHARS[index];
  let glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  while (glyph === target || glyph === previous) {
    glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }
  return glyph;
}

export function Brand() {
  const [frame, setFrame] = useState<ScrambleState>(REST_STATE);
  const rafRef = useRef<number | null>(null);
  const runRef = useRef(0);

  useEffect(() => {
    return () => {
      runRef.current += 1;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startScramble = useCallback(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const run = ++runRef.current;
    let startedAt: number | null = null;
    let lastFlipAt = 0;
    let revealed = 0;

    setFrame({
      glyphs: CHARS.map((_, index) => randomGlyph(index)),
      locked: 0,
    });

    const tick = (now: number) => {
      if (run !== runRef.current) return;

      if (startedAt === null) {
        startedAt = now;
        lastFlipAt = now;
      }

      const elapsed = now - startedAt;
      if (elapsed >= SCRAMBLE_MS) {
        rafRef.current = null;
        setFrame(REST_STATE);
        return;
      }

      const nextRevealed = Math.min(
        CHARS.length,
        Math.floor(elapsed / REVEAL_STEP_MS),
      );
      const shouldFlip = elapsed - lastFlipAt >= FLIP_MS;

      if (nextRevealed !== revealed || shouldFlip) {
        if (shouldFlip) lastFlipAt = elapsed;
        revealed = nextRevealed;
        setFrame((previous) => ({
          glyphs: CHARS.map((char, index) =>
            index < revealed
              ? char
              : randomGlyph(index, previous.glyphs[index]),
          ),
          locked: revealed,
        }));
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  function handlePointerEnter(event: ReactPointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "touch") startScramble();
  }

  function handleFocus(event: FocusEvent<HTMLAnchorElement>) {
    if (event.currentTarget.matches(":focus-visible")) startScramble();
  }

  const scrambling = frame.locked < CHARS.length;

  return (
    <a
      className="vbrand"
      href="/"
      aria-label="Артефакт, на главную"
      onPointerEnter={handlePointerEnter}
      onFocus={handleFocus}
    >
      <svg
        className="vbrand__mark"
        viewBox="0 0 40 36"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20 1.5 38.5 34.5H1.5L20 1.5Z" />
      </svg>
      <span
        className={`vbrand__name${scrambling ? " is-scrambling" : ""}`}
      >
        {CHARS.map((char, index) => (
          <span
            key={index}
            className={`vbrand__char${index < frame.locked ? " is-locked" : ""}`}
            aria-hidden="true"
          >
            <span className="vbrand__char-ghost">{char}</span>
            <span className="vbrand__char-glyph">{frame.glyphs[index]}</span>
          </span>
        ))}
      </span>
    </a>
  );
}
