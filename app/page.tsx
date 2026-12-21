import type { Metadata, Viewport } from "next";
import { HomeTriptych } from "@/components/HomeTriptych";

const SITE_URL = "https://artifact-theta-two.vercel.app";

const HOME_TITLE = "Артефакт: архив восстановленных сайтов из веб-архива";
const HOME_DESCRIPTION =
  "Артефакт собирает сайты из снимков Wayback Machine. Выпуск 01 — HitmanGame.ru, выпуск 02 — AssassinGame.ru, выпуск 03 — SplinterGame.ru.";
const OG_TITLE = "Артефакт: архив восстановленных сайтов";
const OG_DESCRIPTION =
  "Выпуск 01 — HitmanGame.ru. Выпуск 02 — AssassinGame.ru. Выпуск 03 — SplinterGame.ru.";

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    locale: "ru_RU",
    siteName: "Артефакт",
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    images: [`${SITE_URL}/assets/og.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: OG_TITLE,
    description: OG_DESCRIPTION,
    images: [`${SITE_URL}/assets/og.jpg`],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function HomePage() {
  return <HomeTriptych />;
}
