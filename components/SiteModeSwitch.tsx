"use client";

import Link from "next/link";
import { useSlidingIndicator } from "@/components/useSlidingIndicator";

type Props = {
  active: "snapshots" | "people";
  snapshotHref: string;
  peopleHref: string;
};

export function SiteModeSwitch({ active, snapshotHref, peopleHref }: Props) {
  const { ref, style } = useSlidingIndicator<HTMLElement>(active);

  return (
    <nav className="vtabs" aria-label="Разделы выпуска" ref={ref}>
      <span className="vtabs__indicator" style={style} aria-hidden="true" />
      {active === "snapshots" ? (
        <span className="vtab is-active" aria-current="page">
          Снимки
        </span>
      ) : (
        <Link className="vtab" href={snapshotHref}>
          {active === "people" && (
            <svg
              className="vtab__back"
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M13 8H3M7.5 3.5 3 8l4.5 4.5" />
            </svg>
          )}
          Снимки
        </Link>
      )}
      {active === "people" ? (
        <span className="vtab is-active" aria-current="page">
          Люди
        </span>
      ) : (
        <Link className="vtab" href={peopleHref}>
          Люди
        </Link>
      )}
    </nav>
  );
}
