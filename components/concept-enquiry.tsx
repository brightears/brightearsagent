"use client";

import { useRef, useState, type FormEvent } from "react";
import { conceptBrief, type ConceptContact } from "@/lib/agency/concept/enquiry";
import type { Concept, ConceptAnswers, ConceptWords } from "@/lib/agency/concept";
import { inquirySchema } from "@/lib/agency/inquiry-contract";
import s from "./music-concept.module.css";

const LINE = "https://page.line.me/944grjuq";
type Props = { answers: ConceptAnswers; concept: Concept; words: ConceptWords };

/* What the visitor typed, for when they change their answers or look at another page. In the open tab only, never stored or on the server. */
let typed: Partial<ConceptContact> = {};

/** Sends the concept to the same intake as the site's enquiry form. */
export function ConceptEnquiry({ answers, concept, words }: Props) {
  const [contact, setContact] = useState<ConceptContact>({ name: "", email: "", venue: answers.name, message: "", ...typed });
  const [website, setWebsite] = useState(""), [sending, setSending] = useState(false), [problem, setProblem] = useState("");
  const [receipt, setReceipt] = useState<{ reference: string; delayed: boolean } | null>(null);
  const key = useRef<string | null>(null), done = useRef<HTMLDivElement>(null);
  const change = (field: keyof ConceptContact, value: string) => { setContact({ ...contact, [field]: value }); typed = { ...typed, [field]: value }; key.current = null; setProblem(""); };

  async function send(event: FormEvent) {
    event.preventDefault();
    if (sending || receipt) return;
    key.current ??= crypto.randomUUID();   // the same key on a retry, so nothing arrives twice
    const payload = { submissionKey: key.current, locale: "en", source: "music-concept", website, brief: conceptBrief(answers, concept, words, contact) };
    if (!inquirySchema.safeParse(payload).success) return setProblem("Please enter your name, a valid email address and the name of your venue.");
    setSending(true); setProblem("");
    try {
      const response = await fetch("/api/agency/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000) });
      const body = await response.json();
      if (!response.ok || body.ok !== true || typeof body.reference !== "string") {
        if (response.status === 409) key.current = null;
        throw new Error(response.status === 429 ? "limit" : "unavailable");
      }
      setReceipt({ reference: body.reference, delayed: body.delayed === true });
      requestAnimationFrame(() => { if (done.current) { typed = {}; done.current.focus({ preventScroll: true }); done.current.scrollIntoView({ block: "center" }); } });
    } catch (error) {
      setProblem(error instanceof Error && error.message === "limit"
        ? "Please try again in a few minutes, or send it by email or LINE."
        : "We couldn’t confirm that your concept arrived. Please try again, or send it by email or LINE.");
    } finally { setSending(false); }
  }

  if (receipt) return <div className={s.sent} ref={done} tabIndex={-1} role="status">
    <h3>We have your concept.</h3><p>Our team will read it and reply by email. Your reference:</p><code>{receipt.reference}</code>
    {receipt.delayed && <p>Our reply may take longer than usual. For a faster answer, message us on <a href={LINE}>LINE</a> with this reference.</p>}
  </div>;
  const input = (field: "name" | "email" | "venue", label: string, max: number, more: { type?: string; autoComplete?: string; placeholder?: string } = {}) => <div className={s.field}>
    <label htmlFor={`enquiry-${field}`}>{label}</label><input id={`enquiry-${field}`} required maxLength={max} value={contact[field]} onChange={e => change(field, e.target.value)} {...more}/></div>;
  return <form className={s.enquiry} onSubmit={send} aria-busy={sending}>
    <fieldset disabled={sending}>
      <legend className={s.hidden}>Send this concept to Bright Ears</legend>
      <div className={s.fields}>
        {input("name", "Your name", 80, { autoComplete: "name" })}{input("email", "Your email", 150, { type: "email", autoComplete: "email" })}
        {input("venue", "Venue and city", 100, { autoComplete: "off", placeholder: "For example: Rooftop bar, Bangkok" })}
        <div className={s.field}><label htmlFor="enquiry-message">What fits, what doesn’t? <i>optional</i></label><textarea id="enquiry-message" rows={3} maxLength={500} value={contact.message} onChange={e => change("message", e.target.value)}/></div>
      </div>
      <div className={s.hidden} aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)}/></label></div>
      <button className={s.go}>{sending ? "Sending…" : "Send us this concept"}<span aria-hidden>↗︎</span></button>
    </fieldset>
    <p className={s.error} role="alert">{problem}</p>
    <p className={s.terms}>This is an enquiry, not a booking. We receive your answers with it and use them to reply to you. <a href="/privacy">Privacy</a></p>
    <p className={s.terms}>Prefer another way? <a href={`mailto:info@brightears.io?subject=${encodeURIComponent(words.mail.subject)}&body=${encodeURIComponent(words.mail.body)}`}>Email</a> or <a href={LINE}>LINE</a></p>
  </form>;
}
