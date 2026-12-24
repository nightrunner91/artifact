import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEvents } from "@/content/events";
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
  const events = getEvents(siteId);

  return (
    <div className={`people-page people-page--${site.id}`}>
      <main className="people">
        <div className="people__intro">
          <h1 className="people__title">События</h1>
          <p className="people__lead">
            Хронология {site.title}: релизы, обновления сайта и памятные даты.
            {events ? " Раздел в черновике." : " Раздел пока в разработке."}
          </p>
        </div>

        <section className="people__roll" aria-labelledby="events-title">
          <h2 id="events-title" className="people__roll-title">
            Хронология
          </h2>
          {events ? (
            <ol className="events-timeline">
              {events.map((event) => (
                <li key={`${event.date}-${event.title}`} className="events-item">
                  <div className="events-item__top">
                    <time className="events-item__date">{event.date}</time>
                    <span className="events-item__badge">Черновик</span>
                  </div>
                  <h3 className="events-item__title">{event.title}</h3>
                  <p className="events-item__text">{event.text}</p>
                  {event.source ? (
                    <a
                      className="events-item__source"
                      href={event.source.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {event.source.label}
                    </a>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="people__lead">Здесь скоро появятся события проекта.</p>
          )}
        </section>
      </main>
    </div>
  );
}
