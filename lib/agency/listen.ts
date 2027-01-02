/**
 * One mix or set per artist, picked by hand for the Listen section on a profile.
 *
 * It only links to the artist's own page on the platform. Nothing is played,
 * embedded or hosted on brightears.io, because mixes contain other people's
 * records. An artist without a pick shows no section: a link alone is not
 * enough, as an old mix in another style would promise the wrong sound.
 * Listen to a mix and check its date and style before adding it.
 */
export type ListenPick = {
  url: string;
  platform: "Mixcloud" | "SoundCloud" | "YouTube" | "Spotify";
  title: string;
  detail: { en: string; th: string };
};

const PICKS: Record<string, ListenPick> = {
  "dj-benji": {
    url: "https://www.mixcloud.com/buabenchawan9/benji-001/", platform: "Mixcloud",
    title: "DJ Benji Ep 001",
    detail: { en: "52-minute mix, March 2026", th: "มิกซ์ 52 นาที มีนาคม 2026" },
  },
  koladas: {
    url: "https://www.youtube.com/watch?v=6i9fnL12xVI", platform: "YouTube",
    title: "Live at APT 101 Bangkok",
    detail: { en: "53-minute tech house set, October 2026", th: "เซ็ตเทคเฮาส์ 53 นาที ตุลาคม 2026" },
  },
  "mark-henderson": {
    url: "https://www.mixcloud.com/MarkHendersonDJ/", platform: "Mixcloud",
    title: "House Your Weekend",
    detail: { en: "A new house mix almost every week", th: "มิกซ์เฮาส์ใหม่เกือบทุกสัปดาห์" },
  },
};

export const listenPicks: Readonly<Record<string, ListenPick>> = PICKS;
export function listenPick(artistId: string): ListenPick | undefined {
  return Object.hasOwn(PICKS, artistId) ? PICKS[artistId] : undefined;
}
