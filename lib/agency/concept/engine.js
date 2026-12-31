/* Turns a manager's answers into a concept. No wording lives here (see data/texts.en.js) and nothing is random:
   the same answers always give the same concept. Works in the browser and in node (for the tests). */
(function (root) {
const node = typeof module !== "undefined" && module.exports;
const RULES = node ? require("./data/rules.js") : root.RULES;
const ARTISTS = node ? require("./data/artists.js") : root.ARTISTS;
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY = 1440;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round1 = v => Math.round(v * 10) / 10;
const uniq = a => [...new Set(a)];
const mid = r => (r[0] + r[1]) / 2;

function parseTime(t) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || "").trim());
  if (!m || +m[2] > 59 || +m[1] > 30) return null;
  return +m[1] * 60 + +m[2];
}
function clock(min) { const m = ((min % DAY) + DAY) % DAY; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }

/* ---------- answers ---------- */
function normalise(raw) {
  const errors = [], known = (v, set, d) => (Object.hasOwn(set, v) ? v : d), list = (v, set) => uniq(Array.isArray(v) ? v : v ? [v] : []).filter(x => Object.hasOwn(set, x));
  const a = {
    name: String(raw.name || "").trim().slice(0, 60), type: raw.type,
    guests: list(raw.guests, RULES.guests).slice(0, 3),
    size: ["small", "medium", "large"].includes(raw.size) ? raw.size : "medium",
    setup: ["booth", "space", "nothing"].includes(raw.setup) ? raw.setup : "booth",
    dancing: known(raw.dancing, RULES.dancing, "sometimes"),
    early: known(raw.early, RULES.moods, "easy"), late: known(raw.late, RULES.moods, "lively"), ending: ["soft", "high"].includes(raw.ending) ? raw.ending : "us",
    sounds: list(raw.sounds, RULES.paths).slice(0, 2), familiar: ["known", "mix", "discover"].includes(raw.familiar) ? raw.familiar : "mix",
    never: list(raw.never, RULES.never), neverText: String(raw.neverText || "").replace(/\s+/g, " ").trim().slice(0, 120),
  };
  if (!Object.hasOwn(RULES.venues, raw.type || "")) errors.push("type");
  a.days = DAYS.filter(d => (raw.days || []).includes(d));
  if (!a.days.length) errors.push("days");
  const o = parseTime(raw.open), c = parseTime(raw.close);
  if (o === null || c === null) errors.push("times");
  else if (o % DAY === c % DAY) errors.push("sameTime");
  else {
    // A venue that opens after midnight belongs to the night before.
    a.open = o % DAY < 300 ? o % DAY + DAY : o % DAY;
    const end = v => { let x = v % DAY; while (x <= a.open) x += DAY; return x; };
    a.close = end(c);
    if (a.close - a.open < 60) errors.push("tooShort");
    const lc = parseTime(raw.lateClose);
    a.lateClose = lc === null ? null : end(lc);
    if (a.lateClose !== null && a.lateClose <= a.close) a.lateClose = null;     // only ever later than usual
    const lim = parseTime(raw.limit);
    a.limit = lim === null ? null : end(lim);
    if (a.limit !== null && a.limit >= (a.lateClose || a.close)) a.limit = null; // a limit after closing changes nothing
  }
  a.busyAsked = DAYS.filter(d => (raw.busy || []).includes(d));
  a.busy = a.busyAsked.filter(d => a.days.includes(d));
  a.busyAssumed = !a.busy.length;
  if (a.busyAssumed && a.days.length) {
    const wish = a.type === "brunch" ? ["sat", "sun"] : ["fri", "sat"];
    a.busy = wish.filter(d => a.days.includes(d));
    if (!a.busy.length) a.busy = [a.days[a.days.length - 1]];
  }
  return { a, errors };
}

/* ---------- which sounds ---------- */
function bans(a) {
  const v = RULES.venues[a.type], b = { styles: new Set(v.avoid), paths: new Set(), acts: new Set(), flags: new Set(["explicit"]), colour: new Set(), sleepy: false };
  for (const n of a.never) {
    const r = RULES.never[n];
    (r.styles || []).forEach(s => b.styles.add(s)); (r.paths || []).forEach(s => b.paths.add(s)); (r.acts || []).forEach(s => b.acts.add(s)); (r.flags || []).forEach(s => b.flags.add(s));
    if (r.sleepy) b.sleepy = true;
  }
  const wish = RULES.onlyWhenAsked;              // out of fashion: only for a manager who asks for it
  if (!a.sounds.some(s => wish.asked.includes(s))) { wish.never.forEach(s => b.styles.add(s)); wish.colour.forEach(s => b.colour.add(s)); b.flags.add("disco"); }
  if (v.maxBpm) for (const id in RULES.styles) if (!RULES.styles[id].feel && RULES.styles[id].bpm[0] > v.maxBpm - 3) b.styles.add(id);
  if (a.guests.includes("families")) b.flags.add("adult");
  return b;
}
function rankPaths(a, b) {
  const v = RULES.venues[a.type];
  return Object.keys(RULES.paths).map((id, i) => {
    let s = -i / 1000;
    const d = v.paths.indexOf(id); if (d >= 0) s += 3 - d;
    const p = a.sounds.indexOf(id); if (p >= 0) s += 20 - p;
    for (const g of a.guests) s += RULES.guests[g][id] || 0;
    if (b.paths.has(id)) s -= 100;
    return { id, s };
  }).sort((x, y) => y.s - x.s).filter(x => x.s > -50).slice(0, 3).map(x => x.id);
}

/* ---------- the shape of the day ---------- */
function moments(a, close) {
  const v = RULES.venues[a.type], open = a.open, dur = close - open;
  const at = m => {
    if (!v.relative) return parseTime(m[1]);
    if (typeof m[1] === "string") return dur >= 180 ? close - +m[1].split("-")[1] : null;
    return open + Math.round(dur * m[1] / 30) * 30;
  };
  let list = v.moments.map(m => ({ id: m[0], start: at(m), lo: m[2], hi: m[3], pull: m[4] })).filter(m => m.start !== null);
  let segs = list.map((m, i) => ({ ...m, start: i === 0 ? open : Math.max(open, m.start), end: Math.min(close, i + 1 < list.length ? list[i + 1].start : close) })).filter(s => s.end > s.start);
  if (a.limit !== null && a.limit > open && a.limit < close) {
    segs = segs.flatMap(s => a.limit > s.start && a.limit < s.end ? [{ ...s, end: a.limit }, { ...s, start: a.limit, id: "afterlimit", limited: true }] : s.start >= a.limit ? [{ ...s, id: "afterlimit", limited: true }] : [s]);
    const lim = segs.filter(s => s.limited);
    if (lim.length > 1) segs = [...segs.filter(s => !s.limited), { ...lim[0], end: close }];
  }
  // Nobody plans a 20-minute chapter: short ones join their neighbour.
  for (let i = 0; i < segs.length && segs.length > 1;) {
    const s = segs[i];
    if (s.end - s.start >= (v.relative ? 30 : 45) || s.limited) { i++; continue; }
    if (i + 1 < segs.length && !segs[i + 1].limited) segs[i + 1].start = s.start;
    else if (i > 0) segs[i - 1].end = s.end;
    else { i++; continue; }
    segs.splice(i, 1); i = 0;
  }
  while (segs.length > 5) {
    let best = 0;
    for (let i = 0; i + 1 < segs.length; i++) if (segs[i + 1].end - segs[i].start < segs[best + 1].end - segs[best].start) best = i;
    const longer = segs[best + 1].end - segs[best + 1].start >= segs[best].end - segs[best].start ? segs[best + 1] : segs[best];
    segs.splice(best, 2, { ...longer, start: segs[best].start, end: segs[best + 1].end });
  }
  // A night that ends high has no closing part that calms down.
  if (a.ending === "high" && segs.length > 1 && !segs[segs.length - 1].limited && segs[segs.length - 2].pull - segs[segs.length - 1].pull > .12) { const out = segs.pop(); segs[segs.length - 1].end = out.end; }
  // How the night ends is the manager's choice. Without one, the venue type decides (see "cooldown" in the rules).
  const last = segs[segs.length - 1], asked = a.ending === "soft", length = last.end - last.start;
  if (!last.limited && (asked ? dur >= 120 : a.ending === "us" && v.cooldown && dur >= 180)) {
    if (length >= 60) { segs.push({ ...last, id: "lasthalf", start: last.end - 30, cool: true }); last.end -= 30; }
    else if (segs.length > 1) { segs[segs.length - 2].end = last.end - 30; Object.assign(last, { id: "lasthalf", start: last.end - 30, cool: true }); }   // too short to split
  }
  return segs;
}
function setEnergy(a, segs, shift, b) {
  const v = RULES.venues[a.type], e0 = RULES.moods[a.early], e1 = RULES.moods[a.late];
  const pulls = segs.map(s => s.pull), lo = Math.min(...pulls), hi = Math.max(...pulls);
  segs.forEach((s, i) => {
    const p = hi > lo ? (s.pull - lo) / (hi - lo) : .5;
    let cap = Math.min(s.hi, v.cap, RULES.dancing[a.dancing]);
    if (s.start < parseTime(RULES.daytimeEnergy.before)) cap = Math.min(cap, RULES.daytimeEnergy.cap);
    if (a.guests.includes("families") && s.start < parseTime(RULES.familyEnergy.before)) cap = Math.min(cap, RULES.familyEnergy.cap);
    s.want = e0 + (e1 - e0) * p;
    let e = clamp(s.want + shift, Math.min(cap, shift < 0 ? s.lo - 1 : s.lo), cap);
    if (s.cool) e = Math.max(3, segs[i - 1].energy - 2);
    if (b.sleepy) e = Math.max(e, Math.min(RULES.noSleepyFloor, cap));
    if (s.limited) e = Math.min(e, RULES.limitEnergy);
    s.cap = cap; s.energy = round1(clamp(e, 1, 10));
  });
  return segs;
}

/* ---------- styles, tempo, tracks ---------- */
const inTime = (style, seg) => !style.from || (seg.start + seg.end) / 2 >= parseTime(style.from) || seg.start >= DAY;
const distance = (r, e) => e < r[0] ? r[0] - e : e > r[1] ? e - r[1] : 0;
function playable(id, seg, b, slack) { const s = RULES.styles[id]; return !b.styles.has(id) && inTime(s, seg) && distance(s.energy, seg.energy) <= slack; }
function fromPath(path, seg, b, not) {
  const steps = RULES.paths[path].filter(([id]) => id !== not && (not || !b.colour.has(id)) && playable(id, seg, b, .6) && (!not || mixes(not, id, seg.energy)));
  steps.sort((x, y) => distance([x[1], x[2]], seg.energy) - distance([y[1], y[2]], seg.energy));
  return steps.length ? steps[0][0] : null;
}
function anyStyle(seg, b, not) {
  const ids = Object.keys(RULES.styles).filter(id => id !== not && (not || !b.colour.has(id)) && !b.styles.has(id) && inTime(RULES.styles[id], seg));
  ids.sort((x, y) => distance(RULES.styles[x].energy, seg.energy) - distance(RULES.styles[y].energy, seg.energy) || Math.abs(mid(RULES.styles[x].energy) - seg.energy) - Math.abs(mid(RULES.styles[y].energy) - seg.energy));
  return ids[0] || null;
}
function mixes(x, y, energy) {               // can a DJ move between the two without stopping the room?
  for (const [m, o] of [[x, y], [y, x]]) if (RULES.styles[m].with && !RULES.styles[m].with.includes(o)) return false;
  if (energy < 5) return RULES.styles[x].feel || RULES.styles[y].feel ? Math.max(RULES.styles[x].bpm[0], RULES.styles[y].bpm[0]) < 105 : true;   // no house between jazz or soul records
  const p = tempo(x, energy), q = tempo(y, energy);
  return !p || !q || Math.abs(mid(p) - mid(q)) / mid(p) <= .12;
}
function tempo(id, energy) {
  const s = RULES.styles[id]; if (s.feel) return null;
  const c = s.bpm[0] + (s.bpm[1] - s.bpm[0]) * clamp((energy - s.energy[0]) / (s.energy[1] - s.energy[0]), 0, 1), w = Math.min(3, (s.bpm[1] - s.bpm[0]) / 2);
  const lo = clamp(c - w, s.bpm[0], s.bpm[1] - 2 * w); return [Math.round(lo), Math.round(lo + 2 * w)];
}
function openingStyle(a, seg, b) {            // a venue type can have a fixed first sound (see "opening" in the rules)
  const o = RULES.venues[a.type].opening;
  if (!o || (seg.id !== o.moment && !(o.also || []).includes(seg.id)) || (o.from && seg.energy < o.from) || (o.onlyIfAsked && !a.sounds.length) || (a.sounds.length && !a.sounds.some(s => o.asked.includes(s)))) return null;
  return playable(o.style, seg, b, .6) ? o.style : o.calmer && playable(o.calmer, seg, b, 0) ? o.calmer : null;
}
function underLimit(bpm, max) { const over = bpm && max ? Math.max(0, bpm[1] - max) : 0; return over ? [bpm[0] - over, bpm[1] - over] : bpm; }
/* After a fixed opening the music may not fall back to something clearly slower. */
function dropsBack(id, energy, from) {
  if (!from || RULES.styles[id].feel) return !!from;
  return mid(tempo(id, energy)) < from * .93;
}
function chooseStyles(seg, order, b, act, opening) {
  let first = null;
  if (act) first = act.map(id => id).filter(id => playable(id, seg, b, 1.6)).sort((x, y) => distance(RULES.styles[x].energy, seg.energy) - distance(RULES.styles[y].energy, seg.energy))[0] || null;
  first = first || opening;
  for (const p of order) if (!first) first = fromPath(p, seg, b);
  first = first || anyStyle(seg, b);
  let second = null;
  for (const p of [...order.slice(1), order[0]]) {
    if (second) break;
    const s = fromPath(p, seg, b, first); if (s) second = s;
  }
  return [first, second];
}
function addBridge(v, phases, b) {            // a venue type can have a short step between two sounds (see "bridge" in the rules)
  const r = v.bridge, i = r ? phases.findIndex(p => p.id === r.before) : -1, was = phases[i - 1], next = phases[i];
  if (i < 1 || !r.from.includes(was.styles[0]) || !r.to.includes(next.styles[0]) || was.end - was.start < 2 * r.minutes) return phases;
  const step = { ...was, id: "bridge", start: was.end - r.minutes, energy: round1(Math.min(next.energy, (was.energy + next.energy) / 2)), cap: next.cap, pull: (was.pull + next.pull) / 2 };
  const speed = (id, e) => mid(tempo(id, e));
  while (speed(r.style, step.energy) > speed(next.styles[0], next.energy) && playable(r.style, { ...step, energy: step.energy - .2 }, b, .6)) step.energy = round1(step.energy - .2);   // the step may not be faster than what follows
  if (!playable(r.style, step, b, .6)) return phases;
  step.styles = [r.style, [next.styles[0], was.styles[0]].find(id => mixes(r.style, id, step.energy))].filter(Boolean);
  return [...phases.slice(0, i - 1), { ...was, end: step.start }, step, ...phases.slice(i)];
}
/* The mix of one evening: not too much Afro house, and no kind of house for hours on end (see "balance" in the rules). */
function balanced(styles, s, before, a, b, order) {
  const r = RULES.balance, prev = before[before.length - 1];
  const afro = before.filter(p => p.styles.includes("afro")).length, most = a.sounds.includes("organicafro") ? r.afroParts.asked : r.afroParts.usual;
  let bans = b;
  if (styles.includes("afro") && afro >= most) { bans = { ...b, styles: new Set([...b.styles, "afro"]) }; styles = chooseStyles(s, order, bans, null, styles[0] === "afro" ? null : styles[0]).filter(Boolean); }
  const row = before.slice(-r.sameInARow);
  const led = id => before.filter(p => p.styles[0] === id).length;
  if (s.cool || s.limited || !prev || !r.house.includes(styles[0])) return styles;
  if (!(row.length === r.sameInARow && row.every(p => p.styles[0] === styles[0])) && led(styles[0]) < r.samePerEvening) return styles;
  const now = tempo(styles[0], Math.min(prev.energy, s.energy));
  const other = r.house.filter(id => id !== styles[0] && playable(id, s, bans, .3) && mid(tempo(id, s.energy)) >= mid(now) * .97 && mixes(styles[0], id, s.energy))
    .sort((x, y) => led(x) - led(y) || distance(RULES.styles[x].energy, s.energy) - distance(RULES.styles[y].energy, s.energy) || r.house.indexOf(x) - r.house.indexOf(y))[0];
  return other ? [other, styles[0]] : styles;
}
const remade = t => /remix|mix\)|\bdub\b|vibe zone/i.test(t.title) || RULES.promises.covers.includes(t.title);
const shoutable = t => t.known === 3 && t.energy >= RULES.promises.shout.from && RULES.promises.shout.styles.includes(t.style);
/* Three songs for one part. The main sound always has two of the three, so a part sounds like its name.
   pin: a Thai song that has its place in this part.  high: the strongest part of the evening. */
function chooseTracks(styles, energy, a, b, used, pin, high) {
  const want = { known: [3, 3, 2], mix: [3, 2, 1], discover: [1, 1, 2] }[a.familiar], out = [], from = RULES.balance.recentFrom, is = g => a.guests.includes(g);
  const main = styles[0], side = styles[1] || main, party = high && is("party"), anchor = a.familiar !== "discover" || party;
  const pace = RULES.styles[main].feel ? null : mid(tempo(main, energy)), offTempo = t => { const bpm = (RULES.thaiSongs.bpm[t.artist] || {})[t.title]; return pace && bpm && Math.abs(bpm - pace) / pace > .12; };
  // Promises for every part: one song people recognise (unless they want discoveries), and, where house plays, one current record.
  // Party guests get a song to shout along to in the strongest part, people who follow music a record they may not know, guests over 45 the originals.
  const miss = (t, i) => .9 * Math.abs(t.known - want[i]) + (i === 0 && anchor && t.known < 3 ? 1 : 0) - (i > 0 && t.year >= from && !out.some(o => o.year >= from) ? 1.2 : 0)
    - (party && !out.some(o => o.shout) && shoutable(t) ? 3 : 0) - (is("music") && i > 0 && t.known === 1 && !out.some(o => o.known === 1) ? 3 : 0) + (is("older") && remade(t) ? 2 : 0)
    + (is("thai") && offTempo(t) ? 1.5 : 0);
  const usable = ids => uniq(ids).flatMap(x => RULES.styles[x].tracks.map(t => ({ ...t, style: x }))).filter(t => !b.flags.has(t.flag) && !(b.sleepy && t.energy < 3) && Math.abs(t.energy - energy) <= 2.1 && !used.has(t.artist));
  const take = (list, i) => {
    const t = list.sort((x, y) => (Math.abs(x.energy - energy) + miss(x, i)) - (Math.abs(y.energy - energy) + miss(y, i)))[0]; if (!t) return;
    used.add(t.artist); out.push({ artist: t.artist, title: t.title, style: t.style, known: t.known, year: t.year, shout: shoutable(t) });
  };
  const room = uniq(usable([main]).map(t => t.artist)).length, free = !pin || pin.style === main;
  take(usable(room < 1 || (anchor && free && room > 1) ? [main, side] : [main]), 0);
  const sideHas = () => side !== main && out.some(t => t.style === side);
  if (pin) take([pin], 1); else take(usable([sideHas() ? main : side]), 1);
  take(usable([pin && !sideHas() ? side : main]), 2);
  if (out.length < 2) take(usable([main, side]), 2);      // a style can run out of artists on a long day
  return out.map(({ shout, ...t }) => t);
}
/* Thai guests: one Thai song on every evening, where its tempo and energy fit, while the DJ plays if there is one. It goes in as the second sound of that part. */
function placeThai(d, a, b, v, heard) {
  const r = RULES.thaiSongs, songs = ["citypop", "thaipop"].filter(id => !b.styles.has(id)).flatMap(id => RULES.styles[id].tracks.filter(t => (r.bpm[t.artist] || {})[t.title] && !b.flags.has(t.flag) && !(b.sleepy && t.energy < 3)).map(t => ({ ...t, style: id, bpm: r.bpm[t.artist][t.title] })));
  const want = { known: 3, mix: 3, discover: 1 }[a.familiar], live = d.act && RULES.acts[d.act.id].styles, found = [];
  for (const p of d.phases) {
    const main = p.styles[0], s = RULES.styles[main], played = d.act ? Math.max(0, Math.min(p.end, d.act.end) - Math.max(p.start, d.act.start)) / (p.end - p.start) : 1;
    if (live && played >= .5) continue;                  // a band plays its own songs
    const at = s.feel ? null : mid(underLimit(tempo(main, p.energy), v.maxBpm)), fixed = v.opening && v.opening.second && p.styles[0] === v.opening.style && p.styles[1] === v.opening.second;
    if (fixed || p.id === "bridge") continue;             // these pairs were decided
    for (const t of songs) {
      const off = at ? Math.abs(t.bpm - at) / at : t.bpm >= s.bpm[0] && t.bpm <= (p.energy < 5 ? Math.min(105, s.bpm[1]) : s.bpm[1]) ? 0 : 1, far = Math.abs(t.energy - p.energy);
      if (off > r.within || far > r.energy || (v.maxBpm && t.bpm > v.maxBpm) || (s.with && !s.with.includes(t.style)) || !playable(t.style, p, b, .6)) continue;
      found.push({ p, t, cost: far + 5 * off + (played < .5 ? 3 : 0) + (p.cool || p.limited ? 2 : p.end - p.start < 60 ? .5 : 0) - .8 * p.pull - (p.styles.includes(t.style) ? .5 : 0) + .3 * Math.abs(t.known - want) + .8 * (heard[t.artist] || 0) });
    }
  }
  const best = found.sort((x, y) => x.cost - y.cost)[0]; if (!best) return null;
  heard[best.t.artist] = (heard[best.t.artist] || 0) + 1;
  if (best.t.style !== best.p.styles[0]) best.p.styles = [best.p.styles[0], best.t.style];
  return best;
}
/* Which sentences about the guests are true for this plan (see "promises" in the rules). */
function keptPromises(a, days, main) {
  const r = RULES.promises, all = days.flatMap(d => d.phases), at = m => main.phases.find(p => p.end > m && p.start <= m);
  const isThai = t => !!(RULES.thaiSongs.bpm[t.artist] || {})[t.title], full = t => ({ ...RULES.styles[t.style].tracks.find(x => x.artist === t.artist && x.title === t.title), style: t.style });
  const withDj = days.filter(d => d.act && RULES.acts[d.act.id].needs.some(n => n === "dj" || n === "saxdj")), arrive = Math.max(parseTime(r.groove.at), main.open), come = at(arrive);
  const early = main.phases.filter(p => p.start < parseTime(r.talk.before));
  const kept = {
    thai: () => !a.never.includes("thaipop") && (withDj.length ? withDj : [main]).every(d => d.phases.some(p => p.tracks.some(isThai))),
    music: () => days.every(d => d.phases.flatMap(p => p.tracks).filter(t => t.known === 1).length >= 2),
    party: () => main.phases.find(p => p.energy === main.peak).tracks.some(t => shoutable(full(t))),
    couples: () => days.every(d => d.phases.every((p, i) => !i || Math.abs(p.energy - d.phases[i - 1].energy) <= r.gradual)),
    business: () => early.length > 0 && early.every(p => p.energy <= r.talk.energy),
    afterwork: () => arrive < 20 * 60 && !!come && come.energy >= r.groove.from && !r.groove.not.includes(come.styles[0]),
    older: () => !all.some(p => p.tracks.some(remade)),
  };
  // A calm place has no song to shout along to: party guests get another sentence there.
  return a.guests.flatMap(g => !kept[g] || kept[g]() ? [g] : g === "party" && main.phases[0].energy < main.peak ? ["partyCalm"] : []);
}

/* ---------- who plays ---------- */
function chooseAct(a, role, paths, b, segs, close, had) {
  const v = RULES.venues[a.type], cfg = v.acts[role], stop = segs.some(s => s.limited) ? a.limit : close;
  if (cfg[0][0] === "none") return null;
  const rel = (t, open) => t === "open" ? a.open : t === "close" ? stop : parseTime(t);
  let start = Math.max(a.open, rel(cfg[1])), end = Math.min(stop, rel(cfg[2]));
  if (end - start < 90) { start = Math.max(a.open, stop - 180); end = stop; }   // odd opening hours: use the last three hours
  if (end - start < 60) return null;
  const inside = segs.filter(s => Math.min(s.end, end) - Math.max(s.start, start) > 0);
  const avg = inside.reduce((n, s) => n + s.energy * (Math.min(s.end, end) - Math.max(s.start, start)), 0) / (end - start);
  const fits = id => {
    const act = RULES.acts[id];
    if (id === "none") return true;
    if (b.acts.has(id)) return false;
    if (act.paths && !act.paths.includes(paths[0])) return false;
    if (act.maxEnergy && avg > act.maxEnergy) return false;
    if (act.styles && !act.styles.some(s => !b.styles.has(s))) return false;
    if (act.space && (a.size === "small" || a.setup === "nothing")) return false;
    if ((id === "djsax" || id === "djperc") && a.size === "small") return false;
    return true;
  };
  const id = cfg[0].find(x => fits(x) && !had.has(x) && RULES.acts[x].kind === "live") || cfg[0].find(fits) || (role === "quiet" ? "none" : "dj");
  if (id === "none") return null;
  // Split long nights between DJs, at a point where the evening changes anyway.
  const n = RULES.acts[id].needs.includes("dj") ? Math.max(1, Math.ceil((end - start) / 60 / RULES.maxSetHours)) : 1, cuts = [start];
  for (let i = 1; i < n; i++) {
    const ideal = cuts[i - 1] + (end - cuts[i - 1]) / (n - i + 1), near = segs.map(s => s.start).filter(t => t > cuts[i - 1] + 60 && t < end - 60 && Math.abs(t - ideal) <= 60 && t - cuts[i - 1] <= RULES.maxSetHours * 60 + 30 && end - t <= (n - i) * RULES.maxSetHours * 60 + 30).sort((x, y) => Math.abs(x - ideal) - Math.abs(y - ideal));
    cuts.push(near.length ? near[0] : Math.round(ideal / 30) * 30);
  }
  cuts.push(end);
  return { id, start, end, sets: cuts.slice(0, -1).map((s, i) => ({ start: s, end: cuts[i + 1] })) };
}
function styleWeights(phases, start, end) {
  const w = {}; let sum = 0;
  for (const p of phases) {
    const m = Math.min(p.end, end) - Math.max(p.start, start); if (m <= 0) continue;
    p.styles.forEach((id, i) => { const x = m * (i ? .3 : .7); w[id] = (w[id] || 0) + x; sum += x; });
  }
  for (const k in w) w[k] /= sum || 1;
  return w;
}
function slotEnergy(phases, start, end) {
  let sum = 0, t = 0;
  for (const p of phases) { const m = Math.min(p.end, end) - Math.max(p.start, start); if (m > 0) { sum += m * p.energy; t += m; } }
  return t ? sum / t : 5;
}
function matchDj(artist, weights, b, energy) {
  const g = artist.genres.map((name, i) => ({ name, map: RULES.genres[name] || {}, rank: 1 - .07 * i }));
  let score = 0; const why = {};
  for (const s in weights) {
    let best = 0, label = null;
    for (const x of g) { const v = (x.map[s] || 0) * x.rank; if (v > best) { best = v; label = x.name; } }
    score += best * weights[s]; if (label) why[label] = (why[label] || 0) + best * weights[s];
  }
  if (g[0] && Object.keys(g[0].map).length && Object.keys(g[0].map).every(s => b.styles.has(s))) score -= .25;
  const calm = RULES.calmSlot;
  if (energy < calm.below) {
    if (artist.genres.some(x => calm.likes.includes(x))) score += calm.bonus;
    if (calm.notFirst.includes(artist.genres[0]) || artist.genres.some(x => calm.notAtAll.includes(x))) score -= calm.penalty;
  }
  return { score, why: Object.keys(why).sort((x, y) => why[y] - why[x]).filter((x, i, l) => why[x] >= .25 * why[l[0]]).slice(0, 3) };
}
/* A genre the manager has ruled out is not shown under an artist's name: all styles it mainly stands for are on the never-list. */
function ruledOutGenre(name, never) {
  const map = RULES.genres[name] || {}, top = Math.max(0, ...Object.values(map)), out = new Set(never.flatMap(n => RULES.never[n].styles || []));
  return top > 0 && Object.keys(map).filter(s => map[s] === top).every(s => out.has(s));
}
function chooseArtists(days, main, b, artistList, never) {
  const picked = [], taken = new Set(), requests = [];
  const pick = (need, weights, slot, n, energy) => {
    // The same musician can take a second evening at the same hours.
    const again = need !== "dj" && picked.find(p => p.need === need);
    if (again) { if (again.slot.start === slot.start && again.slot.end === slot.end) again.slot = { ...again.slot, days: DAYS.filter(d => again.slot.days.includes(d) || slot.days.includes(d)) }; return; }
    let list = artistList.filter(x => !x.hold && !taken.has(x.id) && x.acts.includes(need));
    if (need === "dj") list = list.filter(x => x.acts[0] === "dj").map(x => ({ x, ...matchDj(x, weights, b, energy) })).filter(m => m.score >= .33).sort((p, q) => q.score - p.score);
    else list = list.map(x => ({ x, score: 1, why: x.genres.filter(g => !ruledOutGenre(g, never)).slice(0, 3) }));
    for (const m of list.slice(0, n)) { taken.add(m.x.id); picked.push({ id: m.x.id, name: m.x.name, photo: m.x.photo, need, why: m.why.filter(g => !ruledOutGenre(g, never)), slot }); }
  };
  const order = [main, ...days.filter(d => d !== main && d.role === "busy"), ...days.filter(d => d.role === "mid"), ...days.filter(d => d.role === "quiet")];
  const seen = new Set();
  for (const d of order) {
    if (!d.act) continue;
    const same = d.act.id + "|" + d.role + "|" + d.paths[0]; if (seen.has(same)) continue; seen.add(same);
    const others = days.filter(x => x.act && x.act.id + "|" + x.role + "|" + x.paths[0] === same).map(x => x.id);
    const needs = RULES.acts[d.act.id].needs;
    if (!needs.length) { requests.push({ act: d.act.id, days: others }); continue; }
    if (picked.length >= 6) break;
    d.act.sets.forEach((set, i) => {
      const w = styleWeights(d.phases, set.start, set.end), slot = { days: others, start: set.start, end: set.end, act: d.act.id, part: d.act.sets.length > 1 ? (i === 0 ? "early" : i === d.act.sets.length - 1 ? "late" : "middle") : "whole" };
      needs.forEach(need => pick(need, w, slot, need !== "dj" ? 1 : d === main && d.act.sets.length < 3 ? 2 : 1, slotEnergy(d.phases, set.start, set.end)));
    });
  }
  return { artists: picked.slice(0, 6), requests };
}

/* ---------- what we changed, and why ---------- */
function disagreements(a, b, paths, main, raw) {
  const out = [], v = RULES.venues[a.type], top = Math.max(...main.phases.map(p => p.energy)), lateWish = RULES.moods[a.late], earlyWish = RULES.moods[a.early];
  const clash = a.sounds.filter(s => b.paths.has(s) || RULES.paths[s].every(([id]) => b.styles.has(id) || RULES.styles[id].energy[0] > v.cap));
  if (clash.length) out.push({ id: "soundRuledOut", sound: clash[0], used: paths[0] });
  const closedBusy = a.busyAsked.filter(d => !a.days.includes(d));
  if (closedBusy.length) out.push({ id: "busyClosed", days: closedBusy });
  const families = a.guests.includes("families"), wish = Math.max(lateWish, earlyWish);
  if (wish - top >= 1.4) {
    if (a.limit !== null && Math.max(...main.phases.filter(p => !p.limited).map(p => p.energy)) < wish - 1.3 && main.phases.filter(p => !p.limited).every(p => p.pull < .6)) out.push({ id: "limitEarly", time: a.limit });
    else if (RULES.dancing[a.dancing] < Math.min(wish, v.cap)) out.push({ id: "noFloor" });
    else if (families && a.close <= parseTime(RULES.familyEnergy.before) + 60) out.push({ id: "families" });
    else if (v.daytime || a.close <= 19 * 60) out.push({ id: "daytime" });
    else out.push({ id: "tooHot", type: a.type });
  } else if (families && lateWish >= 8) out.push({ id: "familiesUntil" });
  if (a.limit !== null && !out.some(o => o.id === "limitEarly")) out.push({ id: "limit", time: a.limit });
  if (b.sleepy && (a.early === "calm" || a.late === "calm")) out.push({ id: "calmNotSleepy" });
  if (a.familiar === "known" && a.never.includes("oldies") && a.never.includes("chart")) out.push({ id: "knownButNoHits" });
  if (earlyWish - lateWish >= 2 && !v.daytime) out.push({ id: "goesDown" });
  if (a.never.length >= 7) out.push({ id: "manyNevers", used: paths[0] });
  if (a.close - a.open < 180) out.push({ id: "shortDay" });
  if (a.busyAssumed && a.days.length > 1) out.push({ id: "busyAssumed", days: a.busy });
  return out.slice(0, 3);
}
function tips(a, main) {
  const v = RULES.venues[a.type], out = [];
  if (v.outdoor && a.limit === null && (a.lateClose || a.close) > 23 * 60) out.push("outdoorLate");
  if (a.setup === "nothing" && main.act) out.push("noBooth");
  if (a.guests.includes("families") && a.close > 21 * 60) out.push("familyHour");
  if (main.act && main.act.sets.length > 1) out.push("handover");
  if (a.familiar === "known") out.push("knownSongs"); else if (a.familiar === "discover") out.push("discoveries"); else out.push("inStyle");
  if (a.size === "small") out.push("smallRoom");
  if (a.size === "large") out.push("largeRoom");
  return out;
}

/* ---------- the concept ---------- */
/* The website passes its current artists; without a second value the copy in data/artists.js is used. */
function buildConcept(raw, artistList = ARTISTS) {
  const { a, errors } = normalise(raw || {});
  if (errors.length) return { errors, answers: a };
  const v = RULES.venues[a.type], b = bans(a), paths = rankPaths(a, b);
  const quietDays = a.days.filter(d => !a.busy.includes(d)), mids = v.midDays.filter(d => quietDays.includes(d)).slice(0, 2), n = { busy: 0, mid: 0, quiet: 0 };
  const hadLive = new Set();
  const lastBusy = a.busy[a.busy.length - 1];
  const days = a.days.map(id => {
    const role = a.busy.includes(id) ? "busy" : mids.includes(id) ? "mid" : "quiet", alt = paths.slice(1);
    // The busiest night gets our second choice as its colour; earlier busy nights get the third.
    const i = role === "busy" ? a.busy.length - 1 - n.busy++ : n[role]++, other = alt.length ? alt[i % alt.length] : paths[0];
    const order = uniq(role === "mid" ? [other, paths[0], ...paths] : [paths[0], other, ...paths]);
    const close = role === "busy" && a.lateClose ? a.lateClose : a.close;
    const segs = setEnergy(a, moments(a, close), RULES.dayShift[role] + (id === lastBusy && a.busy.length > 1 ? RULES.busiestLift : 0), b);
    const act = chooseAct(a, role, order, b, segs, close, role === "mid" ? hadLive : new Set());
    if (act && role === "mid") hadLive.add(act.id);
    segs.forEach((s, i) => {
      if (!act) s.energy = Math.min(s.energy, RULES.noActCap);
      else if (s.start >= act.end) s.energy = Math.min(s.energy, RULES.afterActCap);
      if (s.cool) s.energy = round1(Math.max(Math.min(3, s.cap, segs[i - 1].energy), Math.min(s.energy, segs[i - 1].energy - 1)));   // never livelier than the part before
    });
    return { id, role, paths: order, open: a.open, close, phases: segs, act };
  });
  const main = days.find(d => d.id === lastBusy), used = new Set(), heard = {};
  for (const d of [main, ...days.filter(x => x !== main)]) {
    const actStyles = d.act && RULES.acts[d.act.id].styles, seen = d === main ? used : new Set();
    let opened = null, prev = null; const before = [];
    const styled = d.phases.map((s, i) => {
      const live = actStyles && Math.min(s.end, d.act.end) - Math.max(s.start, d.act.start) >= (s.end - s.start) / 2;
      let opener = live ? null : openingStyle(a, s, b);
      if (opener && v.opening.hold) opened = { id: opener, bpm: mid(tempo(opener, s.energy)) };
      else if (!opener && opened && !live && playable(opened.id, s, b, .6) && dropsBack(chooseStyles(s, d.paths, b)[0], s.energy, opened.bpm)) opener = opened.id;
      let styles = chooseStyles(s, d.paths, b, live ? actStyles : null, opener).filter(Boolean);
      // A night that ends high may not fall back to something clearly slower in its last part.
      if (a.ending === "high" && !live && !s.limited && prev && i === d.phases.length - 1 && styles[0] !== prev.styles[0] && !RULES.styles[prev.styles[0]].feel && playable(prev.styles[0], s, b, .6) && dropsBack(styles[0], s.energy, mid(tempo(prev.styles[0], prev.energy)))) styles = chooseStyles(s, d.paths, b, null, prev.styles[0]).filter(Boolean);
      const beside = opener && opener === v.opening.style && v.opening.second;
      if (beside && playable(beside, s, b, .6)) styles = [opener, beside];
      if (beside && v.opening.sound) d.shown = uniq([v.opening.sound, ...d.paths]);   // the week table names the sound the DJs really play
      if (!live) styles = balanced(styles, s, before, a, b, d.paths);
      // The closing half hour may not be faster than the part before it.
      if (s.cool && !live && prev) {
        const was = prev.styles[0], faster = id => !RULES.styles[id].feel && !RULES.styles[was].feel && mid(tempo(id, s.energy)) > mid(tempo(was, prev.energy));
        if (faster(styles[0])) { const calm = [was, ...d.paths.map(p => fromPath(p, s, b)), ...Object.keys(RULES.styles)].find(id => id && !b.colour.has(id) && playable(id, s, b, id === was ? .6 : 0) && !faster(id)); if (calm) styles = chooseStyles(s, d.paths, b, null, calm).filter(Boolean); }
      }
      before.push(prev = { ...s, styles });
      return prev;
    });
    d.phases = addBridge(v, styled, b);
    d.peak = Math.max(...d.phases.map(p => p.energy));
    const strongest = d.phases.find(p => p.energy === d.peak), thai = a.guests.includes("thai") && !a.never.includes("thaipop") ? placeThai(d, a, b, v, heard) : null;
    if (thai) seen.add(thai.t.artist);                     // no other part of the evening may take this act
    d.phases = d.phases.map(s => {
      const styles = s.styles;
      return { id: s.id, start: s.start, end: s.end, energy: s.energy, cap: s.cap, pull: s.pull, limited: !!s.limited, cool: !!s.cool, styles, bpm: underLimit(tempo(styles[0], s.energy), v.maxBpm), tracks: chooseTracks(styles, s.energy, a, b, seen, thai && thai.p === s ? thai.t : null, s === strongest) };
    });
    d.peakStyle = d.phases.find(p => p.energy === d.peak).styles[0];
  }
  const { artists, requests } = chooseArtists(days, main, b, artistList, a.never);
  return { errors: [], version: RULES.version, answers: a, paths, days, main: main.id, closed: DAYS.filter(d => !a.days.includes(d)), artists, requests, guestLines: keptPromises(a, days, main), changes: disagreements(a, b, paths, main, raw), tips: tips(a, main) };
}

const API = { buildConcept, parseTime, clock, DAYS, bans, normalise };
if (node) module.exports = API; else root.ENGINE = API;
})(typeof window !== "undefined" ? window : globalThis);
