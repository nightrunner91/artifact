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
      "_ZHeKa_", "Acwilius", "Chameleon", "j-LIKS", "Jack",
      "Jimmy_Smith", "KhramovDes", "Lauri_tuM", "Lider_007", "Mister_Smex",
      "Mr_Error", "Nalimx", "Nightrunner", "Patriot", "pro^Sto",
      "RedBoom", "RUTAKATE", "Sessor", "TeS619", "Tezaura",
      "Urchina", "Альтаир123", "Инквизитор", "Макс", "Шепард",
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
