const buckets = new Map();

/** Lightweight per-process rate limiter. Use a shared store (for example Redis) when running multiple API instances. */
const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 10, message = 'طلبات كثيرة جدًا. حاول مرة أخرى لاحقًا.' } = {}) => (req, res, next) => {
  const key = `${req.ip || req.socket?.remoteAddress || 'unknown'}:${req.baseUrl}${req.path}`;
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  res.setHeader('RateLimit-Limit', String(max));
  res.setHeader('RateLimit-Remaining', String(Math.max(0, max - bucket.count)));
  res.setHeader('RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));
  if (bucket.count > max) {
    return res.status(429).json({ success: false, message });
  }
  // Keep the map bounded in long-running processes.
  if (buckets.size > 10000) {
    for (const [bucketKey, value] of buckets) if (value.resetAt <= now) buckets.delete(bucketKey);
  }
  return next();
};

module.exports = rateLimit;
