// Small in-memory limiter. Good enough for one workshop's form; on serverless each
// instance has its own memory, so it slows bots without being airtight.
const hits = new Map<string, number[]>();

export function tooMany(key: string, max = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}
