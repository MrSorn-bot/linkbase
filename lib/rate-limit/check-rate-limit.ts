import 'server-only';

import { connectDB } from '@/lib/db/connect';
import { RateLimitModel } from '@/lib/db/models/rate-limit';

const DUPLICATE_KEY = 11000;

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === DUPLICATE_KEY;
}

/**
 * Counts one hit for `key` and reports whether it is still within `limit` hits per
 * `windowSeconds`. Shared across server instances through MongoDB (security.md §3).
 * The TTL monitor runs about once a minute, so an expired window is also reset here.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<{ allowed: boolean }> {
  await connectDB();

  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

  async function hit() {
    // Start a fresh window if the old one has passed but the TTL monitor hasn't removed it yet.
    await RateLimitModel.deleteOne({ key, expiresAt: { $lte: now } });
    return RateLimitModel.findOneAndUpdate(
      { key },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, returnDocument: 'after', projection: { count: 1 } },
    ).lean();
  }

  let doc;
  try {
    doc = await hit();
  } catch (err) {
    // Two first hits raced on the upsert; the second one retries as a plain update.
    if (!isDuplicateKeyError(err)) throw err;
    doc = await hit();
  }

  return { allowed: (doc?.count ?? 0) <= limit };
}

/** Clears the counter for `key`, e.g. after a successful login. */
export async function resetRateLimit(key: string): Promise<void> {
  await connectDB();
  await RateLimitModel.deleteOne({ key });
}
