/**
 * Никнеймы из правой колонки сохранённых страниц форума: авторы последних
 * сообщений на момент снимка. Собраны из исходников в public/<site>/.
 */

export type PeopleSource = {
  year: number;
  file: string;
};

export type PeopleList = {
  names: string[];
  sources: PeopleSource[];
};

export const peopleBySite: Record<string, PeopleList> = {
  "hitmangame": {
    names: [
      "47w2000", "AbbottdiOg", "agasi22", "Arman47", "Assassin",
      "ChakeNorris", "Chameleon", "Charika", "DrDre", "Hitman222",
      "Jack", "KAMAZOOM", "Kasten", "modnik", "Nif-Nif",
      "Nightrunner", "Pichy", "SilentAssasin", "Tikrong", "Zewelitor",
      "Дарт", "Кашак", "Крстыч", "Турецкий",
    ],
    sources: [
      { year: 2009, file: "forum-2010.html" },
      { year: 2011, file: "forum-2011.html" },
      { year: 2013, file: "forum-main.html" },
    ],
  },
  "assassingame": {
    names: [
      "1997", "Acwilius", "Airing", "Akari™", "Andrem",
      "Assasin-Fikret", "Bowser", "Chameleon", "danil1974777", "Dead_Men",
      "Destrezza", "DIGERO", "DJustice", "Ego", "Evil_Dottore",
      "Fikret", "Galgaly", "Greeman", "HITassassin", "Horgon",
      "Imperial", "Ingrid", "Ipkis", "isneq", "Jack",
      "Jewdi", "Kane_West", "Lider_007", "LostMC", "maksym1up",
      "MasK", "Mister_Smex", "moRT", "Mr_Error", "Nart",
      "Nightrunner", "Patriot", "Persey", "pro^Sto", "RealDan",
      "RedBoom", "redbul", "Romix", "Romka7", "Ruslanor",
      "RX-7", "SAMSON", "Shikakaaa", "SnipeR", "Strateg",
      "TeS619", "Tezaura", "UbiCraft", "Vad1m", "VENjEY",
      "William_M", "Winnie_PK", "Zabiyaka", "Zheka",
      "Арди", "Давид", "Инквизитор", "Квазар", "Левиафан", "Макс",
      "Мотыль", "Павле", "Турецкий", "Фрэнки", "Шепард",
      "Шулег", "Ягайло",
    ],
    sources: [
      { year: 2010, file: "forum-2010.html" },
      { year: 2011, file: "forum-2012.html" },
      { year: 2013, file: "forum-2013.html" },
      { year: 2015, file: "forum-2015.html" },
    ],
  },
  "splintergame": {
    names: [
      "Artem1ism", "DoubleAgent", "Gh0sT", "Illuminatus", "Nightrunner",
      "sewer009", "Sniper",
    ],
    sources: [
      { year: 2013, file: "forum-2013.html" },
    ],
  },
};

export function getPeople(siteId: string): PeopleList | undefined {
  return peopleBySite[siteId];
}
