import type { Metadata, Viewport } from "next";

const SITE_URL = "https://artifact-theta-two.vercel.app";

const HOME_TITLE = "Артефакт: архив восстановленных сайтов из веб-архива";
const HOME_DESCRIPTION =
  "Артефакт собирает сайты из снимков Wayback Machine. Выпуск 01 — HitmanGame.Ru, выпуск 02 — AssassinGame.Ru, выпуск 03 — SprinterGame.";
const OG_TITLE = "Артефакт: архив восстановленных сайтов";
const OG_DESCRIPTION =
  "Выпуск 01 — HitmanGame.Ru. Выпуск 02 — AssassinGame.Ru. Выпуск 03 — SprinterGame.";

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
  themeColor: "#17140f",
  colorScheme: "light",
};

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержанию
      </a>

      <header className="vbar vbar--home">
        <div className="vbar__main">
          <a className="vbrand" href="/" aria-label="Артефакт, на главную">
            <span className="vbrand__mark" aria-hidden="true">
              А
            </span>
            <span className="vbrand__name">Артефакт</span>
          </a>
        </div>
      </header>

      <main className="triptych" id="main">
        <h1 className="visually-hidden">Архив восстановленных сайтов</h1>

        <a
          className="col home-issue home-issue--hitman"
          href="/hitmangame/2013/"
        >
          <h2 className="home-issue__title">HitmanGame.Ru</h2>
          <p className="home-issue__desc">
            Фанатский сайт о серии Hitman: новости, статьи, галереи и форум.
          </p>
          <p className="home-issue__years">2009 — 2013</p>
        </a>

        <a
          className="col home-issue home-issue--assassin"
          href="/assassingame/2015/"
        >
          <h2 className="home-issue__title">AssassinGame.Ru</h2>
          <p className="home-issue__desc">
            Фанатский сайт о серии Assassin&apos;s Creed: новости, статьи,
            галереи и форум.
          </p>
          <p className="home-issue__years">2010 — 2015</p>
        </a>

        <a
          className="col home-issue home-issue--sprinter"
          href="/sprintergame/2017/"
        >
          <h2 className="home-issue__title">SprinterGame</h2>
          <p className="home-issue__desc">
            Восстановленные страницы сайта SprinterGame: главная и форум из
            публичного архива Wayback Machine.
          </p>
          <p className="home-issue__years">2012 — 2017</p>
        </a>
      </main>
    </>
  );
}
