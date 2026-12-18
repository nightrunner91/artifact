import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";

const SITE_URL = "https://artifact-theta-two.vercel.app";

const HOME_TITLE = "Артефакт: архив восстановленных сайтов из веб-архива";
const HOME_DESCRIPTION =
  "Артефакт собирает сайты из снимков Wayback Machine. Выпуск 01 — HitmanGame.Ru: четыре версии сайта и форума за 2009, 2010, 2011 и 2017 годы.";
const OG_TITLE = "Артефакт: архив восстановленных сайтов";
const OG_DESCRIPTION =
  "Выпуск 01 — HitmanGame.Ru: семь страниц из снимков Wayback Machine за 2009, 2010, 2011 и 2017 годы.";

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
  themeColor: "#efeae0",
  colorScheme: "light",
};

const rise = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#issue-01">
        Перейти к содержанию
      </a>

      <main className="triptych" id="main">
        <article
          className="col issue"
          id="issue-01"
          tabIndex={-1}
          aria-labelledby="issue-title"
        >
          <header className="col__bar">
            <a className="brand" href="/" aria-label="Артефакт, на главную">
              <span className="brand__name">Артефакт</span>
              <span className="brand__dot" aria-hidden="true">
                .
              </span>
            </a>
            <span className="col__meta">выпуск 01 / 03</span>
          </header>

          <div className="issue__head">
            <p className="kicker rise" style={rise(60)}>
              <span className="kicker__tag">Выпуск 01</span>
              <span>Фанатский сайт о серии Hitman</span>
            </p>
            <h1 id="issue-title" className="rise" style={rise(120)}>
              HitmanGame.Ru
            </h1>
            <p className="issue__lead rise" style={rise(190)}>
              Новости, статьи, галереи и форум о серии Hitman. В архиве — семь
              страниц из публичных снимков Wayback Machine за 2009, 2010, 2011 и
              2017 годы.
            </p>
            <div className="issue__actions rise" style={rise(250)}>
              <a className="btn" href="/hitmangame/2017/">
                Открыть 2017{" "}
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </a>
              <a className="link-more" href="#versions">
                Все версии <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <a
            className="exhibit rise"
            href="/hitmangame/2017/?page=forum"
            style={rise(300)}
            aria-label="Открыть форум HitmanGame.Ru 2017 года в просмотрщике"
          >
            <span className="exhibit__bar">
              <span className="exhibit__url">hitmangame.ru/forum</span>
              <span>снимок 30.05.2017</span>
            </span>
            <span className="exhibit__shot">
              <img
                src="/assets/shots/hero-2017.webp"
                width={1200}
                height={900}
                fetchPriority="high"
                alt="Форум HitmanGame.Ru в дизайне 2017 года: тёмная шапка с силуэтом Агента 47 и списком разделов"
              />
            </span>
          </a>

          <section
            className="versions"
            id="versions"
            aria-labelledby="versions-title"
          >
            <div className="sec-row">
              <h2 id="versions-title">Версии</h2>
              <span className="sec-row__count">04</span>
            </div>
            <ol className="ver-list">
              <li>
                <a className="ver" href="/hitmangame/2009/">
                  <span className="ver__year">2009</span>
                  <span className="ver__thumb">
                    <img
                      src="/assets/shots/2009.webp"
                      width={1000}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      alt="Главная страница HitmanGame.Ru 2009 года с боковым меню, опросами и чатом"
                    />
                  </span>
                  <span className="ver__body">
                    <span className="ver__name">Табличная вёрстка на Ucoz</span>
                    <span className="ver__meta">
                      главная · 1 страница · 21.01.2009
                    </span>
                  </span>
                  <span className="ver__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
              <li>
                <a className="ver" href="/hitmangame/2010/">
                  <span className="ver__year">2010</span>
                  <span className="ver__thumb">
                    <img
                      src="/assets/shots/2010.webp"
                      width={1000}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      alt="Форум HitmanGame.Ru 2010 года с логотипом форума, разделами серии Hitman и статистикой"
                    />
                  </span>
                  <span className="ver__body">
                    <span className="ver__name">Форум на Ucoz</span>
                    <span className="ver__meta">
                      форум · 1 страница · 23.03.2010
                    </span>
                  </span>
                  <span className="ver__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
              <li>
                <a className="ver" href="/hitmangame/2011/">
                  <span className="ver__year">2011</span>
                  <span className="ver__thumb">
                    <img
                      src="/assets/shots/2011.webp"
                      width={1000}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      alt="Главная страница HitmanGame.Ru 2011 года с шапкой Hitman: Absolution"
                    />
                  </span>
                  <span className="ver__body">
                    <span className="ver__name">
                      Шапка с Hitman: Absolution
                    </span>
                    <span className="ver__meta">
                      сайт и форум · 2 страницы · 24.09.2011
                    </span>
                  </span>
                  <span className="ver__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
              <li>
                <a className="ver" href="/hitmangame/2017/">
                  <span className="ver__year">2017</span>
                  <span className="ver__thumb">
                    <img
                      src="/assets/shots/2017.webp"
                      width={1000}
                      height={750}
                      loading="lazy"
                      decoding="async"
                      alt="Главная страница HitmanGame.Ru 2017 года с тёмным журнальным дизайном"
                    />
                  </span>
                  <span className="ver__body">
                    <span className="ver__name">Тёмный журнальный дизайн</span>
                    <span className="ver__meta">
                      сайт, форум и тема · 3 страницы · 17.06.2017
                    </span>
                  </span>
                  <span className="ver__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            </ol>
          </section>

          <section className="how" aria-labelledby="how-title">
            <h2 id="how-title">Как это устроено</h2>
            <p>
              Каждая версия открывается в просмотрщике: год и страницу можно
              переключить на месте, а оригинальный снимок — открыть в Wayback
              Machine. Стили, изображения, скрипты и тексты остались такими,
              какими их сохранил архив.
            </p>
          </section>

          <footer className="col__foot issue__foot">
            <div className="foot__links">
              <a
                href="https://github.com/nightrunner91/artifact"
                target="_blank"
                rel="noopener"
              >
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a
                href="https://web.archive.org/web/*/hitmangame.ru/*"
                target="_blank"
                rel="noopener"
              >
                Снимки в Wayback <span aria-hidden="true">↗</span>
              </a>
            </div>
            <p className="foot__legal">
              © 2026 Артефакт. Снимки страниц — Wayback Machine (Internet
              Archive). HitmanGame.Ru — фанатский сайт, права на материалы
              принадлежат авторам.
            </p>
          </footer>
        </article>

        <aside
          className="col slot slot--paper"
          aria-labelledby="slot-2-title"
        >
          <header className="col__bar">
            <span className="col__label">Выпуск 02</span>
            <span className="col__meta">свободно</span>
          </header>
          <div className="slot__frame rise" style={rise(180)}>
            <span className="slot__num" aria-hidden="true">
              02
            </span>
            <div className="slot__copy">
              <h2 id="slot-2-title">Свободный слот</h2>
              <p>
                Здесь появится следующий сайт, восстановленный из веб-архива.
              </p>
            </div>
          </div>
          <footer className="col__foot slot__foot">
            <span>Артефакт</span>
            <span>02 / 03</span>
          </footer>
        </aside>

        <aside className="col slot slot--ink" aria-labelledby="slot-3-title">
          <header className="col__bar">
            <span className="col__label">Выпуск 03</span>
            <span className="col__meta">свободно</span>
          </header>
          <div className="slot__frame rise" style={rise(260)}>
            <span className="slot__num" aria-hidden="true">
              03
            </span>
            <div className="slot__copy">
              <h2 id="slot-3-title">Свободный слот</h2>
              <p>Место для третьего сайта коллекции.</p>
            </div>
          </div>
          <footer className="col__foot slot__foot">
            <span>Артефакт</span>
            <span>03 / 03</span>
          </footer>
        </aside>
      </main>
    </>
  );
}
