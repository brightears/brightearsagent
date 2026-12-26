"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  bangkokDate, CLIP_CONSENT_TEXT, MAX_CLIP_BYTES, MAX_CLIP_FILES, MAX_VISIT_BYTES, MB, validPlayedOn,
} from "@/lib/agency/clips-contract";
import { callApi, putPart, UploadError, uploadClip, waitOnline } from "@/lib/agency/clips-upload";
import agency from "@/app/(marketing)/agency.module.css";
import styles from "./clip-upload.module.css";

type State = "waiting" | "sending" | "sent" | "paused" | "refused";
type Item = { file: File; state: State; sent: number; remote: { id: string; partSize: number; parts: number } | null; done: Set<number> };
type Visit = { id: string; key: string };

const megabytes = (bytes: number) => bytes >= 1024 * MB ? `${(bytes / 1024 / MB).toFixed(1)} GB` : `${bytes > 0 && bytes < MB ? 1 : Math.round(bytes / MB)} MB`;

export function ClipUploadForm({ code, locale, iphone = false }: { code: string; locale: "en" | "th"; iphone?: boolean }) {
  const th = locale === "th";
  const c = (en: string, thai: string) => th ? thai : en;
  const [items, setItems] = useState<Item[]>([]);
  const [djName, setDjName] = useState("");
  const [venue, setVenue] = useState("");
  const [playedOn, setPlayedOn] = useState(() => bangkokDate());
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [visit, setVisit] = useState<Visit | null>(null);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const [problem, setProblem] = useState("");
  const [bad, setBad] = useState<Set<string>>(new Set());
  const key = useRef<string | null>(null);
  const stop = useRef<AbortController | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Warn before the page is closed mid-upload, and keep the screen on: a locked phone stops the upload.
  useEffect(() => {
    if (!busy) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    let lock: { release: () => Promise<void> } | null = null, over = false;
    const hold = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await (navigator as Navigator & { wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request("screen") ?? null;
        if (over) void next?.release().catch(() => {}); else lock = next;
      } catch { /* older phones: the text on the page asks for it */ }
    };
    // Links inside the site do not trigger the browser's own warning.
    const leaving = (event: MouseEvent) => {
      if (!(event.target as Element | null)?.closest?.("a[href]")) return;
      if (!window.confirm(th ? "ยังส่งไฟล์ไม่เสร็จ ต้องการออกจากหน้านี้ใช่ไหม" : "Your files are still being sent. Leave this page?")) { event.preventDefault(); event.stopPropagation(); }
    };
    void hold();
    document.addEventListener("click", leaving, true);
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", hold);
    return () => { over = true; document.removeEventListener("click", leaving, true); window.removeEventListener("beforeunload", warn); document.removeEventListener("visibilitychange", hold); void lock?.release().catch(() => {}); };
  }, [busy, th]);
  useEffect(() => () => stop.current?.abort(), []);

  const change = (index: number, patch: Partial<Item>) => setItems(list => list.map((item, i) => i === index ? { ...item, ...patch } : item));
  const total = items.reduce((sum, item) => sum + item.file.size, 0);

  function choose(files: FileList | null) {
    if (!files?.length) return;
    key.current = null; setProblem("");
    const known = new Set(items.map(item => `${item.file.name}/${item.file.size}/${item.file.lastModified}`));
    const fresh = Array.from(files).filter(file => !known.has(`${file.name}/${file.size}/${file.lastModified}`));
    const usable = fresh.filter(file => file.size > 0 && file.size <= MAX_CLIP_BYTES);
    if (usable.length < fresh.length) setProblem(c("A file over 1 GB was left out. Please send a shorter clip.", "มีไฟล์ใหญ่เกิน 1 GB จึงไม่ได้เพิ่ม โปรดส่งคลิปที่สั้นลง"));
    setItems([...items, ...usable.map((file): Item => ({ file, state: "waiting", sent: 0, remote: null, done: new Set() }))]);
    setBad(set => new Set([...set].filter(name => name !== "files")));
  }

  function check(): boolean {
    const wrong = new Set<string>();
    if (!items.length || items.length > MAX_CLIP_FILES || total > MAX_VISIT_BYTES) wrong.add("files");
    if (!djName.trim()) wrong.add("djName");
    if (!venue.trim()) wrong.add("venue");
    if (!validPlayedOn(playedOn)) wrong.add("playedOn");
    if (!consent) wrong.add("consent");
    setBad(wrong);
    setProblem(!wrong.size ? "" : wrong.has("files")
      ? !items.length ? c("Choose at least one video or photo.", "เลือกวิดีโอหรือรูปภาพอย่างน้อยหนึ่งไฟล์")
        : c(`Send up to ${MAX_CLIP_FILES} files and 3 GB at a time. You can send the rest afterwards.`, `ส่งได้ครั้งละไม่เกิน ${MAX_CLIP_FILES} ไฟล์ และไม่เกิน 3 GB ส่งไฟล์ที่เหลือได้ในรอบถัดไป`)
      : wrong.size === 1 && wrong.has("consent") ? c("Please tick the box before you send.", "โปรดทำเครื่องหมายในช่องก่อนส่ง")
        : c("Please check the highlighted fields.", "โปรดตรวจสอบช่องที่ไฮไลต์"));
    if (wrong.size) requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-invalid=true] input")?.focus());
    return !wrong.size;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || visit || !check()) return;
    setBusy(true); setProblem("");
    key.current ??= crypto.randomUUID();
    const answer = await callApi("/api/agency/clips", key.current, {
      code, key: key.current, locale,
      details: { djName, venue, playedOn, note, consent: true },
      files: items.map(item => ({ name: item.file.name.replace(/[\u0000-\u001f\u007f]/g, "").slice(-200), size: item.file.size })),
    }).catch(() => null);
    if (answer?.status !== 201) {
      if (answer?.status === 409) key.current = null;
      setBusy(false);
      setProblem(answer?.status === 429 ? c("We have received a lot today. Please try again tomorrow.", "วันนี้เราได้รับไฟล์จำนวนมากแล้ว โปรดลองอีกครั้งในวันพรุ่งนี้")
        : answer?.status === 403 ? c("This link no longer works. Please ask us for the new one on LINE.", "ลิงก์นี้ใช้ไม่ได้แล้ว โปรดขอลิงก์ใหม่จากเราทาง LINE")
        : c("That did not work. Your files are still selected. Please try again in a moment.", "ยังส่งไม่สำเร็จ ไฟล์ที่เลือกยังอยู่ โปรดลองอีกครั้งในอีกสักครู่"));
      return;
    }
    const created = answer.body as { id: string; files: { id: string; partSize: number; parts: number }[] };
    const next = items.map((item, index): Item => ({ ...item, remote: created.files[index], state: "waiting" }));
    const opened = { id: created.id, key: key.current };
    setItems(next); setVisit(opened);
    requestAnimationFrame(() => { panel.current?.focus(); panel.current?.scrollIntoView({ block: "start" }); });
    await send(next, opened);
  }

  /** One file after the other: phones handle that better than several large files at once. */
  async function send(list: Item[], target: Visit) {
    setBusy(true); setProblem("");
    const control = stop.current = new AbortController();
    let open = 0;
    for (const [index, item] of list.entries()) {
      if (item.state === "sent" || item.state === "refused" || !item.remote) continue;
      change(index, { state: "sending" });
      try {
        await uploadClip(item.file, { visitId: target.id, key: target.key, file: item.remote }, item.done,
          sent => change(index, { sent }), control.signal, { put: putPart, api: callApi, wait: waitOnline });
        item.state = "sent"; change(index, { state: "sent", sent: item.file.size });
      } catch (error) {
        const kind = error instanceof UploadError ? error.kind : "connection";
        if (kind === "stopped") return;
        const state: State = kind === "connection" ? "paused" : "refused";
        item.state = state; change(index, { state });
        if (state === "paused") open++;
      }
    }
    setBusy(false);
    if (!open && list.some(item => item.state === "sent")) {
      setFinished(true);
      requestAnimationFrame(() => { panel.current?.focus(); panel.current?.scrollIntoView({ block: "center" }); });
    }
  }

  async function giveUp(index: number) {
    const item = items[index];
    if (!visit || !item.remote) return;
    await callApi(`/api/agency/clips/${visit.id}/files/${item.remote.id}/cancel`, visit.key).catch(() => null);
    const rest = items.filter((_, i) => i !== index);
    setItems(rest);
    if (!rest.length) again();
    else if (rest.every(entry => entry.state === "sent" || entry.state === "refused") && rest.some(entry => entry.state === "sent")) setFinished(true);
  }

  function again() {
    key.current = null; setItems([]); setVisit(null); setFinished(false); setNote(""); setConsent(false); setProblem(""); setBad(new Set());
  }

  if (finished) {
    const sent = items.filter(item => item.state === "sent").length, refused = items.length - sent;
    return <div className={styles.card} ref={panel} tabIndex={-1} role="status">
      <span className={styles.tick} aria-hidden="true">✓</span>
      <h2>{c("Thank you, we have them.", "ขอบคุณ เราได้รับไฟล์แล้ว")}</h2>
      <p>{c(`${sent} ${sent === 1 ? "file" : "files"} arrived. You can close this page and keep the originals on your phone until you have seen the post.`, `ได้รับแล้ว ${sent} ไฟล์ คุณปิดหน้านี้ได้เลย โปรดเก็บไฟล์ต้นฉบับไว้ในโทรศัพท์จนกว่าจะได้เห็นโพสต์`)}</p>
      {refused > 0 && <p className={styles.warning}>{c(`${refused} could not be used. We take videos (MOV, MP4) and photos (JPG, PNG, HEIC).`, `มี ${refused} ไฟล์ที่ใช้ไม่ได้ เรารับวิดีโอ (MOV, MP4) และรูปภาพ (JPG, PNG, HEIC)`)}</p>}
      <button type="button" className={styles.second} onClick={again}>{c("Send more", "ส่งเพิ่ม")}</button>
    </div>;
  }

  if (visit) {
    const all = Math.max(1, total), sent = items.reduce((sum, item) => sum + Math.min(item.sent, item.file.size), 0);
    const paused = items.some(item => item.state === "paused");
    const words: Record<State, string> = {
      waiting: c("Waiting", "รอส่ง"), sending: c("Sending", "กำลังส่ง"), sent: c("Arrived", "ได้รับแล้ว"),
      paused: c("Stopped", "หยุดชั่วคราว"), refused: c("Can’t be used. Videos (MOV, MP4) and photos (JPG, PNG, HEIC) only.", "ใช้ไฟล์นี้ไม่ได้ รับเฉพาะวิดีโอ (MOV, MP4) และรูปภาพ (JPG, PNG, HEIC)"),
    };
    return <div className={styles.card} ref={panel} tabIndex={-1}>
      <h2>{busy ? c("Sending your files", "กำลังส่งไฟล์ของคุณ") : paused ? c("The connection dropped", "การเชื่อมต่อขาดหาย") : c("These files can’t be used", "ใช้ไฟล์เหล่านี้ไม่ได้")}</h2>
      <p>{busy ? c("Keep this page open and the screen on until you see “Thank you”.", "เปิดหน้านี้และเปิดหน้าจอค้างไว้จนกว่าจะเห็นคำว่า “ขอบคุณ”")
        : paused ? c("What arrived is safe. Press “Try again” when you have a signal; it goes on where it stopped.", "ส่วนที่ส่งแล้วยังอยู่ครบ เมื่อมีสัญญาณให้กด “ลองอีกครั้ง” ระบบจะส่งต่อจากจุดเดิม")
        : c("Please choose other files.", "โปรดเลือกไฟล์อื่น")}</p>
      <p className={styles.total}>{megabytes(sent)} / {megabytes(total)} · {Math.floor(sent / all * 100)}%</p>
      <ul className={styles.files}>{items.map((item, index) => {
        const percent = item.state === "sent" ? 100 : Math.min(99, Math.floor(item.sent / item.file.size * 100));
        return <li key={`${item.file.name}-${index}`} data-state={item.state}>
          <div><strong>{item.file.name}</strong><span>{words[item.state]}{item.state === "sending" || item.state === "paused" ? ` · ${percent}%` : ""}</span></div>
          {item.state !== "refused" && <div className={styles.bar} role="progressbar" aria-label={item.file.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><i style={{ width: `${percent}%` }}/></div>}
          {item.state === "paused" && !busy && <button type="button" className={styles.link} onClick={() => void giveUp(index)}>{c("Leave this one out", "ไม่ส่งไฟล์นี้")}</button>}
        </li>;
      })}</ul>
      {!busy && (paused
        ? <button type="button" className={`${agency.primary} ${styles.send}`} onClick={() => void send(items, visit)}>{c("Try again", "ลองอีกครั้ง")}</button>
        : <button type="button" className={styles.second} onClick={again}>{c("Choose other files", "เลือกไฟล์อื่น")}</button>)}
    </div>;
  }

  const edit = (name: string, set: (value: string) => void) => (event: { target: { value: string } }) => {
    key.current = null; set(event.target.value); setBad(list => new Set([...list].filter(entry => entry !== name)));
  };
  const invalid = (name: string) => bad.has(name) || undefined;
  return <form className={styles.card} onSubmit={submit} noValidate aria-busy={busy}>
    <fieldset disabled={busy}>
      <div className={styles.pick} data-invalid={invalid("files")}>
        <label>
          <input type="file" multiple accept="image/*,video/*" onChange={event => { choose(event.target.files); event.target.value = ""; }}/>
          <span>{items.length ? c("Add more", "เพิ่มไฟล์") : c("Choose videos and photos", "เลือกวิดีโอและรูปภาพ")}</span>
        </label>
        <small>{c("Several at once is fine. Up to 1 GB each and 3 GB together.", "เลือกได้หลายไฟล์พร้อมกัน ไฟล์ละไม่เกิน 1 GB รวมไม่เกิน 3 GB")}</small>
        {/* Safari converts videos and HEIC photos unless the picker is set to Current. No accept value changes that (tested on iOS 27.2). */}
        {iphone && <small>{c("On iPhone, for full quality: in the photo picker tap … then Options, and set Format to Current. Your phone remembers it.", "สำหรับ iPhone หากต้องการคุณภาพเต็ม: ในหน้าเลือกรูปภาพ แตะ … แล้วเปิด “ตัวเลือก” (Options) และตั้ง “รูปแบบ” (Format) เป็น “ปัจจุบัน” (Current) โทรศัพท์จะจำค่านี้ไว้")}</small>}
        {items.length > 0 && <ul className={styles.files}>{items.map((item, index) => <li key={`${item.file.name}-${index}`}>
          <div><strong>{item.file.name}</strong><span>{megabytes(item.file.size)}</span></div>
          <button type="button" className={styles.link} onClick={() => { key.current = null; setItems(items.filter((_, i) => i !== index)); }} aria-label={c(`Remove ${item.file.name}`, `ลบ ${item.file.name}`)}>{c("Remove", "ลบ")}</button>
        </li>)}</ul>}
      </div>
      <label data-invalid={invalid("djName")}>{c("Your DJ name", "ชื่อดีเจของคุณ")}<input type="text" maxLength={80} value={djName} onChange={edit("djName", setDjName)} autoComplete="off" aria-invalid={invalid("djName")}/></label>
      <label data-invalid={invalid("venue")}>{c("Where did you play?", "คุณเล่นที่ไหน")}<input type="text" maxLength={120} value={venue} onChange={edit("venue", setVenue)} autoComplete="off" aria-invalid={invalid("venue")}/></label>
      <label data-invalid={invalid("playedOn")}>{c("Date of the night", "วันที่เล่น")}<input type="date" max={bangkokDate()} value={playedOn} onChange={edit("playedOn", setPlayedOn)} aria-invalid={invalid("playedOn")}/></label>
      <label>{c("What do we see? (optional)", "ในคลิปมีอะไร (ไม่บังคับ)")}<input type="text" maxLength={300} value={note} onChange={edit("note", setNote)} autoComplete="off"/></label>
      <label className={styles.consent} data-invalid={invalid("consent")}><input type="checkbox" checked={consent} onChange={event => { setConsent(event.target.checked); setBad(list => new Set([...list].filter(entry => entry !== "consent"))); }}/><span>{CLIP_CONSENT_TEXT[locale]}</span></label>
      <p className={styles.problem} role="alert">{problem}</p>
      <button type="submit" className={`${agency.primary} ${styles.send}`}>{busy ? c("One moment…", "สักครู่…") : c("Send", "ส่ง")}</button>
      <small>{c("Use Wi-Fi if you can: one minute of video can be 400 MB. Only Bright Ears can open your files. We delete the online copy when we have saved them, after 30 days at the latest.", "แนะนำให้ใช้ Wi-Fi เพราะวิดีโอหนึ่งนาทีอาจมีขนาดถึง 400 MB มีเพียง Bright Ears ที่เปิดไฟล์ของคุณได้ เราจะลบไฟล์ออนไลน์เมื่อบันทึกไว้แล้ว และไม่เกิน 30 วัน")} <a href="/privacy#dj-clips" target="_blank" rel="noopener">{c("Privacy", "ความเป็นส่วนตัว")}</a></small>
    </fieldset>
  </form>;
}
