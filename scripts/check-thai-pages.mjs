// Checks the Thai marketing pages of a running site. Reads pages only.
//
//   node scripts/check-thai-pages.mjs http://127.0.0.1:3000
//   node scripts/check-thai-pages.mjs http://127.0.0.1:3000 http://127.0.0.1:3001
//
// With a second address (the version before a change) it also compares every
// English page of the two: head, structured data and body must be identical
// except for the hreflang links and the language button's target.

const [target, before] = process.argv.slice(2).map(url => url.replace(/\/$/, ""));
if (!target) throw new Error("Usage: node scripts/check-thai-pages.mjs <site> [site before the change]");

const failures = [];
let checks = 0;
const check = (ok, what) => { checks++; if (!ok) failures.push(what); };
const get = async (base, path, headers = {}) => {
  const response = await fetch(base + path, { redirect: "manual", headers });
  return { status: response.status, location: response.headers.get("location"), html: await response.text() };
};
const decode = value => value.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\s([^>]*)>`, "g"))].map(([, raw]) =>
  Object.fromEntries([...raw.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), decode(value)])));
/** What a crawler reads: Next's inline flight data repeats the page and carries build ids. */
const visible = html => html.replace(/<script(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/g, "");
const read = html => {
  const page = visible(html);
  const links = tags(page, "link");
  return {
    lang: page.match(/<html[^>]*\slang="([^"]*)"/)?.[1],
    title: decode(page.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""),
    canonical: links.filter(link => link.rel === "canonical").map(link => link.href),
    languages: Object.fromEntries(links.filter(link => link.hreflang).map(link => [link.hreflang, link.href])),
    languageCount: links.filter(link => link.hreflang).length,
    meta: Object.fromEntries(tags(page, "meta").map(meta => [meta.property ?? meta.name, meta.content])),
    jsonLd: [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json)),
    internal: [...new Set(tags(page, "a").map(a => a.href).filter(href => href?.startsWith("/")).map(href => href.split(/[?#]/)[0]))],
  };
};

const sitemap = (await get(target, "/sitemap.xml")).html;
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => entry.match(/<loc>(.*?)<\/loc>/)[1]);
const origin = new URL(entries[0]).origin;
const pathOf = url => new URL(url).pathname;
const absolute = path => (path === "/" ? origin : origin + path);
const isThai = path => path === "/th" || path.startsWith("/th/");
const thaiOf = path => (path === "/" ? "/th" : `/th${path}`);
const listed = entries.map(pathOf);
const profiles = listed.filter(path => /^\/artists\/./.test(path));
// Reachable but not in the sitemap: the unapproved cost page and the photo kits.
const kits = (await Promise.all(profiles.map(async path => ((await get(target, `${path}/kit`)).status === 200 ? `${path}/kit` : null)))).filter(Boolean);
// English for everyone until a Thai version exists: no /th address, no hreflang.
const englishOnly = ["/music-concept"];
const english = [...listed.filter(path => !isThai(path) && !englishOnly.includes(path)), "/dj-cost-bangkok", ...kits];
const paired = path => listed.includes(thaiOf(path.replace(/\/kit$/, ""))) || path === "/dj-cost-bangkok";

for (const path of englishOnly) {
  const page = read((await get(target, path)).html);
  check(page.canonical[0] === absolute(path) && page.languageCount === 0, `${path} claims a Thai version it does not have`);
  check((await get(target, thaiOf(path))).status === 404, `${thaiOf(path)} should not exist`);
}

const linked = new Set();
let translated = 0;
for (const path of english) {
  const [en, th] = await Promise.all([get(target, path), get(target, thaiOf(path))]);
  check(en.status === 200, `${path} answers ${en.status}`);
  check(th.status === 200, `${thaiOf(path)} answers ${th.status}`);
  const [enPage, thPage] = [read(en.html), read(th.html)];
  check(enPage.lang === "en", `${path} has lang ${enPage.lang}`);
  check(thPage.lang === "th", `${thaiOf(path)} has lang ${thPage.lang}`);
  check(enPage.canonical.length === 1 && enPage.canonical[0] === absolute(path), `${path} canonical ${enPage.canonical}`);
  check(/[ก-๙]/.test(thPage.title), `${thaiOf(path)} title is not Thai: ${thPage.title}`);
  check(/[ก-๙]/.test(thPage.meta.description), `${thaiOf(path)} description is not Thai`);
  check(!/[ก-๙]/.test(enPage.title + enPage.meta.description), `${path} has Thai in its title or description`);
  if (paired(path)) {
    translated++;
    const languages = JSON.stringify({ en: absolute(path), th: absolute(thaiOf(path)), "x-default": absolute(path) });
    for (const [address, page] of [[path, enPage], [thaiOf(path), thPage]]) {
      check(JSON.stringify(page.languages) === languages && page.languageCount === 3, `${address} hreflang ${JSON.stringify(page.languages)}`);
    }
    check(thPage.canonical.length === 1 && thPage.canonical[0] === absolute(thaiOf(path)), `${thaiOf(path)} canonical ${thPage.canonical}`);
    check(thPage.meta["og:url"] === absolute(thaiOf(path)), `${thaiOf(path)} og:url ${thPage.meta["og:url"]}`);
    // Structured data on a Thai page points at Thai pages; #fragments name one shared entity.
    const urls = JSON.stringify(thPage.jsonLd).match(/"(?:url|item)":"[^"]*"/g) ?? [];
    for (const url of urls) if (path !== "/") check(url.includes(`${origin}/th`) || url === `"url":"${origin}"`, `${thaiOf(path)} structured data has ${url}`);
  } else {
    check(thPage.canonical.length === 1 && thPage.canonical[0] === absolute(path), `${thaiOf(path)} (no Thai text) canonical ${thPage.canonical}`);
    check(thPage.languageCount === 0 && enPage.languageCount === 0, `${path} claims a Thai version it does not have`);
  }
  for (const href of thPage.internal) {
    linked.add(href);
    check(!english.includes(href), `${thaiOf(path)} links to the English ${href}`);
  }
  for (const href of enPage.internal) check(!isThai(href), `${path} links to the Thai ${href}`);
}
for (const href of linked) if (isThai(href)) check((await get(target, href)).status === 200, `broken Thai link ${href}`);

if (before) {
  // Build-specific file names, plus the two intended differences.
  const comparable = html => visible(html).replace(/<!-- -->/g, "").replace(/<meta name="next-size-adjust"[^>]*>/, "")
    .replace(/<link[^>]*hreflang=[^>]*>/gi, "").replace(/<input type="hidden" name="returnTo"[^>]*>/g, "")
    .replace(/\$ACTION_[^"]*"[^>]*/g, "").replace(/<link rel="(?:stylesheet|preload)"[^>]*\/_next\/static\/[^>]*>/g, "")
    .replace(/\/_next\/static\/[^"?&]*/g, "").replace(/dpl=[\w-]+/g, "").replace(/\s?class="[^"]*"/g, "");
  for (const path of [...english, ...englishOnly, "/privacy", "/terms", "/discover", "/assistant"]) {
    const [now, then] = await Promise.all([get(target, path), get(before, path)]);
    check(now.status === then.status, `${path} answers ${now.status}, before ${then.status}`);
    const [a, b] = [comparable(now.html), comparable(then.html)];
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    check(a === b, `${path} differs from before:\n  now    ${a.slice(Math.max(0, i - 60), i + 120)}\n  before ${b.slice(Math.max(0, i - 60), i + 120)}`);
  }
}

console.log(`${english.length} English pages, ${translated} with a Thai version, ${english.length - translated} artist pages without Thai text, ${entries.length} sitemap entries, ${checks} checks, ${failures.length} failed`);
for (const failure of failures) console.error(`FAIL ${failure}`);
process.exitCode = failures.length ? 1 : 0;
