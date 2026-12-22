import { queryOptions, type QueryClient } from "@tanstack/react-query";
import {
  pageHref,
  type Site,
  type SiteVersion,
  type SnapshotPage,
} from "@/content/sites";

export type SnapshotData = {
  href: string;
  html: string;
};

export const snapshotQueryKey = (siteId: string, file: string) =>
  ["snapshot", siteId, file] as const;

export function snapshotQueryOptions(site: Site, page: SnapshotPage) {
  const href = pageHref(site, page);
  return queryOptions({
    queryKey: snapshotQueryKey(site.id, page.file),
    queryFn: async (): Promise<SnapshotData> => {
      const response = await fetch(href);
      if (!response.ok) {
        throw new Error(
          `Не удалось загрузить снимок ${href}: ${response.status}`,
        );
      }
      return { href, html: await response.text() };
    },
    staleTime: Infinity,
  });
}

export function prefetchSnapshot(
  queryClient: QueryClient,
  site: Site,
  page: SnapshotPage,
) {
  void queryClient
    .prefetchQuery(snapshotQueryOptions(site, page))
    .catch(() => {});
}

export function prefetchVersionSnapshots(
  queryClient: QueryClient,
  site: Site,
  version: SiteVersion,
) {
  for (const page of version.pages) {
    prefetchSnapshot(queryClient, site, page);
  }
}
