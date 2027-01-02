// Closes the site's own database connections on purpose and checks that reads
// and saves go on. Run only against the isolated test database.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@/app/generated/prisma/client";
import { db } from "@/lib/db";
import { withReconnect } from "@/lib/db-reconnect";
import { saveAgencyInquiry } from "@/lib/agency/inquiries";
import { inquirySchema } from "@/lib/agency/inquiry-contract";
import { publishedCatalogueArtists } from "@/lib/agency/catalogue";
import { GET as HEALTH } from "@/app/api/health/route";

const url = new URL(process.env.DATABASE_URL || "");
const local = url.port === "55439" && url.pathname === "/agency_test";
const ci = process.env.CI === "true" && url.port === "5432" && url.pathname === "/brightears_ci";
if (url.hostname !== "127.0.0.1" || !(local || ci)) throw Error("Isolated agency test database required");
process.env.AGENCY_INQUIRY_TOKEN = "fixture-inquiry-token-with-at-least-32-characters";

const other = new PrismaClient({ datasourceUrl: `${url.href}${url.search ? "&" : "?"}connection_limit=1` });
/** Ends the site's connections: all of them, or the `most` oldest. */
async function close(most = 100) {
  const ended = await other.$queryRaw<unknown[]>`SELECT pg_terminate_backend(pid) FROM (SELECT pid FROM pg_stat_activity
    WHERE datname = current_database() AND usename = current_user AND pid <> pg_backend_pid() ORDER BY backend_start LIMIT ${most}) site`;
  assert.ok(ended.length, "no connection was closed");
  await new Promise(done => setTimeout(done, 30));
  return ended.length;
}
/** Opens several connections, each of which has only ever run a transaction. */
const open = (count: number) => Promise.all(Array.from({ length: count }, () => withReconnect(() => db.$transaction(tx => tx.$executeRaw`SELECT pg_sleep(0.05)`))));
const input = () => inquirySchema.parse({
  submissionKey: randomUUID(), locale: "en", source: "venues", website: "",
  brief: { occasion: "A regular venue programme", venue: "FIXTURE rooftop, Bangkok", date: "2026-10-01", time: "Fridays 19:00–23:00", guests: "100", sound: "Warm & relaxed", details: "Integration fixture. No send.", name: "Fixture Booker", email: "fixture@example.invalid" },
});
const closed = { code: "P1017" };

async function main() {
  try {
    await db.agencyInquiry.deleteMany();
    await db.opsStamp.upsert({ where: { key: "agency:inquiry-worker" }, update: { at: new Date() }, create: { key: "agency:inquiry-worker", at: new Date() } });

    // The fault itself. If this part fails after a Prisma update, Prisma has
    // repaired it and lib/db-reconnect.ts may no longer be needed.
    await db.$disconnect(); await open(1); await close();
    for (let i = 0; i < 4; i++) await assert.rejects(db.catalogueProfile.count(), closed);

    // One call through withReconnect repairs it for everything else too.
    await withReconnect(() => db.catalogueProfile.count());
    await db.catalogueProfile.count();

    for (const count of [1, 4]) for (const most of [1, 2, 100]) {
      await db.$disconnect(); await open(count); await close(most);
      await publishedCatalogueArtists();
      await open(count); await close(most);
      assert.equal(((await (await HEALTH()).json()) as { db: boolean }).db, true);
      await open(count); await close(most);
      const saved = await saveAgencyInquiry(input(), randomUUID());
      assert.equal(saved.duplicate, false);
    }
    assert.equal(await db.agencyInquiry.count(), 6);

    // Closed after the database saved and before it answered: the repeat
    // returns the first enquiry and nothing is stored twice.
    const same = input(), ip = randomUUID();
    let runs = 0;
    const answer = await withReconnect(async () => {
      const result = await saveAgencyInquiry(same, ip);
      if (!runs++) throw Object.assign(new Error("closed"), closed);
      return result;
    });
    assert.equal(answer.duplicate, true);
    assert.equal(await db.agencyInquiry.count(), 7);

    // Closed while the enquiry is being saved.
    await db.$disconnect();
    const lock = other.$transaction(async tx => { await tx.$executeRaw`SELECT pg_advisory_xact_lock(783441102)`; await new Promise(done => setTimeout(done, 300)); await tx.$queryRaw`SELECT count(pg_terminate_backend(pid))::int FROM pg_stat_activity WHERE datname = current_database() AND usename = current_user AND pid <> pg_backend_pid()`; });
    await new Promise(done => setTimeout(done, 100));
    await Promise.all([saveAgencyInquiry(input(), randomUUID()), lock]);
    assert.equal(await db.agencyInquiry.count(), 8);
    console.log("db-reconnect: PASS");
  } finally {
    await db.agencyInquiry.deleteMany();
    await db.$disconnect(); await other.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
