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
  atta: {
    url: "https://www.youtube.com/watch?v=RdTVnAKRTGk", platform: "YouTube",
    title: "Live on MÖTH RADIO, Hong Kong",
    detail: { en: "61-minute house set, March 2026", th: "เซ็ตเฮาส์ 61 นาที มีนาคม 2026" },
  },
  "dj-funktastic": {
    url: "https://www.youtube.com/watch?v=gCI78fnEJcQ", platform: "YouTube",
    title: "Live at KAWS:HOLIDAY Thailand",
    detail: { en: "98-minute R&B, Afrobeats and funk set, May 2025", th: "เซ็ต R&B แอโฟรบีตส์ และฟังก์ 98 นาที พฤษภาคม 2025" },
  },
  "kozy-kui": {
    url: "https://www.youtube.com/watch?v=0JpC2ARmkLE", platform: "YouTube",
    title: "24K Magic x Remember the Time",
    detail: { en: "4-minute live video, saxophone and DJ, March 2026", th: "วิดีโอการแสดงสด 4 นาที แซกโซโฟนและดีเจ มีนาคม 2026" },
  },
};

export const listenPicks: Readonly<Record<string, ListenPick>> = PICKS;
export function listenPick(artistId: string): ListenPick | undefined {
  return Object.hasOwn(PICKS, artistId) ? PICKS[artistId] : undefined;
}
