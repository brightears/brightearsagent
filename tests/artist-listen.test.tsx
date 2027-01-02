import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("@/lib/db", () => ({ db: {} }));
import { catalogueLink } from "@/lib/agency/catalogue";
import { listenPick, listenPicks } from "@/lib/agency/listen";
import { buildAgencyRoster } from "@/lib/agency/roster";
import { ArtistProfile } from "@/components/artist-profile";

const profile = (id: string, stageName: string, th = false) => {
  const artist = buildAgencyRoster([{ id, stageName, profileImage: "https://res.cloudinary.com/x/a.jpg", mixcloud: "mixcloud.com/someone" }]).find(a => a.id === id)!;
  return renderToStaticMarkup(<ArtistProfile artist={artist} related={[]} th={th}/>);
};

describe("Listen section on artist profiles", () => {
  it("links each pick to the platform it names, over https", () => {
    for (const pick of Object.values(listenPicks)) expect(catalogueLink(pick.url)?.label).toBe(pick.platform);
  });
  it("opens the mix on the artist's own page and plays nothing on ours", () => {
    const html = profile("dj-benji", "Benji");
    expect(html).toContain('href="https://www.mixcloud.com/buabenchawan9/benji-001/" target="_blank" rel="noopener noreferrer"');
    expect(html).toContain("Opens on Mixcloud");
    expect(html).not.toMatch(/<(iframe|audio|video|embed|object)\b/);
    expect(html.indexOf("Opens on Mixcloud")).toBeLessThan(html.indexOf("profileBio"));
  });
  it("speaks Thai on the Thai page", () => {
    expect(profile("dj-benji", "Benji", true)).toContain("เปิดใน Mixcloud");
  });
  it("shows no section for an artist without a pick, even with a Mixcloud link", () => {
    expect(listenPick("dj-yui-truluv")).toBeUndefined();
    expect(listenPick("constructor")).toBeUndefined();
    expect(profile("dj-yui-truluv", "Yui Truluv")).not.toContain("Opens on");
  });
});
