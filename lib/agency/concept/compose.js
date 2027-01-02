/* Puts a concept into words, using only data/texts.*.js. Shared by the page and the tests. */
(function (root) {
const node = typeof module !== "undefined" && module.exports;
const ENGINE = node ? require("./engine.js") : root.ENGINE;
const RULES = node ? require("./data/rules.js") : root.RULES;
const { clock, DAYS } = ENGINE;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] === undefined ? "" : o[k]));

function compose(c, T) {
  const X = T.concept, a = c.answers, V = T.venues[a.type], main = c.days.find(d => d.id === c.main), event = c.days.length === 1;
  const and = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + (T.and || " and ") + l[l.length - 1];
  const dayList = (ids, long) => {
    if (ids.length === 7) return X.everyDay;
    const names = long ? T.days : T.dayShort, runs = [];
    for (const d of DAYS.filter(x => ids.includes(x))) { const r = runs[runs.length - 1]; if (r && DAYS.indexOf(d) === DAYS.indexOf(r[r.length - 1]) + 1) r.push(d); else runs.push([d]); }
    return and(runs.flatMap(r => r.length > 2 ? [names[r[0]] + (T.to || " to ") + names[r[r.length - 1]]] : r.map(x => names[x])));
  };
  // "Jazz and soul" may not appear for a manager who never wants jazz.
  const path = id => { const other = (T.pathsWithout || {})[id] || {}, ruledOut = a.never.find(n => other[n]); return ruledOut ? other[ruledOut] : T.paths[id]; };
  const span = (s, e) => clock(s) + "–" + clock(e);
  const when = p => { const m = T.moments[p.id]; return m.when || fill(T.after, { time: p.start === 1440 ? T.midnight : clock(p.start) }); };
  const level = e => T.levels.find(l => e <= l[0])[1];
  const actName = act => { const A = T.acts[act.id]; const n = act.sets.length; return n === 1 || act.id !== "dj" ? A.name : n === 2 ? A.two : n === 3 ? A.three : fill(A.many, { n }); };

  const first = main.phases[0], peak = main.phases.find(p => p.energy === main.peak);
  const lateStyle = peak.styles[0] !== first.styles[0] ? peak.styles[0] : peak.styles[1] || peak.styles[0];
  // The second line names the hour when that sound comes in, which can be earlier than the busiest hour.
  const leads = lateStyle === peak.styles[0], joins = main.phases.find(p => leads ? p.styles[0] === lateStyle : p.styles.includes(lateStyle)), arrives = joins === first ? peak : joins;
  const moment = when(arrives) === when(first) ? fill(T.after, { time: clock(arrives.start) }) : when(arrives);
  const headline = [T.styles[first.styles[0]].name + " " + when(first), peak === first ? null : T.styles[lateStyle].name + " " + moment];
  const lead = [V.idea, path(c.paths[0]).why, T.guestLine[c.guestLines[0]]].filter(Boolean).join(" ");

  const phases = d => d.phases.map((p, i) => {
    const prev = d.phases[i - 1], same = prev && prev.styles[0] === p.styles[0], before = d.phases.slice(0, i).find(x => x.styles[0] === p.styles[0]);
    return { id: p.id, start: p.start, end: p.end, time: span(p.start, p.end), name: T.moments[p.id].name, job: (V.jobs && V.jobs[p.id]) || T.moments[p.id].job, energy: p.energy,
      styles: p.styles.map(s => T.styles[s].name), sound: same ? (p.energy >= prev.energy ? X.same : X.sameDown) : before ? fill(X.again, { time: clock(before.start) }) : T.styles[p.styles[0]].sound,
      tempo: p.bpm ? fill(X.bpm, { lo: p.bpm[0], hi: p.bpm[1] }) : X.feel, level: level(p.energy), tracks: p.tracks.map(t => ({ ...t, artist: RULES.credits[t.artist + " | " + t.title] || t.artist })) };
  });
  // Quiet days with the same plan share one line.
  const shown = d => d.shown || d.paths;
  const plan = d => d.role === "quiet" ? [shown(d)[0], d.act && d.act.id, d.act && d.act.start, d.act && d.act.end].join() : d.id;
  const groups = c.days.filter((d, i) => c.days.findIndex(x => plan(x) === plan(d)) === i);
  const week = groups.map(d => {
    const live = d.act && T.acts[d.act.id].sound, quietNone = !d.act;
    return { id: d.id, ids: c.days.filter(x => plan(x) === plan(d)).map(x => x.id), day: d.role === "quiet" ? dayList(c.days.filter(x => plan(x) === plan(d)).map(x => x.id), c.days.filter(x => plan(x) === plan(d)).length === 1) : T.days[d.id], role: event ? T.roles.one : T.roles[d.role], roleId: d.role, sound: live || path(shown(d)[0]).name, colour: live ? "" : shown(d)[1] ? path(shown(d)[1]).name : "",
      act: d.act ? actName(d.act) : T.acts.none.name, time: d.act ? d.act.sets.map(s => span(s.start, s.end)).join(", ") : "", window: d.act ? span(d.act.start, d.act.end) : "", note: quietNone ? X.noAct : T.acts[d.act.id].note || "", peak: d.peak };
  });
  const artists = c.artists.map(x => ({ id: x.id, name: x.name, photo: x.photo, role: T.needs[x.need], need: x.need, why: x.why.join(" / "), slot: fill(X.slot[x.slot.part], { days: dayList(x.slot.days), start: clock(x.slot.start), end: clock(x.slot.end) }) }));
  const requests = c.requests.map(r => fill(X.request, { act: T.acts[r.act].name.toLowerCase(), days: dayList(r.days, true) }));
  const changes = c.changes.map(x => fill(T.changes[x.id], { sound: x.sound && T.paths[x.sound].event, used: x.used && path(x.used).event, days: x.days && dayList(x.days, true), time: x.time !== undefined ? clock(x.time) : "" }));
  const high = a.ending === "high", ownTips = high && V.endHigh ? [V.tips[0], V.endHigh] : V.tips;
  const tips = [...ownTips, ...c.tips.map(t => T.tips[t])].slice(0, Math.max(2, 4 - changes.length));
  const never = [...a.never.map(n => T.never[n]), a.neverText, X.neverAlways].filter(Boolean);
  const busy = c.days.filter(d => d.role === "busy").map(d => d.id), mids = c.days.filter(d => d.role === "mid" && d.act).map(d => d.id);
  const start = event ? "" : mids.length ? fill(X.startText, { first: dayList(busy, true), next: dayList(mids, true) }) : fill(X.startOnly, { first: dayList(busy, true) });
  const hours = `${dayList(a.days, true)}, ${clock(a.open)}–${clock(a.close)}` + (a.lateClose ? ", " + fill(X.big, { time: clock(a.lateClose) }) : "");
  const planRows = T.plans[a.type] && (high && T.planEndHigh[a.type] ? [...T.plans[a.type].slice(0, -1), T.planEndHigh[a.type]] : T.plans[a.type]);
  const mail = { subject: fill(X.mailSubject, { name: a.name || V.name }), body: fill(X.mailBody, { name: a.name || "-", type: V.name, hours, sound: path(c.paths[0]).name, week: week.map(d => `${d.day}: ${d.sound}, ${d.act}${d.time ? " " + d.time : ""}`).join("\n") }) };
  return { name: a.name || X.your, type: V.name, hours, headline, lead, event, mainDay: T.days[c.main], phases, week, artists, requests, changes, tips, never, neverOurs: V.never, start, mail, plan: event && (a.type !== "brunch" || (main.act && RULES.acts[main.act.id].kind === "live" && main.act.id.startsWith("dj"))) && planRows || null, buildTitle: a.type === "ballroom" && event ? X.mainOne : null, act: main.act ? `${actName(main.act)}, ${span(main.act.start, main.act.end)}` : "", fill };
}
if (node) module.exports = { compose, fill }; else root.COMPOSE = { compose, fill };
})(typeof window !== "undefined" ? window : globalThis);
