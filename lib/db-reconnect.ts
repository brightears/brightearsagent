import { db } from "@/lib/db";

/** Well above the number of connections one server keeps open. */
const MAX_DEAD_CONNECTIONS = 40;

/** P1017: found closed. 57P01: the database ended it while a raw statement was running. */
function connectionClosed(error: unknown): boolean {
  const { code, meta } = (error ?? {}) as { code?: unknown; meta?: { code?: unknown } | null };
  return code === "P1017" || (code === "P2010" && meta?.code === "57P01");
}

/**
 * Runs database work again when it met a connection the database had closed.
 *
 * Prisma 6 keeps such a connection when the statement was new to it, and then
 * answers P1017 "Server has closed the connection" every time the statement
 * comes back to it. Opening a transaction does make Prisma drop it, so an
 * empty one goes before each new attempt. Healthy connections are not touched,
 * and every other error, a database that is down included, is passed on at once.
 *
 * Only for work that may run twice: reads, and saves that recognise a repeat.
 * The connection can close after the database has saved and before it answers.
 */
export async function withReconnect<T>(work: () => Promise<T>): Promise<T> {
  for (let dead = 0; ; dead++) {
    try { return await work(); }
    catch (error) {
      if (!connectionClosed(error) || dead >= MAX_DEAD_CONNECTIONS) throw error;
      await db.$transaction(async () => {}).catch(() => undefined);
    }
  }
}
