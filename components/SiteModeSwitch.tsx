"use client";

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
  return (
    <nav className="vtabs" aria-label="Разделы выпуска">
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
