import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";
import {
  COMPANY_REGISTRATION_NUMBER,
  LEGAL_ENTITY_NAME,
  REGISTERED_OFFICE_LINES,
} from "@/lib/legal/company";

export const metadata: Metadata = {
  title: "Privacy Policy — Bright Ears",
  description: `How ${LEGAL_ENTITY_NAME} handles personal data as controller for account and venue-contact data and processor for performer businesses' leads.`,
  robots: { index: true, follow: true },
};

const CONTACT = "info@brightears.io";

export default function PrivacyPage() {
  return (
    <LegalPage
      kicker="Legal — Privacy"
      title="Privacy "
      gradientWord="Policy"
      lead="This explains what personal data Bright Ears collects, why, the legal bases we rely on in each jurisdiction, who helps us process it, how long we keep it, and how you — or anyone whose data we hold — can see, correct, object to or delete it."
    >
      <LegalSection kicker="Who we are" title={`${LEGAL_ENTITY_NAME}, a Thailand-registered controller`}>
        <p>
          Bright Ears is a DJ agency providing venue programmes, event artist supply and related
          online services. The contracting
          entity and data controller for this service is{" "}
          <span className="font-semibold text-ink-stage">{LEGAL_ENTITY_NAME}</span>, a company
          registered in Thailand (registration number{" "}
          {COMPANY_REGISTRATION_NUMBER}). References to &ldquo;Bright Ears&rdquo;,
          &ldquo;we&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; mean that entity.
        </p>
        <address className="not-italic">
          {REGISTERED_OFFICE_LINES.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
        <p>
          Our <span className="font-semibold text-ink-stage">home data-protection regime is Thailand&rsquo;s
          Personal Data Protection Act (PDPA)</span>. Because {LEGAL_ENTITY_NAME} is established in
          Thailand, the company is its own local presence under the PDPA. We also comply with the other
          regimes that apply to the people whose data we handle — the EU and UK GDPR, the California
          Consumer Privacy Act as amended by the CPRA, and equivalent laws in Canada, Australia and
          elsewhere — as set out below.
        </p>
      </LegalSection>

      <LegalSection kicker="The short version" title="The three roles we play">
        <p>
          Privacy law assigns responsibility by role. Bright Ears sits in three roles depending on the
          data, and it is worth being precise about which is which:
        </p>
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <span className="font-semibold text-ink-stage">Your account data — we are the controller.</span>{" "}
            The information you give us to run your subscription. This policy governs that data.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">
              Your leads&rsquo; and end-clients&rsquo; data — you are the controller, we are the processor.
            </span>{" "}
            The inquiries and conversations that flow through the product. You (the performer business)
            decide the purposes; we handle that data only on your instructions, under the{" "}
            <Link href="/dpa" className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
              Data Processing Addendum
            </Link>
            . This privacy policy does not govern that data — the DPA does.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">
              Scraped venue and contact data for the proactive Hunt — we are the controller.
            </span>{" "}
            When our venue-finding agent gathers publicly available business contact information about
            venues and event organisers, Bright Ears determines the purpose (helping our customers reach
            relevant venues) and is therefore the controller for that data. We carry our own lawful
            basis, our own transparency duty and our own deletion path for it — all set out below.
          </li>
        </ul>
      </LegalSection>

      <LegalSection kicker="Agency enquiries" title="When you contact our agency">
        <p>
          If you submit a music brief, we collect your name, email, venue or city, type of venue,
          occasion, how many nights a week you need music, the type of act, preferred music and
          artists, and the date, timing, guest count and additional details you choose to provide. We use this information to assess and respond to your request,
          prepare a proposal and coordinate any service you subsequently agree with us.
        </p>
        <p>
          On our music concept page, your answers stay in your browser and in the address of your
          concept. If you send us the concept, we receive those answers together with your name,
          email, venue and message, and handle them like any other enquiry.
        </p>
        <p>
          Your enquiry is stored in our Render-hosted database and shared with our operations
          workflow through authenticated access. Our operations assistant Vinyl uses Anthropic&rsquo;s
          Claude to help review enquiries and bring them to the team. Correspondence may be handled through our Bright Ears Google
          Workspace account. Submitting this form does not subscribe you to a marketing mailing list
          or authorize an automatic sales sequence. This intake does not use Postmark or the
          retired performer-assistant parsing and drafting pipeline.
        </p>
        <p>
          We also keep an enquiry reference, submission and handoff records, and a keyed hash
          derived from the submitting network address to limit abuse. The enquiry record does not
          store the raw network address. Our hosting provider may maintain its own request logs.
          We retain enquiry correspondence while handling your request and any resulting business
          relationship. Contact us to request access, correction or deletion; records needed for an
          agreed booking, accounting or a dispute may need to be retained separately.
        </p>
        <p>
          Our earlier performer-assistant product has been retired. References below to its
          forwarding addresses, proactive Hunt, automated drafting and follow-up sequences describe
          legacy account data and the processing associated with that product, where applicable.
          They do not describe the agency music-brief form.
        </p>
      </LegalSection>

      <LegalSection id="artist-applications" kicker="Artist applications" title="When you apply to perform with us">
        <p>
          If you apply through our artist application form, we collect your act and contact name,
          act type, instruments or role, number of members, base city, travel, languages,
          experience, genres, settings and venues you have played, set lengths, equipment, a short
          bio, the links you provide, an optional photo and photographer credit, your usual
          availability, earliest start date, expected fees per hour for residencies and one-off events, right-to-work status as you
          describe it, your email, LINE ID or phone number, your preferred contact channel, how you
          heard about us and who referred you. The form does not ask for, and you should not send,
          ID cards, passport details, bank details, your date of birth or your home address.
        </p>
        <p>
          We use this information to assess your act for paid work at venues and events and to
          contact you about it through the channel you chose. We rely on your request and your
          consent (Thailand PDPA sections 19 and 24(3)). We do not publish the form or share it
          outside Bright Ears without asking you first. The optional profile box is that question:
          if you tick it, we may use the act name, bio, photo and links you sent for a profile that
          we show to our clients and publish on brightears.io. We send you the profile to check
          before it goes live and remove it when you ask. Your fees are never part of the profile.
          We record your answer, the time and the version of the wording you saw. We do not fetch or preview the links you send; a person
          opens them.
        </p>
        <p>
          Your application is stored in our Render-hosted database, including any photo, and is
          copied to our talent team&rsquo;s private records through authenticated access. Our
          talent team uses Anthropic&rsquo;s Claude to help review applications. The form resizes
          a photo in your browser before sending it, which usually also removes data stored in the
          file, such as location. The website deletes its copy of your photo as soon as the photo
          reaches the talent team, and the rest of its copy 30 days later. If the talent team has
          not collected an application within 30 days, the website deletes it. We keep the
          application for 12 months and then delete it, unless you start working with us. A keyed
          hash of the submitting network address limits abuse and is removed when the application
          is copied to the talent team. Write to{" "}
          <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            {CONTACT}
          </a>{" "}
          to correct or delete your application at any time.
        </p>
      </LegalSection>

      <LegalSection id="dj-clips" kicker="DJ clips and photos" title="When our DJs send us clips and photos">
        <p>
          If you perform for us and use the private upload page we send you, we collect the videos
          and photos you choose, your DJ name, the venue, the date, an optional note, your page
          language, and the time and version of the wording you agreed to. The files arrive as your
          phone sends them, so they can include the time and place of recording.
        </p>
        <p>
          We use them to edit posts for the Bright Ears social media pages. We rely on your consent
          (Thailand PDPA section 19). You see each post before it goes online and can change your
          mind until then. The venue may see it too. Guests and staff can appear in the raw files;
          we blur guests&rsquo; faces before we post. Our social media team uses AI tools, including
          Anthropic&rsquo;s Claude, to help review and edit the files.
        </p>
        <p>
          The files are uploaded to private Cloudflare R2 storage with no public address, and the
          details to our Render-hosted database. We copy both to our social media team&rsquo;s private
          records and then delete the uploaded files. Files we have not collected within 30 days are
          deleted, and the details in the database are deleted after 30 days. We keep our own copy
          for making posts and delete it when you ask. A keyed hash of the submitting network
          address limits abuse and is removed when we collect the files or, at the latest, with the
          details. To see your files or have them deleted, or if you appear in a clip and have a
          question, write to{" "}
          <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            {CONTACT}
          </a>
          .
        </p>
        <div lang="th" className="rounded-2xl border border-ink-stage/15 px-5 py-4">
          <p className="font-semibold text-ink-stage">สรุปภาษาไทย (ฉบับภาษาอังกฤษด้านบนเป็นฉบับที่มีผลใช้บังคับ)</p>
          <p className="mt-2">
            เมื่อคุณส่งคลิปและรูปภาพผ่านหน้าอัปโหลดส่วนตัวของเรา เราเก็บไฟล์ ชื่อดีเจ สถานที่ วันที่
            และข้อความที่คุณเขียน เพื่อตัดต่อเป็นโพสต์ของ Bright Ears โดยอาศัยความยินยอมของคุณ
            ไฟล์อาจมีข้อมูลเวลาและสถานที่ถ่ายติดมาด้วย คุณจะได้เห็นโพสต์ก่อนเผยแพร่และเปลี่ยนใจได้ก่อนถึงตอนนั้น
            เราเบลอใบหน้าของแขกก่อนโพสต์ และใช้เครื่องมือ AI ช่วยตรวจและตัดต่อไฟล์
          </p>
          <p className="mt-2">
            ไฟล์อยู่ในพื้นที่จัดเก็บส่วนตัว เราลบไฟล์ที่อัปโหลดเมื่อบันทึกไว้แล้ว และไม่เกิน 30 วัน
            ส่วนสำเนาที่เราบันทึกไว้ใช้ทำโพสต์ เราจะลบเมื่อคุณขอ
            หากต้องการดูหรือลบไฟล์ เขียนถึง {CONTACT}
          </p>
        </div>
      </LegalSection>

      <LegalSection kicker="What we collect" title="Account and legacy service data">
        <p>We collect the following categories of personal data:</p>
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <span className="font-semibold text-ink-stage">Account data (we are controller).</span>{" "}
            Your name, email, business name, authentication credentials (via Clerk), billing details
            (held by Stripe — we do not store full card numbers), business profile, packages and rate
            card, voice samples, gig calendar and timezone, and your contact preferences. We use this to
            provide and bill the service.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">
              Leads&rsquo; contact details and inquiry content (you are controller; we process).
            </span>{" "}
            Names, email addresses, phone numbers, event dates, venues and the free-text content of the
            inquiries and conversations that arrive at your forwarding address. We process this to parse,
            triage, draft replies, send messages on your behalf and run follow-up sequences.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">
              Scraped venue and contact details (we are controller).
            </span>{" "}
            Where you enable the proactive Hunt, we gather publicly available business contact
            information about venues and event organisers — business names, public business email
            addresses (found on the venue&rsquo;s own website or in public listings), websites, and the
            occasional named events/booking contact where a public source states one. We do not collect
            names from LinkedIn (we store only a profile link for the owner to use). See the
            indirect-collection notice below.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Usage logs and AI/LLM cost records.</span>{" "}
            Technical logs of how the product is used, and records of our processing cost per account.
            Our usage-cost table stores token counts only (no message content). The prompts and
            completions themselves transit our AI gateway (OpenRouter) to generate parses, triage
            decisions and drafts, and may contain the lead/inquiry or scraped content above; they are
            retained only transiently for that purpose (see Retention).
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Mailbox-send authorisation (optional).</span>{" "}
            If you connect your own Google mailbox so the Hunt can send from it, we use a minimal-scope,
            send-only authorisation (<span className="font-mono text-[0.92em]">gmail.send</span>). We do
            not read, list or import your Gmail messages. We store the connected email address and OAuth
            tokens, with the tokens encrypted at rest, plus the Google message ID returned after a send.
          </li>
        </ul>
      </LegalSection>

      <LegalSection kicker="Google API data" title="Google Limited Use and separation from AI providers">
        <p>
          Bright Ears&rsquo; use of information received from Google APIs will adhere to the Google API
          Services User Data Policy, including the Limited Use requirements.
        </p>
        <p>
          Google API user data — including a connected Google email address, OAuth credentials and Gmail
          message IDs — is used only to connect, maintain and operate the send-only mailbox feature. It is
          never sent to OpenRouter or another AI provider, used to train generalized AI models, sold,
          used for advertising, or disclosed for an unrelated purpose. AI drafting is completed from
          information supplied directly to Bright Ears and public venue information before the separate
          Gmail transport sends the owner-approved message.
        </p>
      </LegalSection>

      <LegalSection kicker="Legal bases" title="The legal grounds we rely on, by regime">
        <p>
          The applicable basis depends on both the data and the law that applies to the person. For
          identified bases under the GDPR (EU/UK), the PDPA and equivalents:
        </p>
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <span className="font-semibold text-ink-stage">Performance of a contract.</span> Processing
            your account data to deliver the service and take payment (PDPA s.24(3); GDPR Art 6(1)(b)).
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Legitimate interests.</span> Securing the
            service, debugging, fraud prevention, and measuring AI quality and cost (GDPR Art 6(1)(f);
            PDPA s.24(5)). And — for the proactive Hunt — processing publicly available business contact
            data to send relevant B2B outreach about our customers&rsquo; services. We have carried out a{" "}
            <span className="font-semibold text-ink-stage">documented Legitimate Interest Assessment
            (LIA)</span> for that scraped-contact cold outreach, weighing our and our customers&rsquo;
            interest in reaching relevant venues against each recipient&rsquo;s rights and reasonable
            expectations, and we always honour an objection or opt-out (see below). You may request a
            summary of the LIA at{" "}
            <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
              {CONTACT}
            </a>
            .
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Consent.</span> Where a regime requires prior
            consent for a given activity (for example, cold email to recipients in jurisdictions such as
            Germany, Austria or Canada under our outreach rules), we either obtain it or do not carry out
            that activity automatically.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Legal obligation.</span> Where we must keep
            records (e.g. tax, accounting) or respond to lawful requests (GDPR Art 6(1)(c); PDPA s.24(6)).
          </li>
          <li>
            <span className="font-semibold text-ink-stage">
              Processor instructions / your legal basis.
            </span>{" "}
            For your leads&rsquo; data, we process on your documented instructions; you, as controller,
            are responsible for the lawful basis (see the DPA).
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        kicker="Indirect collection"
        title="Notice to people whose details we scraped (GDPR Art 14 / PDPA)"
      >
        <p>
          If you are an individual at a venue or event business and we have collected your business
          contact details from a public source rather than from you directly, this notice applies to you.
          It is the transparency information required by Article 14 of the GDPR and the equivalent PDPA
          duty for indirectly-collected data.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <span className="font-semibold text-ink-stage">Who holds your data:</span>{" "}
            {LEGAL_ENTITY_NAME} (Thailand), as controller. Contact{" "}
            <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
              {CONTACT}
            </a>
            .
          </li>
          <li>
            <span className="font-semibold text-ink-stage">What we hold:</span> your business name and
            role where stated, a public business email address, your venue&rsquo;s website, and short
            factual notes drawn from public sources (e.g. that the venue runs DJ nights).
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Source:</span> publicly accessible web pages —
            the venue&rsquo;s own website, public business listings, and press coverage — located via a
            search API. We only store an email address that literally appears on a page we fetched; we
            never guess or generate one.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Why and on what basis:</span> to introduce a
            relevant performer&rsquo;s services to your venue (B2B outreach), relying on our legitimate
            interests backed by the LIA above.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">How long:</span> see the retention periods
            below; scraped contacts are reviewed and purged on the schedule there, and immediately on a
            valid objection.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Your rights:</span> access, rectification,
            erasure, restriction, and — importantly — an{" "}
            <span className="font-semibold text-ink-stage">absolute right to object to direct
            marketing</span>. You can object or opt out in one step: reply to any outreach message and
            tell us, or email{" "}
            <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
              {CONTACT}
            </a>
            . We will stop and add you to our suppression list.
          </li>
        </ul>
      </LegalSection>

      <LegalSection kicker="Cold outreach" title="The proactive Hunt, and your right to object / opt out">
        <p>
          Where a customer enables the Hunt, Bright Ears drafts and (with the customer&rsquo;s approval,
          or via per-source automation they set) sends B2B pitches to venues and organisers using the
          publicly available business contact data above, relying on legitimate interests and the
          applicable electronic-marketing rules. Sending is governed by our per-recipient jurisdiction
          rules and our{" "}
          <Link href="/acceptable-use" className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            Acceptable Use &amp; Anti-Spam Policy
          </Link>
          .
        </p>
        <p>
          Anyone who receives this outreach can object to, or opt out of, further messages at any time —
          the right to object to direct marketing is absolute. Every outreach message identifies the
          sender and carries a clear opt-out, and a reply, a booking, a &ldquo;dead&rdquo; status or an
          opt-out hard-stops the sequence immediately. To opt out of all Bright Ears outreach across all
          customers, email{" "}
          <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            {CONTACT}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection kicker="California" title="Your CCPA / CPRA rights (California residents)">
        <p>
          For California residents, this is our notice at collection and our statement of practices under
          the California Consumer Privacy Act, as amended by the CPRA.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <span className="font-semibold text-ink-stage">
              We do NOT sell or share your personal information
            </span>{" "}
            — not for money and not for cross-context behavioural advertising. Because we do not sell or
            share, we do not offer a &ldquo;Do Not Sell or Share My Personal Information&rdquo; link
            (one would falsely imply a sale takes place). We still honour browser{" "}
            <span className="font-semibold text-ink-stage">Global Privacy Control (GPC)</span> signals as
            an opt-out where applicable.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Categories collected and purposes</span> are
            described in &ldquo;What we collect&rdquo; above; this serves as the notice at collection.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Your rights:</span> to know, access, correct,
            delete, and to limit use of sensitive personal information, with no discrimination for
            exercising them. To make a request, email{" "}
            <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
              {CONTACT}
            </a>
            .
          </li>
          <li>
            At our current scale Bright Ears is{" "}
            <span className="font-semibold text-ink-stage">below the CCPA business thresholds</span>, so
            many CCPA obligations do not yet apply to us — but we follow the practices above regardless.
            We will update this section if our scale crosses those thresholds.
          </li>
        </ul>
      </LegalSection>

      <LegalSection kicker="Representatives" title="Our EU and UK representatives">
        <p>
          Bright Ears is established in Thailand. We currently offer the service to customers in Thailand,
          the wider Asia-Pacific region and the United States, and we do{" "}
          <span className="font-semibold text-ink-stage">not actively direct it at, or market it to,
          individuals in the EU or the UK</span>. We have therefore not appointed Article 27
          representatives at this time. If our activities grow to the point that the EU or UK GDPR requires
          it, we will appoint the required EU and UK representatives and name them here.
        </p>
        <p>
          We have <span className="font-semibold text-ink-stage">not appointed a Data Protection
          Officer</span>: our core activities do not involve large-scale systematic monitoring of
          individuals or large-scale processing of special-category data, so a DPO is not mandatory at our
          current scale. We keep this under review, and privacy queries are handled by the contact below.
        </p>
      </LegalSection>

      <LegalSection kicker="Who helps us" title="Sub-processors and service providers">
        <p>
          We use the following service providers to operate Bright Ears. Each handles personal data only
          as needed for its stated role, subject to its service terms and the contractual or transfer
          safeguards available for that service:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <span className="font-semibold text-ink-stage">Postmark</span> — transactional and
            outbound/inbound email delivery for the reactive product.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">OpenRouter</span> — AI/LLM gateway that routes
            prompts to language models for parsing, triage and drafting. Every Bright Ears request
            requires providers that deny data collection and support zero data retention. Google API user
            data is never included in these prompts.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Render</span> — application hosting and managed
            PostgreSQL database.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Cloudflare R2</span> — storage and public
            delivery of profile photos uploaded by performers, and separate private, temporary
            storage of the clips and photos our DJs send us.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Clerk</span> — authentication and session
            management.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Stripe</span> — subscription billing and payment
            processing (Stripe-hosted checkout and customer portal).
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Serper / Google Search</span> — search API used
            to find publicly available venue/contact information for the Hunt.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Google (Gmail API, OAuth)</span> — send-only
            access to your own mailbox, where you connect one for the Hunt; this data is segregated from
            the AI path described above.
          </li>
        </ul>
        <p>
          We keep this list current. If we add a sub-processor that materially changes how data is
          handled, we will update this page. The full processor-side terms, change-notice and objection
          rights are in the{" "}
          <Link href="/dpa" className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            Data Processing Addendum
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection kicker="Where data goes" title="International transfers from Thailand">
        <p>
          Several of our providers process data outside Thailand, including in the United States and the
          EU. Thailand&rsquo;s PDPC has not published an adequacy whitelist of approved destination
          countries, so we do not rely solely on adequacy. We assess each transfer and use the provider&rsquo;s
          available transfer mechanism, such as contractual data-protection terms, the EU Standard
          Contractual Clauses or the UK Addendum where applicable. You can ask us for detail on the
          safeguards used for a given provider.
        </p>
      </LegalSection>

      <LegalSection kicker="How long" title="Retention periods">
        <p>We keep personal data only as long as needed for the purpose it was collected for:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <span className="font-semibold text-ink-stage">Account data:</span> for the life of your
            account, then deleted or anonymised within 90 days of account closure, except records we must
            keep for tax/accounting law (retained for the statutory period, typically up to 5–7 years,
            then deleted).
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Leads&rsquo; / end-client data:</span> retained
            per your instructions and the DPA for the term of your subscription, then deleted or returned
            at your choice; on account closure, deleted or anonymised within 90 days unless you ask for
            an export first.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">AI/LLM prompt &amp; completion content:</span>{" "}
            not stored in our database. It transits OpenRouter only to produce the result. Bright Ears
            enforces no-data-collection and zero-data-retention provider routing on every request;
            OpenRouter states that it does not retain prompts unless prompt logging is explicitly enabled.
            Our own usage-cost table stores token counts only — no message content. Google API user data
            never enters this AI path.
          </li>
          <li>
            <span className="font-semibold text-ink-stage">Scraped venue/contact data:</span> retained
            only while a contact remains a live prospect; reviewed and purged when stale (target: removed
            within 12 months of last activity), and deleted promptly on a valid objection or opt-out.
            Opt-out/suppression records are kept (minimal: an email, a reason and, where needed, the
            originating customer ID) for as long as needed to keep honouring the opt-out.
          </li>
        </ul>
      </LegalSection>

      <LegalSection kicker="Your rights" title="Access, correction, deletion and how to request (DSAR path)">
        <p>
          Depending on where you live, you may have the right to access, correct, delete, port, restrict
          or object to the processing of your personal data, to withdraw consent, and (for scraped
          contacts) an absolute right to object to direct marketing. To exercise any of these — including
          a data subject access request (DSAR) or an erasure request — email{" "}
          <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            {CONTACT}
          </a>
          . We respond within the timeframe required by applicable law (for example, 30 days under the
          GDPR/UK GDPR, extendable where permitted; without undue delay under the PDPA). We may need to
          verify your identity first.
        </p>
        <p>
          If your data was given to a performer business that uses Bright Ears (i.e. you are their lead or
          client), that business is the controller; we will route your request to them and assist them as
          their processor. For data where Bright Ears is the controller — your account data and scraped
          venue contacts — we action the request directly.
        </p>
      </LegalSection>

      <LegalSection kicker="If something goes wrong" title="Data breaches">
        <p>
          If a personal data breach occurs that is likely to result in a risk to people&rsquo;s rights, we
          will notify the relevant authority within{" "}
          <span className="font-semibold text-ink-stage">72 hours</span> of becoming aware of it — the
          Thai PDPC under the PDPA, and the competent GDPR supervisory authority where EU/UK data subjects
          are affected — and will inform affected individuals where the law requires. As a processor for
          your leads&rsquo; data, we notify you without undue delay so you can meet your own obligations.
        </p>
      </LegalSection>

      <LegalSection kicker="Cookies" title="Cookies and similar technologies">
        <p>
          Bright Ears uses strictly-necessary cookies only — primarily authentication/session cookies set
          by Clerk and security cookies (e.g. CSRF protection). We do not use advertising or cross-site
          tracking cookies, and our payment and checkout pages are Stripe-hosted (their cookies are set on
          Stripe&rsquo;s domain, not ours). See the{" "}
          <Link href="/cookies" className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            Cookie Policy
          </Link>{" "}
          for the per-cookie detail.
        </p>
      </LegalSection>

      <LegalSection kicker="Contact" title="How to reach us">
        <p>
          Questions about this policy, or about how your data is handled, can be sent to{" "}
          <a href={`mailto:${CONTACT}`} className="font-semibold text-ink-stage underline decoration-ink-stage/30 underline-offset-2 hover:decoration-ink-stage">
            {CONTACT}
          </a>
          . Our registered office is:
        </p>
        <address className="not-italic">
          {REGISTERED_OFFICE_LINES.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
        <p>
          EU and UK data subjects may also contact our representatives named above. You also have the
          right to lodge a complaint with the Thai PDPC or your local supervisory authority.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
