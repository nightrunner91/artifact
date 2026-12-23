import { PeopleLead } from "@/components/PeopleLead";
import { PeopleRequest } from "@/components/PeopleRequest";
import { getPeople } from "@/content/people";
import { getSite, sites } from "@/content/sites";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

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

export default async function PeoplePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { site: siteId } = await params;
  const site = getSite(siteId);
  const people = getPeople(siteId);
  if (!site || !people) notFound();

  const names = [...people.names].sort(nameCollator.compare);

  return (
    <div className={`people-page people-page--${site.id}`}>
      <main className="people-archive">
        <header className="people-mast">
          <div className="people-mast__meta">
            <span>Артефакт</span>
            <span className="people-mast__slash" aria-hidden="true">
              /
            </span>
            <span className="people-mast__site">{site.title}</span>
            <span className="people-mast__slash" aria-hidden="true">
              /
            </span>
            <span>Люди</span>
          </div>
          <div className="people-mast__main">
            <h1 className="people-mast__title">Люди</h1>
            <div className="people-mast__aside">
              <PeopleLead
                phrases={[
                  "писал на форуме",
                  "помогал переезжать",
                  "оформлял статьи",
                  "играл в ФРПГ",
                  "переводил книги",
                  "держал «банхаммер»",
                  "играл в мультиплеер",
                  "строчил багрепорты",
                  "комментировал новости",
                  "угорал над школотой",
                  "ждал новую часть AC",
                  "сидел в «беседке»",
                  "пополнял «цитатник»",
                  "рисовал комиксы",
                  "предлагал идеи",
                  "повышал «репу»",
                  "обожал тёмную тему",
                ]}
              />
            </div>
          </div>
        </header>

        <section className="people-register" aria-label="Участники форума">
          <ol className="people-register__list">
            {names.map((name) => (
              <li key={name}>
                <span>{name}</span>
              </li>
            ))}
          </ol>
        </section>

        <PeopleRequest siteTitle={site.title} />
      </main>
    </div>
  );
}
