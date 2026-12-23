// api/reviews.js: stores and returns traveller reviews (Vercel serverless function).
//
//   GET  /api/reviews  returns the newest reviews as JSON (newest first).
//   POST /api/reviews  saves one review and returns it. It shows on the site straight away (no approval step).
//
// Reviews are kept in a free Upstash Redis database that you connect to the Vercel project once
// (Vercel dashboard > Storage / Marketplace > Upstash Redis > Connect to this project, then redeploy).
// That adds the two settings read below. Until then this returns 503 and the website falls back to WhatsApp.
//
// Built-in protection (nothing is moderated, so these matter):
//   - name, trip, rating and text are checked again here, not only in the browser
//   - text with links is refused (the usual spam)
//   - one address can send 3 reviews an hour
//   - only the newest 200 reviews are kept
// To delete a review: open the database in the Upstash console and remove it from the list "reviews:v1".

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const LIST = "reviews:v1";
const KEEP = 200;
const SHOW = 100;
const PER_HOUR = 3;

async function redis(...command) {
  const response = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command)
  });
  if (!response.ok) throw new Error(`redis ${response.status}`);
  return (await response.json()).result;
}

// Removes control characters and squeezes spaces; keeps line breaks out of names.
const clean = (value, max, keepBreaks = false) => {
  let text = String(value == null ? "" : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  text = keepBreaks ? text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : text.replace(/\s+/g, " ");
  return text.trim().slice(0, max);
};
const hasLink = (text) => /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|in|io|co|me|ru|xyz|top|info|biz)\b)/i.test(text);

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const send = (status, body) => { res.statusCode = status; res.end(JSON.stringify(body)); };

  if (!URL_ || !TOKEN) return send(503, { error: "not-configured" });

  try {
    if (req.method === "GET") {
      const rows = await redis("LRANGE", LIST, "0", String(SHOW - 1));
      const reviews = (rows || []).map((row) => { try { return JSON.parse(row); } catch (error) { return null; } }).filter(Boolean);
      res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=60");
      return send(200, reviews);
    }

    if (req.method === "POST") {
      let body = req.body;
      if (typeof body === "string") { try { body = JSON.parse(body); } catch (error) { body = null; } }
      if (!body || typeof body !== "object") return send(400, { error: "bad-request" });

      const name = clean(body.name, 60);
      const trip = clean(body.trip, 80);
      const text = clean(body.text, 600, true);
      const rating = Number(body.rating);
      if (name.length < 2) return send(400, { error: "name" });
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return send(400, { error: "rating" });
      if (text.length < 20) return send(400, { error: "text" });
      if (hasLink(name) || hasLink(trip) || hasLink(text)) return send(400, { error: "links" });

      const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
      const key = `rl:${forwarded || "unknown"}`;
      const count = await redis("INCR", key);
      if (count === 1) await redis("EXPIRE", key, "3600");
      if (count > PER_HOUR) return send(429, { error: "slow-down" });

      const review = { name, trip, rating, text, approved: true, ts: Date.now() };
      await redis("LPUSH", LIST, JSON.stringify(review));
      await redis("LTRIM", LIST, "0", String(KEEP - 1));
      return send(201, { review });
    }

    res.setHeader("Allow", "GET, POST");
    return send(405, { error: "method" });
  } catch (error) {
    return send(502, { error: "store" });
  }
};
