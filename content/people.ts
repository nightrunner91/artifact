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
      "Acwilius", "Airing", "Assasin-Fikret", "Bowser",
      "Chameleon", "Dead_Men", "Destrezza", "Ego", "Evil_Dottore",
      "Horgon", "isneq", "Jack", "Kane_West", "Lider_007", "LostMC",
      "Mister_Smex", "Mr_Error", "Nightrunner", "Patriot", "pro^Sto",
      "RealDan", "RedBoom", "redbul", "RX-7", "Shikakaaa",
      "TeS619", "Tezaura", "Vad1m", "VENjEY", "Winnie_PK", "Zabiyaka",
      "Zheka",
      "Арди", "Инквизитор", "Мотыль", "Турецкий", "Шепард", "Шулег",
      "Ягайло",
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
