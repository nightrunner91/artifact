"use client";

import { useEffect, useRef, useState } from "react";

const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 1600;
const REST_MS = 350;

type Props = {
  phrases: string[];
  prefix?: string;
};

export function PeopleLead({ phrases, prefix = "Те, кто" }: Props) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [reduced, setReduced] = useState(false);
  const bagRef = useRef<number[]>([]);

  /* Перемешанная «колода»: фразы не повторяются, пока не кончится круг. */
  const nextIndex = (current: number) => {
    const bag = bagRef.current;
    if (bag.length === 0) {
      bag.push(...phrases.map((_, i) => i));
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.length > 1 && bag[bag.length - 1] === current) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
    }
    return bag.pop() ?? current;
  };

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(query.matches);
      if (query.matches) setText(phrases[0] ?? "");
    };
    apply();
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", apply);
      return () => query.removeEventListener("change", apply);
    }
    query.addListener(apply);
    return () => query.removeListener(apply);
  }, [phrases]);

  useEffect(() => {
    if (reduced || phrases.length === 0) return;

    const target = phrases[index % phrases.length];
    let timer: number;

    if (!deleting) {
      if (text === target) {
        timer = window.setTimeout(() => setDeleting(true), HOLD_MS);
      } else {
        timer = window.setTimeout(
          () => setText(target.slice(0, text.length + 1)),
          TYPE_MS,
        );
      }
    } else if (text.length > 0) {
      timer = window.setTimeout(
        () => setText(target.slice(0, text.length - 1)),
        ERASE_MS,
      );
    } else {
      timer = window.setTimeout(() => {
        if (phrases.length > 1) {
          setIndex(nextIndex(index));
        }
        setDeleting(false);
      }, REST_MS);
    }

    return () => window.clearTimeout(timer);
  }, [deleting, index, phrases, reduced, text]);

  return (
    <p className="people__lead">
      {prefix}{" "}
      <span className="people__type" aria-hidden="true">
        {text}
        <span className="people__caret" />
      </span>
      <span className="visually-hidden">
        {prefix} {phrases.join(", ")}.
      </span>
    </p>
  );
}
