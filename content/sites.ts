export type SnapshotPage = {
  id: string;
  label: string;
  /** Имя сохранённой страницы в public/<site.id>/ */
  file: string;
  /** Заголовок документа, когда страница открыта в просмотрщике */
  title: string;
  /** Заголовок iframe для доступности */
  frameTitle: string;
  /** Часть фразы в noscript: «Открыть главную напрямую» */
  direct: string;
  /** Ссылка на оригинальный снимок в Wayback Machine */
  original: string;
  /** Подсказка у пункта переключения страниц */
  hint?: string;
};

export type SiteVersion = {
  year: number;
  title: string;
  description: string;
  pages: SnapshotPage[];
};

export type Site = {
  id: string;
  title: string;
  originalUrl: string;
  created: string;
  versions: SiteVersion[];
};

export const sites: Site[] = [
  {
    id: "hitmangame",
    title: "HitmanGame.Ru",
    originalUrl: "http://hitmangame.ru/",
    created: "2016",
    versions: [
      {
        year: 2009,
        title: "HitmanGame.Ru — 2009 · Артефакт",
        description:
          "Сохранённая главная страница HitmanGame.Ru 2009 года: табличная вёрстка на Ucoz, меню, опросы и чат. Снимок от 21 января 2009 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2009.html",
            title: "HitmanGame.Ru — 2009 · Артефакт",
            frameTitle: "Сохранённая главная страница HitmanGame.Ru за 2009 год",
            direct: "страницу",
            original:
              "https://web.archive.org/web/20090121125233/http://hitmangame.ru/",
          },
        ],
      },
      {
        year: 2010,
        title: "HitmanGame.Ru — 2010 · Артефакт",
        description:
          "Сохранённый форум HitmanGame.Ru 2010 года: тёмный дизайн на Ucoz, разделы серии Hitman, статистика и чат. Снимок от 23 марта 2010 года.",
        pages: [
          {
            id: "main",
            label: "Форум",
            file: "forum-2010.html",
            title: "HitmanGame.Ru — 2010 · Артефакт",
            frameTitle: "Сохранённая страница форума HitmanGame.Ru за 2010 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20100323142239/http://hitmangame.ru/forum/",
          },
        ],
      },
      {
        year: 2011,
        title: "HitmanGame.Ru — 2011 · Артефакт",
        description:
          "Сохранённые страницы HitmanGame.Ru 2011 года: главная с шапкой Hitman: Absolution и форум. Снимки от 18 и 24 сентября 2011 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2011.html",
            title: "HitmanGame.Ru — 2011 · Артефакт",
            frameTitle: "Сохранённая главная страница HitmanGame.Ru за 2011 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20110924232813/http://hitmangame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2011.html",
            title: "Форум HitmanGame.Ru — 2011 · Артефакт",
            frameTitle: "Сохранённая страница форума HitmanGame.Ru за 2011 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20110918130840/http://hitmangame.ru/forum/",
          },
        ],
      },
      {
        year: 2017,
        title: "HitmanGame.Ru — 2017 · Артефакт",
        description:
          "Сохранённые страницы HitmanGame.Ru 2017 года: главная с тёмным журнальным дизайном, форум и тема о Hitman: Blood Money. Снимки мая и июня 2017 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-main.html",
            title: "HitmanGame.Ru — 2017 · Артефакт",
            frameTitle: "Сохранённая главная страница HitmanGame.Ru за 2017 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20170617043224/http://hitmangame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-main.html",
            title: "Форум HitmanGame.Ru — 2017 · Артефакт",
            frameTitle: "Сохранённая страница форума HitmanGame.Ru за 2017 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20170530010332/http://hitmangame.ru/forum/index.html",
          },
          {
            id: "thread",
            label: "Тема",
            hint: "Тема форума о Hitman: Blood Money",
            file: "forum-topic.html",
            title: "Тема форума Hitman: Blood Money — 2017 · Артефакт",
            frameTitle:
              "Сохранённая тема форума Hitman: Blood Money за 2017 год",
            direct: "тему",
            original:
              "https://web.archive.org/web/20170601125956/http://hitmangame.ru/forum/18.html",
          },
        ],
      },
    ],
  },
];

export function getSite(id: string): Site | undefined {
  return sites.find((site) => site.id === id);
}

export function getVersion(site: Site, year: string): SiteVersion | undefined {
  return site.versions.find((version) => String(version.year) === year);
}

export function pageHref(site: Site, page: SnapshotPage): string {
  return `/${site.id}/${page.file}`;
}
