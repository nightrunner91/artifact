"use client";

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
        <a className="vtab" href={snapshotHref}>
          Снимки
        </a>
      )}
      {active === "people" ? (
        <span className="vtab is-active" aria-current="page">
          Люди
        </span>
      ) : (
        <a className="vtab" href={peopleHref}>
          Люди
        </a>
      )}
      {active === "events" ? (
        <span className="vtab is-active" aria-current="page">
          События
        </span>
      ) : (
        <a className="vtab" href={eventsHref}>
          События
        </a>
      )}
    </nav>
  );
}
