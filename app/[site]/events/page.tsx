import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite, sites } from "@/content/sites";

type Params = { site: string };

export const dynamicParams = false;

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
  if (!site) return {};

  return {
    title: `События ${site.title} — Артефакт`,
    description: `События проекта ${site.title}: хронология, релизы и памятные даты.`,
    alternates: {
      canonical: `/${site.id}/events/`,
    },
  };
}

export default async function EventsPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { site: siteId } = await params;
  const site = getSite(siteId);
  if (!site) notFound();

  return (
    <div className={`people-page people-page--${site.id}`}>
      <main className="people">
        <div className="people__intro">
          <h1 className="people__title">События</h1>
          <p className="people__lead">
            Хронология {site.title}: релизы, обновления сайта и памятные даты.
            Раздел пока в разработке.
          </p>
        </div>

        <section className="people__roll" aria-labelledby="events-title">
          <h2 id="events-title" className="people__roll-title">
            Хронология
          </h2>
          <p className="people__lead">Здесь скоро появятся события проекта.</p>
        </section>
      </main>
    </div>
  );
}
