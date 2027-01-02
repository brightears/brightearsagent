"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  answersFromHash, blankAnswers, clock, CONCEPT_TEXTS as T, describeConcept, encodeAnswers, fill, makeConcept,
  type Concept, type ConceptAnswers, type ConceptArtist, type ConceptDay, type ConceptWords,
} from "@/lib/agency/concept";
import { ConceptEnquiry } from "./concept-enquiry";
import s from "./music-concept.module.css";

const P = T.page, Q = T.questions, X = T.concept;
const STEPS = ["place", "people", "hours", "music"] as const;
const STEP_OF_ERROR: Record<string, number> = { type: 0, days: 2, times: 2, sameTime: 2, tooShort: 2 };
const HALF_HOURS = Array.from({ length: 48 }, (_, i) => clock(300 + i * 30));
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/* The address after # decides what is shown: nothing for the questions, the answers for a concept. */
function watchHash(changed: () => void) {
  window.addEventListener("hashchange", changed); window.addEventListener("popstate", changed);
  return () => { window.removeEventListener("hashchange", changed); window.removeEventListener("popstate", changed); };
}
function leaveConcept() {
  window.history.pushState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new Event("hashchange"));
}

/* Unfinished questions, for when the language button draws the page anew. Written in the browser only, never on the server, where all visitors would share it. */
let unfinished: { answers: ConceptAnswers; step: number } | null = null;

export function MusicConcept({ artists }: { artists: ConceptArtist[] }) {
  const hash = useSyncExternalStore(watchHash, () => window.location.hash, () => "");
  const [answers, setAnswers] = useState(() => unfinished?.answers ?? blankAnswers()), [step, setStep] = useState(() => unfinished?.step ?? 0);
  useEffect(() => { unfinished = { answers, step }; }, [answers, step]);
  const result = useMemo(() => {
    const given = answersFromHash(hash);
    if (!given) return null;
    const concept = makeConcept(given, artists);
    return concept.errors.length ? null : { given, concept, words: describeConcept(concept, T) };
  }, [hash, artists]);
  useEffect(() => { if (result) window.scrollTo(0, 0); }, [result]);
  const ask = (next: ConceptAnswers) => { setAnswers(next); setStep(0); leaveConcept(); window.scrollTo(0, 0); };

  return <div className={s.tool} lang="en">
    {result
      ? <Result key={hash} answers={result.given} concept={result.concept} words={result.words} onEdit={() => ask(result.given)} onRestart={() => ask(blankAnswers())}/>
      : <Questions answers={answers} setAnswers={setAnswers} step={step} setStep={setStep} artists={artists}/>}
  </div>;
}

/* ---------- questions ---------- */
type FormProps = { answers: ConceptAnswers; setAnswers: (next: ConceptAnswers) => void; step: number; setStep: (step: number) => void; artists: ConceptArtist[] };
type Option = [value: string, label: string, hint?: string];
type ListKey = "guests" | "days" | "busy" | "sounds" | "never";

function Questions({ answers, setAnswers, step, setStep, artists }: FormProps) {
  const [error, setError] = useState(""), heading = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  useEffect(() => { if (moved.current) heading.current?.focus(); }, [step]);
  const go = (next: number) => { moved.current = true; setError(""); setStep(next); };
  const set = (key: keyof ConceptAnswers, value: string | string[]) => { setAnswers({ ...answers, [key]: value }); setError(""); };

  const group = (key: keyof ConceptAnswers, options: Option[], grid: string, more: { max?: number; optional?: boolean; warn?: boolean } = {}) => {
    const current = answers[key], multi = Array.isArray(current);
    const toggle = (value: string) => {
      if (!multi) return set(key, value);
      if (current.includes(value)) return set(key as ListKey, current.filter(x => x !== value));
      if (!more.max || current.length < more.max) set(key as ListKey, [...current, value]);
    };
    return <fieldset className={more.warn ? s.never : undefined}>
      <legend>{Q[key].q}{more.optional && <i> {P.optional}</i>}</legend>{Q[key].hint && <p className={s.hint}>{Q[key].hint}</p>}
      <div className={`${s.options} ${grid}`}>{options.map(([value, label, hint]) => <label key={value} className={s.option}>
        <input type={multi ? "checkbox" : "radio"} name={key} value={value} checked={multi ? current.includes(value) : current === value} onChange={() => toggle(value)}/>
        <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
      </label>)}</div>
    </fieldset>;
  };
  const time = (key: "open" | "close" | "lateClose" | "limit", optional = false) => <div className={s.field}>
    <label htmlFor={`concept-${key}`}>{Q[key].q}{optional && <i> {P.optional}</i>}</label>
    <select id={`concept-${key}`} value={answers[key]} onChange={e => set(key, e.target.value)}>{optional && <option value="">–</option>}{HALF_HOURS.map(t => <option key={t}>{t}</option>)}</select>
    {Q[key].hint && <p className={s.hint}>{Q[key].hint}</p>}
  </div>;
  const text = (key: "name" | "neverText", max: number) => <div className={s.field}>
    <label htmlFor={`concept-${key}`}>{Q[key].q} <i>{P.optional}</i></label>
    <input id={`concept-${key}`} maxLength={max} autoComplete="off" placeholder={Q[key].ph} value={answers[key]} onChange={e => set(key, e.target.value)}/>
  </div>;
  const plain = (labels: Record<string, string> | undefined) => Object.entries(labels ?? {}) as Option[];
  const withHint = (labels: Record<string, [string, string]>) => Object.entries(labels).map(([key, [label, hint]]): Option => [key, label, hint]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = makeConcept(answers, artists).errors.filter(id => STEP_OF_ERROR[id] <= step)[0];
    if (found) { if (STEP_OF_ERROR[found] !== step) go(STEP_OF_ERROR[found]); return setError(T.errors[found]); }
    if (step < STEPS.length - 1) go(step + 1); else window.location.hash = "c=" + encodeAnswers(answers);
  }

  return <div className={s.screen}>
    {step === 0 && <section className={s.hero}><p className={s.eyebrow}>{P.eyebrow}</p><h1>{P.h1a} <em>{P.h1b}</em></h1><p className={s.intro}>{P.intro}</p><p className={s.small}>{P.time}</p></section>}
    <form className={s.form} noValidate onSubmit={submit}>
      <div className={s.bar} role="img" aria-label={fill(P.step, { n: step + 1, total: STEPS.length })}>{STEPS.map((id, i) => <i key={id} className={i <= step ? s.on : undefined}/>)}</div>
      <h2 ref={heading} tabIndex={-1}><span>{String(step + 1).padStart(2, "0")}</span> {T.steps[STEPS[step]]}</h2>
      {step === 0 && <>{group("type", Object.entries(T.venues).map(([key, venue]) => [key, venue.name]), s.three)}{text("name", 60)}{group("size", plain(Q.size.o), s.three)}{group("setup", plain(Q.setup.o), s.three)}</>}
      {step === 1 && <>{group("guests", plain(T.guests), s.three, { max: 3 })}{group("dancing", plain(Q.dancing.o), s.three)}</>}
      {step === 2 && <>{group("days", plain(T.dayShort), s.days)}{group("busy", plain(T.dayShort), s.days, { optional: true })}<div className={s.times}>{time("open")}{time("close")}{time("lateClose", true)}{time("limit", true)}</div></>}
      {step === 3 && <>{group("early", withHint(T.moods).slice(0, 4), s.four)}{group("late", withHint(T.moods), s.five)}{group("ending", withHint(T.endings), s.three)}
        {group("sounds", Object.entries(T.paths).map(([key, path]) => [key, path.name, path.hint]), s.three, { max: 2, optional: true })}{group("familiar", plain(Q.familiar.o), s.three)}
        {group("never", plain(T.never), s.four, { optional: true, warn: true })}{text("neverText", 120)}</>}
      <p className={s.error} role="alert">{error}</p>
      <div className={s.nav}>{step > 0 && <button type="button" className={s.ghost} onClick={() => go(step - 1)}>{P.back}</button>}<button className={s.go}>{step === STEPS.length - 1 ? P.build : P.next}<span aria-hidden>↗︎</span></button></div>
    </form>
    {step === 0 && <section className={s.examples}><h2>{P.examples}</h2><div>{Object.entries(T.samples).map(([key, label]) => <a key={key} href={`#sample=${key}`}>{label}</a>)}</div></section>}
  </div>;
}

/* ---------- the concept ---------- */
type ResultProps = { answers: ConceptAnswers; concept: Concept; words: ConceptWords };

function Result({ answers, concept, words, onEdit, onRestart }: ResultProps & { onEdit: () => void; onRestart: () => void }) {
  const [day, setDay] = useState(concept.main), page = useRef<HTMLDivElement>(null);
  /* The printed page is laid out out of sight from the start. Take the largest size that fits one A4 page. */
  useLayoutEffect(() => {
    let open = true;
    const fit = () => {
      const box = page.current; if (!box || !open) return;
      const room = 1040; // CSS pixels, a little less than the printable height
      let size = 1.18;
      do { size -= .02; box.style.setProperty("--fit", size.toFixed(2)); } while (size > .7 && box.offsetHeight > room);
    };
    fit(); document.fonts.ready.then(fit);   // measure again with the real letters
    return () => { open = false; };
  }, []);
  return <>
    <div className={s.screen}>
      <div className={s.tools}><button className={s.ghost} onClick={onEdit}>{P.edit}</button><button className={s.ghost} onClick={onRestart}>{P.restart}</button><button className={s.go} onClick={() => window.print()}>{P.pdf}<span aria-hidden>↓</span></button></div>
      <Sheet answers={answers} concept={concept} words={words} day={day} onDay={setDay}/>
    </div>
    <div className={s.offstage} aria-hidden inert><div className={s.paper} ref={page}><Sheet answers={answers} concept={concept} words={words} day={concept.main}/></div></div>
  </>;
}

const Section = ({ title, className, children }: { title: string; className?: string; children: ReactNode }) => <section className={className}><h2>{title}</h2>{children}</section>;
const Bullets = ({ lines }: { lines: string[] }) => <ul>{lines.map(line => <li key={line}>{line}</li>)}</ul>;
const Slashed = ({ parts }: { parts: string[] }) => <>{parts.map((part, i) => <span key={part}>{i > 0 && <i> / </i>}{part}</span>)}</>;
const Energy = ({ value }: { value: number }) => <span className={s.energy} role="img" aria-label={fill(X.energyOf, { e: Math.round(value) })}>{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < Math.round(value) ? s.on : undefined}/>)}</span>;

/** Without onDay this is the printed page. */
function Sheet({ answers, concept, words: w, day, onDay }: ResultProps & { day: string; onDay?: (day: string) => void }) {
  const shown = concept.days.find(d => d.id === day)!, row = w.week.find(x => x.ids.includes(day))!, print = !onDay;
  return <article style={print ? { zoom: "var(--fit,1)" } as CSSProperties : undefined}>
    <div className={s.cover}><p className={s.eyebrow}>{X.title}<span>{w.name}</span></p>{print && <Image className={s.printLogo} src="/brand/logo-light.png" alt="" width={120} height={120} loading="eager"/>}
      <h1>{w.headline[0]}.{w.headline[1] && <> <em>{w.headline[1]}.</em></>}</h1><p className={s.meta}>{w.type}. {upper(w.hours)}</p><p className={s.lead}>{w.lead}</p></div>
    {onDay && concept.days.length > 1 && <div className={s.tabs} role="group" aria-label={X.week}>{concept.days.map(d => <button key={d.id} aria-pressed={d.id === day} aria-label={T.days[d.id]} onClick={() => onDay(d.id)}>{T.dayShort[d.id]}</button>)}</div>}
    <section>
      <div className={s.dayHead}><h2>{w.buildTitle || fill(X.main, { day: T.days[day] })}</h2>{!print && <p>{row.act}{row.time && `, ${row.time}`}</p>}</div>
      {print ? <Curve day={shown} width={1000} height={108}/> : <><Curve className={s.wide} day={shown} width={1000} height={128}/><Curve className={s.narrow} day={shown} width={440} height={150}/></>}
      <div className={s.phases}>{w.phases(shown).map(p => <article key={p.time}>
        <div className={s.when}><time>{p.time}</time><h3>{p.name}</h3><p>{p.job}</p></div>
        <div><h4><Slashed parts={p.styles}/></h4><p>{p.sound}</p><p className={s.levels}><Energy value={p.energy}/><span>{p.tempo}</span><span>{p.level}</span></p></div>
        <ul className={s.songs} aria-label={X.colListen}>{p.tracks.map(track => <li key={track.artist + track.title}><b>{track.artist}</b> {track.title}</li>)}</ul>
      </article>)}</div>
    </section>
    <div className={s.columns}>
      <section className={s.week}><h2>{w.plan ? (concept.answers.type === "ballroom" ? X.night : X.daily) : X.week}</h2>
        {w.plan ? <><p className={s.whoPlays}><b>{w.act}</b></p><dl>{w.plan.map(([when, what]) => <div key={when}><dt>{when}</dt><dd>{what}</dd></div>)}</dl></>
          : <table><tbody>{w.week.map(d => <tr key={d.id} className={d.roleId === "busy" ? s.busy : undefined}><th scope="row">{d.day}<small>{d.role}</small></th><td><b>{d.sound}</b>{d.colour && <small>{X.with} {d.colour}</small>}</td><td>{d.window ? <><b>{d.act}</b><small>{d.window}</small></> : <small>{d.act}</small>}</td><td><Energy value={d.peak}/></td></tr>)}</tbody></table>}
        {w.start && <p className={s.start}><b>{X.start}.</b> {w.start}</p>}
      </section>
      <div className={s.side}>
        {w.changes.length > 0 && <Section title={X.changes} className={s.changes}><Bullets lines={w.changes}/></Section>}
        <Section title={X.tips}><Bullets lines={w.tips}/></Section>
        <Section title={X.never} className={s.nevers}><p><Slashed parts={w.never}/></p><p>{X.neverOurs}: {lower(w.neverOurs)}.</p></Section>
      </div>
    </div>
    {(w.artists.length > 0 || w.requests.length > 0) && <Section title={X.who} className={s.who}>
      {w.artists.length > 0 && <div className={s.artists}>{w.artists.map(a => <a key={a.id} href={`/artists/${encodeURIComponent(a.id)}`} target="_blank" rel="noopener">
        {a.photo ? <Image src={a.photo} alt="" width={72} height={72} loading="eager" unoptimized={!a.photo.startsWith("/agency/")}/> : <span className={s.initials} aria-hidden>{a.name.split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase()}</span>}
        <span><b>{a.name}</b>{a.need !== "dj" && <em>{a.role}</em>}<small>{a.why}</small><small>{a.slot}</small></span></a>)}</div>}
      <p className={s.note}>{w.requests.join(" ")}{w.artists.length > 0 && ` ${X.whoNote}`}</p></Section>}
    <div className={s.contact}><div><h2>{X.ctaTitle}</h2><p>{X.cta}</p></div>{print ? <p><b>{X.ctaMail}<br/>{X.ctaWeb}</b></p>
      : <ConceptEnquiry answers={answers} concept={concept} words={w}/>}</div>
    <p className={s.fine}>{X.footer}</p>
  </article>;
}

function Curve({ day: d, width: W, height: H, className }: { day: ConceptDay; width: number; height: number; className?: string }) {
  const x = (t: number) => 18 + (t - d.open) / (d.close - d.open) * (W - 36), y = (e: number) => H - 30 - (e - 1) / 9 * (H - 48);
  const dots = d.phases.map(p => [x((p.start + p.end) / 2), y(p.energy)]), last = d.phases[d.phases.length - 1];
  const points = [[x(d.open), y(Math.max(1, d.phases[0].energy - .4))], ...dots, [x(d.close), y(Math.max(1, last.energy - .5))]];
  const line = points.slice(1).reduce((path, b, i) => { const a = points[i], m = (a[0] + b[0]) / 2; return `${path}C${m},${a[1]} ${m},${b[1]} ${b}`; }, `M${points[0]}`);
  const gap = W < 620 || d.close - d.open > 840 ? 120 : 60, hours: number[] = [];
  for (let t = Math.ceil(d.open / 60) * 60; t <= d.close; t += gap) hours.push(t);
  return <svg viewBox={`0 0 ${W} ${H}`} className={`${s.curve} ${className ?? ""}`} role="img" aria-label={`${X.energy}: ${d.phases.map(p => `${clock(p.start)} ${Math.round(p.energy)}`).join(", ")}`}>
    <path d={`${line}L${x(d.close)},${H - 26}L${x(d.open)},${H - 26}Z`} className={s.area}/><path d={line} className={s.line}/>
    {d.act && <rect x={x(d.act.start)} y={H - 26} width={x(d.act.end) - x(d.act.start)} height="4"/>}
    {dots.map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="4"/>)}{hours.map(t => <text key={t} x={x(t)} y={H - 6}>{clock(t)}</text>)}
  </svg>;
}
