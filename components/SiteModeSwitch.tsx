"use client";

import Link from "next/link";
import { useSlidingIndicator } from "@/components/useSlidingIndicator";

type Props = {
  active: "snapshots" | "people" | "events";
  snapshotHref: string;
  peopleHref: string;
  eventsHref: string;
};

export function SiteModeSwitch({
  active,
  snapshotHref,
  peopleHref,
  eventsHref,
}: Props) {
  const { ref, style, ready } = useSlidingIndicator<HTMLElement>(active);

  return (
    <nav
      className={`vtabs${ready ? " is-ready" : ""}`}
      aria-label="Разделы выпуска"
      ref={ref}
    >
      <span className="vtabs__indicator" style={style} aria-hidden="true" />
      {active === "snapshots" ? (
        <span className="vtab is-active" aria-current="page">
          Снимки
        </span>
      ) : (
        <Link className="vtab" href={snapshotHref}>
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
      {active === "events" ? (
        <span className="vtab is-active" aria-current="page">
          События
        </span>
      ) : (
        <Link className="vtab" href={eventsHref}>
          События
        </Link>
      )}
    </nav>
  );
}
