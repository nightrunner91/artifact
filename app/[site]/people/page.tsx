import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Brand } from "@/components/Brand";
import { getPeople } from "@/content/people";
import { getSite, sites } from "@/content/sites";

type Params = { site: string };

export const dynamicParams = false;

const nameCollator = new Intl.Collator("ru", {
  sensitivity: "base",
  numeric: true,
});

export function generateStaticParams(): Params[] {
  return sites.map((site) => ({ site: site.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { site: siteId } = await params;
  const site = getSite(siteId);
  const people = getPeople(siteId);
  if (!site || !people) return {};

  const count = people.names.length;
  return {
    title: `Люди ${site.title} — Артефакт`,
    description: `Никнеймы участников форума ${site.title}, сохранившиеся в снимках веб-архива: ${count} ${plural(count, "имя", "имени", "имён")}.`,
    alternates: {
      canonical: `/${site.id}/people/`,
    },
  };
}

function plural(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function yearRange(years: number[]): string {
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? String(min) : `${min}—${max}`;
}

export default async function PeoplePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { site: siteId } = await params;
  const site = getSite(siteId);
  const people = getPeople(siteId);
  if (!site || !people) notFound();

  const issueNumber = String(
    sites.findIndex((item) => item.id === site.id) + 1,
  ).padStart(2, "0");
  const latestYear = site.versions[site.versions.length - 1].year;
  const names = [...people.names].sort(nameCollator.compare);
  const count = names.length;
  const snapshotCount = people.sources.length;
  const sourceYears = people.sources.map((source) => source.year);

  return (
    <div className={`people-page people-page--${site.id}`}>
      <header className="pbar">
        <div className="pbar__inner">
          <Brand />
          <p className="pbar__title">{site.title}</p>
          <a className="pbar__back" href={`/${site.id}/${latestYear}/`}>
            <span aria-hidden="true">←</span>
            К снимкам
          </a>
        </div>
      </header>

      <main className="people">
        <div className="people__intro">
          <p className="people__eyebrow">Выпуск {issueNumber}</p>
          <h1 className="people__title">Люди</h1>
          <p className="people__lead">
            Те, кто писал на форуме. Никнеймы собраны по сохранённым
            страницам — не все обсуждения дошли до архива.
          </p>
          <p className="people__meta">
            <span>
              <strong>{count}</strong>{" "}
              {plural(count, "никнейм", "никнейма", "никнеймов")}
            </span>
            <span>
              <strong>{snapshotCount}</strong>{" "}
              {plural(snapshotCount, "снимок", "снимка", "снимков")} форума
            </span>
            <span>{yearRange(sourceYears)}</span>
          </p>
        </div>

        <section className="people__roll" aria-labelledby="people-roll-title">
          <div className="people__roll-head">
            <h2 id="people-roll-title">Форумчане</h2>
            <p>Авторы последних сообщений из правой колонки форума</p>
          </div>
          <ul className="people__names">
            {names.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <p className="people__note">
            В список попали авторы последних сообщений на момент снимка.
            Гости и служебные аккаунты не учитывались. Он неполный: многие
            страницы форума в архив не попали.
          </p>
        </section>
      </main>
    </div>
  );
}
