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
    title: "HitmanGame.ru",
    originalUrl: "http://hitmangame.ru/",
    created: "2016",
    versions: [
      {
        year: 2009,
        title: "HitmanGame.ru — 2009 · Артефакт",
        description:
          "Сохранённые страницы HitmanGame.ru 2009 года: главная с шапкой-логотипом, свежими новостями, меню разделов и опросом, а также форум с тёмным дизайном на Ucoz. Снимки от 6 и 23 марта 2009 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2010.html",
            title: "HitmanGame.ru — 2009 · Артефакт",
            frameTitle: "Сохранённая главная страница HitmanGame.ru за 2009 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20100306182528/http://hitmangame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2010.html",
            title: "Форум HitmanGame.ru — 2009 · Артефакт",
            frameTitle: "Сохранённая страница форума HitmanGame.ru за 2009 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20100323142239/http://hitmangame.ru/forum/",
          },
        ],
      },
      {
        year: 2011,
        title: "HitmanGame.ru — 2011 · Артефакт",
        description:
          "Сохранённые страницы HitmanGame.ru 2011 года: главная с шапкой Hitman: Absolution и форум. Снимки от 18 и 24 сентября 2011 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2011.html",
            title: "HitmanGame.ru — 2011 · Артефакт",
            frameTitle: "Сохранённая главная страница HitmanGame.ru за 2011 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20110924232813/http://hitmangame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2011.html",
            title: "Форум HitmanGame.ru — 2011 · Артефакт",
            frameTitle: "Сохранённая страница форума HitmanGame.ru за 2011 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20110918130840/http://hitmangame.ru/forum/",
          },
        ],
      },
      {
        year: 2013,
        title: "HitmanGame.ru — 2013 · Артефакт",
        description:
          "Сохранённые страницы HitmanGame.ru 2013 года: главная с тёмным журнальным дизайном и форум. Снимки мая и июня 2013 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-main.html",
            title: "HitmanGame.ru — 2013 · Артефакт",
            frameTitle: "Сохранённая главная страница HitmanGame.ru за 2013 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20170617043224/http://hitmangame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-main.html",
            title: "Форум HitmanGame.ru — 2013 · Артефакт",
            frameTitle: "Сохранённая страница форума HitmanGame.ru за 2013 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20170530010332/http://hitmangame.ru/forum/index.html",
          },
        ],
      },
    ],
  },
  {
    id: "assassingame",
    title: "AssassinGame.ru",
    originalUrl: "http://assassingame.ru/",
    created: "2010",
    versions: [
      {
        year: 2010,
        title: "AssassinGame.ru — 2010 · Артефакт",
        description:
          "Сохранённые страницы AssassinGame.ru 2010 года: главная с шапкой, меню разделов серии Assassin's Creed, свежими новостями, опросом и обратным отсчётом, а также форум на Borda.ru со списком разделов, статистикой и посетителями. Снимки от 13 октября и 9 июля 2010 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2010.html",
            title: "AssassinGame.ru — 2010 · Артефакт",
            frameTitle:
              "Сохранённая главная страница AssassinGame.ru за 2010 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20101013075730/http://assassingame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2010.html",
            title: "Форум AssassinGame.ru — 2010 · Артефакт",
            frameTitle:
              "Сохранённая страница форума AssassinGame.ru за 2010 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20100709032223/http://assassinsgame.forum24.ru/",
          },
        ],
      },
      {
        year: 2011,
        title: "AssassinGame.ru — 2011 · Артефакт",
        description:
          "Сохранённые страницы AssassinGame.ru 2011 года: главная с шапкой, переключателем светлой и тёмной тем, меню разделов серии Assassin's Creed, свежими новостями, опросом, календарём и галереей, а также форум со списком разделов, статистикой и посетителями. Снимки от 22 марта и 13 января 2011 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2012.html",
            title: "AssassinGame.ru — 2011 · Артефакт",
            frameTitle:
              "Сохранённая главная страница AssassinGame.ru за 2011 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20120322010522/http://assassingame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2012.html",
            title: "Форум AssassinGame.ru — 2011 · Артефакт",
            frameTitle:
              "Сохранённая страница форума AssassinGame.ru за 2011 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20120113125733/http://forum.assassingame.ru/",
          },
        ],
      },
      {
        year: 2012,
        title: "AssassinGame.ru — 2012 · Артефакт",
        description:
          "Сохранённые страницы AssassinGame.ru 2012 года: светлый дизайн на Ucoz с шапкой Assassin's Creed III, тёмным меню, лентой новостей с видео и скриншотами, боковой навигацией по разделам серии, поиском, календарём, опросом и комментариями, а также форум в том же дизайне. Снимок от 18 июня 2012 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2012-06.html",
            title: "AssassinGame.ru — 2012 · Артефакт",
            frameTitle:
              "Сохранённая главная страница AssassinGame.ru за 2012 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20120618185151/http://assassingame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2012-06.html",
            title: "Форум AssassinGame.ru — 2012 · Артефакт",
            frameTitle:
              "Воссозданная страница форума AssassinGame.ru за 2012 год",
            direct: "форум",
            hint: "Форум воссоздан по дизайну главной страницы 2012 года",
            original:
              "https://web.archive.org/web/20120618185151/http://assassingame.ru/",
          },
        ],
      },
      {
        year: 2013,
        title: "AssassinGame.ru — 2013 · Артефакт",
        description:
          "Сохранённые страницы AssassinGame.ru 2013 года: главная в новом дизайне на Ucoz с шапкой Assassin's Creed IV: Black Flag, слайдером, лентой новостей, календарём, профилем и виджетом сообщества, а также форум со списком разделов, статистикой и посетителями. Снимки от 25 июня и 13 июня 2013 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2013.html",
            title: "AssassinGame.ru — 2013 · Артефакт",
            frameTitle:
              "Сохранённая главная страница AssassinGame.ru за 2013 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20130625131225/http://assassingame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2013.html",
            title: "Форум AssassinGame.ru — 2013 · Артефакт",
            frameTitle:
              "Сохранённая страница форума AssassinGame.ru за 2013 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20130613144413/http://assassingame.ru/forum/",
          },
        ],
      },
      {
        year: 2015,
        title: "AssassinGame.ru — 2015 · Артефакт",
        description:
          "Сохранённые страницы AssassinGame.ru 2015 года: главная в светлом дизайне на Ucoz с верхним меню, лентой новостей о Assassin's Creed Syndicate, рубриками, поиском, календарём, профилем и комментариями, а также форум со списком разделов серии, статистикой и днём рождения участника. Снимки от 1 декабря 2015 года и 5 июля 2017 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2015.html",
            title: "AssassinGame.ru — 2015 · Артефакт",
            frameTitle:
              "Сохранённая главная страница AssassinGame.ru за 2015 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20170716001438/http://assassingame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2015.html",
            title: "Форум AssassinGame.ru — 2015 · Артефакт",
            frameTitle:
              "Сохранённая страница форума AssassinGame.ru за 2015 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20170705012015/http://assassingame.ru/forum/",
          },
        ],
      },
    ],
  },
  {
    id: "splintergame",
    title: "SplinterGame.ru",
    originalUrl: "http://splintergame.ru/",
    created: "2011",
    versions: [
      {
        year: 2012,
        title: "SplinterGame.ru — 2012 · Артефакт",
        description:
          "Сохранённая главная страница SplinterGame.ru 2012 года: шапка Splinter Cell: Blacklist на светлом фоне с Сэмом Фишером, тёмное меню разделов, календарь, профиль, полезные ссылки, опрос, обсуждения, лента новостей и файлов, а также футер с юридическим текстом. Снимок от 23 октября 2012 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2012.html",
            title: "SplinterGame.ru — 2012 · Артефакт",
            frameTitle:
              "Сохранённая главная страница SplinterGame.ru за 2012 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20121023110209/http://splintergame.ru/",
          },
        ],
      },
      {
        year: 2013,
        title: "SplinterGame.ru — 2013 · Артефакт",
        description:
          "Сохранённые страницы SplinterGame.ru 2013 года: главная в обновлённом дизайне с шапкой Splinter Cell: Blacklist, слайдером, меню разделов, лентой новостей, обсуждениями на форуме, входом в профиль, поиском, категориями и футером, а также форум со списком разделов серии, статистикой и посетителями. Снимки от 19 июля и 27 августа 2013 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2013.html",
            title: "SplinterGame.ru — 2013 · Артефакт",
            frameTitle:
              "Сохранённая главная страница SplinterGame.ru за 2013 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20130719102244/http://splintergame.ru/",
          },
          {
            id: "forum",
            label: "Форум",
            file: "forum-2013.html",
            title: "Форум SplinterGame.ru — 2013 · Артефакт",
            frameTitle:
              "Сохранённая страница форума SplinterGame.ru за 2013 год",
            direct: "форум",
            original:
              "https://web.archive.org/web/20130827095402/http://splintergame.ru/forum/",
          },
        ],
      },
      {
        year: 2015,
        title: "SplinterGame.ru — 2015 · Артефакт",
        description:
          "Сохранённая главная страница SplinterGame.ru 2015 года: обновлённый полноширинный дизайн на Ucoz с верхним меню разделов, слайдером с крупными подписями, блоками обсуждений на форуме, последних новостей, статей и файлов, а также футером со ссылками и счётчиками. Снимок от 15 апреля 2016 года.",
        pages: [
          {
            id: "main",
            label: "Главная",
            file: "site-2015.html",
            title: "SplinterGame.ru — 2015 · Артефакт",
            frameTitle:
              "Сохранённая главная страница SplinterGame.ru за 2015 год",
            direct: "главную",
            original:
              "https://web.archive.org/web/20160415152233/http://splintergame.ru/",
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
