// Vercel serverless proxy for the Discogs API.
//
// Why this exists:
//   - Discogs does not reliably send CORS headers, so the browser cannot call
//     it directly.
//   - The personal access token must stay server-side, never in the client
//     bundle.
//
// The client calls /api/discogs/<discogs-path>?<query>; this forwards to
// https://api.discogs.com/<discogs-path> with the token + a unique User-Agent
// (required by Discogs), and relays the JSON response.
//
// Set DISCOGS_TOKEN in the Vercel project env (and in .env.local for `vercel
// dev`). The plain `vite` dev server uses the equivalent proxy in vite.config.ts.
//
// Note: this file lives outside tsconfig's `include`, so it is built by Vercel,
// not by the app's `tsc`/`vite build`.

const UA = "Vinylog/0.1 +https://github.com/JJongW/Vinylog";

function authHeader(): string {
  const { DISCOGS_TOKEN, DISCOGS_CONSUMER_KEY, DISCOGS_CONSUMER_SECRET } =
    process.env;
  if (DISCOGS_TOKEN) return `Discogs token=${DISCOGS_TOKEN}`;
  if (DISCOGS_CONSUMER_KEY && DISCOGS_CONSUMER_SECRET)
    return `Discogs key=${DISCOGS_CONSUMER_KEY}, secret=${DISCOGS_CONSUMER_SECRET}`;
  return "";
}

export default async function handler(req: any, res: any) {
  const auth = authHeader();

  const incoming = new URL(req.url, "http://localhost");
  const path = incoming.pathname.replace(/^\/api\/discogs/, "");
  const target = `https://api.discogs.com${path}${incoming.search}`;

  try {
    const upstream = await fetch(target, {
      headers: {
        "User-Agent": UA,
        Accept: "application/json",
        ...(auth ? { Authorization: auth } : {}),
      },
    });

    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader(
      "content-type",
      upstream.headers.get("content-type") || "application/json",
    );
    // Surface Discogs rate-limit headers for debugging.
    for (const h of ["x-discogs-ratelimit", "x-discogs-ratelimit-remaining"]) {
      const v = upstream.headers.get(h);
      if (v) res.setHeader(h, v);
    }
    res.send(body);
  } catch (err) {
    res
      .status(502)
      .json({ error: "discogs_proxy_failed", detail: String(err) });
  }
}
