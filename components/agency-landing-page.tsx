import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AgencyBrief } from "@/components/agency-brief";
import { AgencyClientStrip } from "@/components/agency-client-strip";
import { AgencyMotion } from "@/components/agency-motion";
import { heroArtists, type AgencyArtist } from "@/lib/agency/roster";
import { localizedPath } from "@/lib/i18n/routing";
import type { InquirySource } from "@/lib/agency/inquiry-contract";
import agency from "@/app/(marketing)/agency.module.css";
import styles from "@/app/(marketing)/services.module.css";
import landing from "@/app/(marketing)/landing.module.css";

export type Copy = { en: string; th: string };
export type LandingConfig = {
  eyebrow: Copy; title: [Copy, Copy]; intro: Copy; action: Copy;
  heroArtistId?: string; stamp?: string; heroPanel?: Copy[];
  /** Buyer search pages (lib/agency/search-pages.ts): address, metadata, breadcrumb and structured data. */
  page?: { path: string; name: Copy; parents: { name: Copy; path: string }[]; serviceType?: string; metaTitle: Copy; metaDescription: Copy };
  showClients?: boolean;
  details?: { heading: [Copy, Copy, Copy]; items: { title: Copy; body: Copy }[] };
  /** Puts the detail cards above the steps, for pages where they are the answer. */
  detailsFirst?: boolean;
  checklist?: { heading: [Copy, Copy, Copy]; items: Copy[] };
  artistIds?: string[];
  /** Hero from the public roster: the first one visible wins, else heroArtistId. Resolved by AgencySearchPage. */
  heroFromRoster?: { id: string; position: string }[];
  /** Current, verified programmes only. Names and logos already public on the site. */
  evidence?: { heading: Copy; note: Copy; items: { name: string; place: Copy; logo?: { src: string; width: number; invert?: boolean } }[] };
  formats?: { heading: Copy; items: Copy[] };
  stepsHeading: [Copy, Copy, Copy]; steps: { title: Copy; body: Copy }[];
  questions: { q: Copy; a: Copy }[];
  other: { text: Copy; href: string; link: Copy }[];
  brief: { occasion: Copy; source: InquirySource; venueType?: string; actType?: string; nightsPerWeek?: string; date?: string };
};

export type HeroPhoto = { id: string; name: string; image: string; position: string };

export function AgencyLandingPage({ config, th, artists = [], rosterHero, children }: { config: LandingConfig; th: boolean; artists?: AgencyArtist[]; rosterHero?: HeroPhoto; children?: ReactNode }) {
  const t = (copy: Copy) => th ? copy.th : copy.en;
  const l = (href: string) => localizedPath(href, th ? "th" : "en");
  const hero: HeroPhoto | undefined = rosterHero ?? heroArtists.find(artist => artist.id === config.heroArtistId);
  const details = config.details && <section className={landing.acts} aria-labelledby="details-title">
    <header><p className={styles.eyebrow}>{t(config.details.heading[0])}</p><h2 id="details-title">{t(config.details.heading[1])}<br/><em>{t(config.details.heading[2])}</em></h2></header>
    <ul className={`${landing.actGrid} ${config.details.items.length === 4 ? landing.pairs : ""}`}>{config.details.items.map((item, i) => <li key={item.title.en} className={`${landing.actCard} ${landing.detailCard}`} data-reveal>
      <span aria-hidden="true">0{i + 1}</span><h3>{t(item.title)}</h3><p>{t(item.body)}</p>
    </li>)}</ul>
  </section>;
  return <AgencyMotion><div className={styles.page} lang={th ? "th" : "en"}>
    <section className={styles.hero} aria-labelledby="landing-title">
      <div className={styles.heroCopy}>
        {!!config.page?.parents.length && <nav className={landing.crumbs} aria-label={th ? "ตำแหน่งหน้า" : "Breadcrumb"}>{config.page.parents.map(parent => <Link key={parent.path} href={l(parent.path)}>← {t(parent.name)}</Link>)}</nav>}
        <p className={styles.eyebrow}>{t(config.eyebrow)}</p>
        <h1 id="landing-title">{t(config.title[0])}<br/><em>{t(config.title[1])}</em></h1>
        <p className={styles.intro}>{t(config.intro)}</p>
        <div className={styles.actions}><a className={agency.primary} href="#brief">{t(config.action)}<span aria-hidden>↗︎</span></a><Link className={agency.textLink} href={l("/artists")}>{th ? "รู้จักศิลปินของเรา" : "Meet the roster"} <span aria-hidden>↗︎</span></Link></div>
        <p className={styles.location}>{th ? "BRIGHT EARS / กรุงเทพฯ" : "BRIGHT EARS / BANGKOK"}</p>
      </div>
      {hero ? <figure className={styles.heroPhoto}>
        <Image src={hero.image} alt={hero.name} fill sizes="(max-width: 800px) 88vw, 46vw" preload unoptimized={hero.image.startsWith("https:") || hero.image.startsWith("/api/")} style={{ objectPosition: hero.position }}/>
        {config.stamp && <span className={styles.photoStamp} aria-hidden="true">{config.stamp}</span>}
        <figcaption><span>{th ? "ผู้คนเบื้องหลังเสียงดนตรี" : "THE PEOPLE BEHIND THE MUSIC"}</span><Link href={l("/artists/" + encodeURIComponent(hero.id))}>{hero.name} <span aria-hidden>↗︎</span></Link></figcaption>
      </figure> : config.heroPanel && <ul className={landing.heroPanel} aria-label={th ? "รูปแบบการแสดง" : "Act formats"}>
        {config.heroPanel.map((item, i) => <li key={item.en}><span aria-hidden="true">0{i + 1}</span>{t(item)}</li>)}
      </ul>}
    </section>

    {config.evidence && <section className={landing.evidence} aria-labelledby="evidence-title">
      <div><p className={styles.eyebrow}>{t(config.evidence.heading)}</p><p id="evidence-title" className={landing.evidenceNote}>{t(config.evidence.note)}</p></div>
      <ul>{config.evidence.items.map(item => <li key={item.name}>
        {item.logo ? <Image src={item.logo.src} alt="" width={item.logo.width} height={48} className={item.logo.invert ? landing.invert : undefined}/> : <span className={landing.logoSpace} aria-hidden="true"/>}
        <strong>{item.name}</strong><span>{t(item.place)}</span>
      </li>)}</ul>
    </section>}

    {config.showClients && <AgencyClientStrip th={th}/>}

    {children}

    {config.detailsFirst && details}

    <section className={styles.approach} aria-labelledby="approach-title">
      <div className={styles.sectionHeading} data-reveal><p className={styles.eyebrow}>{t(config.stepsHeading[0])}</p><h2 id="approach-title">{t(config.stepsHeading[1])}<br/><em>{t(config.stepsHeading[2])}</em></h2>
        {config.formats && <div className={landing.formats}><h3>{t(config.formats.heading)}</h3><ul>{config.formats.items.map(item => <li key={item.en}>{t(item)}</li>)}</ul></div>}
      </div>
      <ol className={styles.steps}>{config.steps.map((step, i) => <li key={step.title.en} data-reveal><span className={styles.stepNumber} aria-hidden="true">0{i + 1}</span><div><h3>{t(step.title)}</h3><p>{t(step.body)}</p></div></li>)}</ol>
    </section>

    {!config.detailsFirst && details}

    {config.checklist && <section className={`${styles.planner} ${landing.checklist}`} aria-labelledby="checklist-title" data-reveal>
      <div><p className={styles.eyebrow}>{t(config.checklist.heading[0])}</p><h2 id="checklist-title">{t(config.checklist.heading[1])}<br/><em>{t(config.checklist.heading[2])}</em></h2></div>
      <div><ul>{config.checklist.items.map(item => <li key={item.en}>{t(item)}</li>)}</ul><a href="#brief" className={agency.textLink}>{th ? "ไปที่แบบฟอร์มสอบถาม" : "Go to the enquiry form"} <span aria-hidden>↓</span></a></div>
    </section>}

    {artists.length > 0 && <section className={`${agency.relatedArtists} ${landing.artists}`} aria-labelledby="artists-title">
      <div className={agency.editorialHeading}><h2 id="artists-title">{th ? "ศิลปิน" : "Artists to"} <em>{th ? "ที่น่าเริ่มต้น" : "start with."}</em></h2><Link href={l("/artists")} className={agency.textLink}>{th ? "ศิลปินทั้งหมด" : "All artists"} <span aria-hidden>↗︎</span></Link></div>
      <p className={landing.artistsNote}>{th ? "เราเลือกจากแนวเพลงและรูปแบบการแสดง คิวว่างขึ้นอยู่กับวันของคุณ และเราจะยืนยันก่อนเสนอชื่อ" : "Picked for their style. Who is free depends on your date, and we check that before we propose anyone."}</p>
      <div className={agency.relatedGrid}>{artists.map(artist => <Link href={l(`/artists/${encodeURIComponent(artist.id)}`)} key={artist.id}><div>{artist.image && <Image src={artist.image} alt={artist.name} fill sizes="(max-width: 600px) 44vw, 22vw" unoptimized={artist.image.startsWith("https:") || artist.image.startsWith("/api/")} style={artist.id === "dj-yui-truluv" ? { objectPosition: "50% 10%" } : undefined}/>}</div><h3>{artist.name} <span aria-hidden>↗︎</span></h3><p>{[artist.actLabel ? t(artist.actLabel) : th ? "ดีเจ" : "DJ", ...artist.genres.filter(genre => genre !== artist.actLabel?.en).slice(0, 2)].join(" / ")}</p></Link>)}</div>
    </section>}

    <section className={styles.questions} aria-labelledby="questions-title"><div><p className={styles.eyebrow}>{th ? "ก่อนเริ่มงานด้วยกัน" : "BEFORE WE BEGIN"}</p><h2 id="questions-title">{th ? "รายละเอียดที่ควรรู้" : "A few details."}</h2></div><div>{config.questions.map(({ q, a }) => <details key={q.en}><summary>{t(q)}<span aria-hidden="true">+</span></summary><p>{t(a)}</p></details>)}</div></section>
    {config.other.map(item => <aside key={item.href} className={styles.otherService}><p>{t(item.text)}</p><Link href={l(item.href)}>{t(item.link)} <span aria-hidden>↗︎</span></Link></aside>)}
    <section id="brief" className={`${agency.briefSection} ${styles.brief}`}><AgencyBrief key={config.brief.actType ?? ""} th={th} initialOccasion={t(config.brief.occasion)} initialVenueType={config.brief.venueType} initialActType={config.brief.actType} initialNights={config.brief.nightsPerWeek} initialDate={config.brief.date} source={config.brief.source}/></section>
  </div></AgencyMotion>;
}
