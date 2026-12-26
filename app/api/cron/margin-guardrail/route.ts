import { ASSISTANT_RUNTIME_RETIRED } from "@/lib/assistant-runtime";
import { NextRequest, NextResponse } from "next/server";
import { computeMargins } from "@/lib/billing/margin";
import { reconcileStripe, computeHeartbeat, renderHeartbeat } from "@/lib/ops/nightly";
import { sendEmail } from "@/lib/outbound/send";
import { checkSharedSecret, providedSecret } from "@/lib/auth-secret";
import { stampCronCompletion } from "@/lib/ops-stamp";
import { sendMonthlyRoiReceipts } from "@/lib/reports/roi";
import { huntQualityNeedsAttention } from "@/lib/reports/hunt-quality";
import { reportError } from "@/lib/report-error";
import { purgeExportedApplications } from "@/lib/agency/applications";
import { purgeClips } from "@/lib/agency/clips";

export const maxDuration = 300;

/**
 * The nightly ops pass (rides the original margin-guardrail schedule, daily
 * 02:00 UTC — no new Render job needed):
 *  1. Margin guardrail: flag tenants whose LLM cost eats below 70% gross.
 *  2. Stripe reconciliation (P7.11): diff Stripe truth vs Business rows,
 *     self-heal desyncs — the webhook is the single thread holding plan truth
 *     and two desync classes have already been found the hard way.
 *  3. Heartbeat digest (P7.12): one proof-of-life email to OPS_ALERT_EMAIL,
 *     sent EVERY night, so a silent day reads as the anomaly it is.
 *  4. Monthly ROI receipts (P11.4): on the 1st (UTC), paying tenants get
 *     last month's work next to what they paid. Once-daily cadence IS the
 *     idempotency (same as the weekly report).
 */
export async function GET(req: NextRequest) {
  if (!checkSharedSecret(process.env.CRON_SECRET, providedSecret(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  // Agency artist applications: deletes site copies past their retention
  // (30 days after export, or 30 days uncollected) even if the Mac-side export
  // has stopped. Runs before the retired-assistant return; never blocks it.
  try { await purgeExportedApplications(); }
  catch { console.error(JSON.stringify({ kind: "agency_application_purge_failed", at: new Date().toISOString() })); }
  // The DJs' raw clips: the same rule. No Render job calls this route since 9 September 2026;
  // the daily call to /api/agency/applications/purge does the same work.
  try { await purgeClips(); }
  catch { console.error(JSON.stringify({ kind: "agency_clips_purge_failed", at: new Date().toISOString() })); }
  if (ASSISTANT_RUNTIME_RETIRED) return NextResponse.json({status:"retired",workPerformed:false});
  const rows = await computeMargins();
  const flagged = rows.filter((r) => r.flagged);

  let marginAlertFailed = false;
  if (flagged.length && process.env.OPS_ALERT_EMAIL) {
    await sendEmail({
      fromName: "Bright Ears Ops",
      to: process.env.OPS_ALERT_EMAIL,
      replyTo: process.env.OPS_ALERT_EMAIL,
      subject: `Margin guardrail: ${flagged.length} tenant(s) below ${70}%`,
      textBody: flagged
        .map((r) => `${r.businessName} (${r.plan}): $${r.llmCostUsd} LLM cost vs $${r.planUsd} → ${r.grossMarginPct}%`)
        .join("\n"),
    }).catch((error) => {
      marginAlertFailed = true;
      void reportError(error, { kind: "margin-guardrail-alert" });
    });
  }

  const reconcile = await reconcileStripe();
  const heartbeat = await computeHeartbeat();

  const now = new Date();
  const roi = now.getUTCDate() === 1 ? await sendMonthlyRoiReceipts(now) : null;

  let heartbeatDelivered = false;
  if (process.env.OPS_ALERT_EMAIL) {
    try {
      await sendEmail({
        fromName: "Bright Ears Ops",
        to: process.env.OPS_ALERT_EMAIL,
        replyTo: process.env.OPS_ALERT_EMAIL,
        // A silent PAYING tenant belongs in the subject line, not buried in the
        // body: it is the only item here that is costing someone money right now.
        // A likely forwarding typo joins it for the same reason — that artist's
        // inquiries are being dropped on the floor while the digest looks calm.
        // Unroutable mail with NO near-miss is deliberately excluded: probes are
        // constant background noise, and an ATTENTION that fires every night is an
        // ATTENTION nobody reads.
        subject: `Ops heartbeat: ${heartbeat.leadsIn} in · ${heartbeat.repliesSent} replies · ${heartbeat.pitchesSent} pitches${
          heartbeat.staleCrons.length ||
          reconcile.issues.length ||
          heartbeat.silentTenants.length ||
          heartbeat.unrouted.nearMisses.length ||
          huntQualityNeedsAttention(heartbeat.huntQuality)
            ? " · ATTENTION"
            : ""
        }`,
        textBody: renderHeartbeat(
          heartbeat,
          { flagged: flagged.length, tenants: rows.length },
          reconcile,
        ),
      });
      heartbeatDelivered = true;
    } catch (error) {
      void reportError(error, { kind: "ops-heartbeat-delivery" });
    }
  }

  const systemicIssues = [
    !process.env.OPS_ALERT_EMAIL || !heartbeatDelivered
      ? "ops heartbeat was not delivered"
      : null,
    !reconcile.complete
      ? `Stripe reconciliation was systemically incomplete (${reconcile.issues.length} issue(s))`
      : null,
    roi && roi.failed > 0 && roi.sent === 0
      ? "all attempted monthly ROI receipts failed"
      : null,
  ].filter((issue): issue is string => !!issue);

  const payload = {
    tenants: rows.length,
    flagged: flagged.map((r) => r.businessName),
    marginAlertFailed,
    reconcile,
    heartbeat,
    heartbeatDelivered,
    roi,
  };

  if (systemicIssues.length > 0) {
    return NextResponse.json({ ...payload, systemicIssues }, { status: 503 });
  }

  await stampCronCompletion("cron:margin-guardrail");
  return NextResponse.json(payload);
}
