import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getSite, getVersion, sites } from "@/content/sites";
import Viewer from "@/components/Viewer";

type Params = { site: string; year: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return sites.flatMap((site) =>
    site.versions.map((version) => ({
      site: site.id,
      year: String(version.year),
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { site: siteId, year } = await params;
  const site = getSite(siteId);
  const version = site ? getVersion(site, year) : undefined;
  if (!site || !version) return {};

  return {
    title: version.title,
    description: version.description,
    alternates: {
      canonical: `/${site.id}/${version.year}/`,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#17140f",
};

export default async function ViewerPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { site: siteId, year } = await params;
  const site = getSite(siteId);
  const version = site ? getVersion(site, year) : undefined;
  if (!site || !version) notFound();

  return <Viewer site={site} version={version} />;
}
