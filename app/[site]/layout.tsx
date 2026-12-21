import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { getSite, sites } from "@/content/sites";

type Params = { site: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return sites.map((site) => ({ site: site.id }));
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<Params>;
}) {
  const { site: siteId } = await params;
  const site = getSite(siteId);
  if (!site) notFound();

  return <SiteShell site={site}>{children}</SiteShell>;
}
