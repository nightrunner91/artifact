/**
 * Черновые события сайтов. Пока заполнена только хронология доменов
 * AssassinGame.ru; остальные сайты получат события позже.
 */

export type SiteEvent = {
  date: string;
  title: string;
  text: string;
  source?: {
    label: string;
    href: string;
  };
};

export const eventsBySite: Record<string, SiteEvent[]> = {
  "assassingame": [
    {
      date: "16 февраля 2010",
      title: "Запуск сайта на uCoz",
      text: "Сайт открылся на платформе uCoz. В архивных страницах шаблонные ресурсы загружаются с assassin-game.ucoz.net, а счётчик uCoz ведёт на идентификатор assassin-game — это исходный юкозовский адрес. Публично сайт работал на привязанном домене AssassinsGame.net.ru.",
      source: {
        label: "Снимок AssassinsGame.net.ru в Wayback Machine, 22 июня 2010",
        href: "https://web.archive.org/web/20100622050543/http://assassinsgame.net.ru/",
      },
    },
    {
      date: "12 сентября 2010",
      title: "Переезд на AssassinGame.ru",
      text: "Сайт сменил домен с AssassinsGame.net.ru на AssassinGame.ru. В теме «История проекта» на форуме переезд описан именно этой датой.",
      source: {
        label: "Тема «История проекта» на форуме AssassinGame.ru",
        href: "https://web.archive.org/web/2010/http://forum.assassingame.ru/forum/27-7-1",
      },
    },
    {
      date: "22 сентября 2010",
      title: "Новый форум на uCoz",
      text: "Старый форум на Borda.ru закрылся, ему на смену открылся форум на uCoz. Его юкозовский домен — forumassassin.do.am, он работает до сих пор.",
      source: {
        label: "Форум forumassassin.do.am",
        href: "https://forumassassin.do.am/",
      },
    },
  ],
};

export function getEvents(siteId: string): SiteEvent[] | undefined {
  return eventsBySite[siteId];
}
