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

// Build the upstream sub-path + query from req.query. On Vercel this function is
// reached via the vercel.json rewrite (/api/discogs/:path* → …/[...path]), which
// delivers the path segments in `req.query.path`; every other query key is the
// caller's own and must be forwarded. (Reading req.query instead of req.url keeps
// it correct regardless of how the rewrite presents the URL.)
function buildTarget(req: any, origin: string, prefix: string): string {
  const q = req.query || {};
  const raw = q[prefix];
  const segs = (Array.isArray(raw) ? raw : raw ? [raw] : [])
    .flatMap((s: string) => String(s).split("/"))
    .filter(Boolean);
  const sub = segs.length ? "/" + segs.join("/") : "";
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (k === prefix) continue;
    if (Array.isArray(v)) v.forEach((x) => search.append(k, String(x)));
    else if (v != null) search.append(k, String(v));
  }
  const qs = search.toString();
  return `${origin}${sub}${qs ? "?" + qs : ""}`;
}

export default async function handler(req: any, res: any) {
  const auth = authHeader();

  const target = buildTarget(req, "https://api.discogs.com", "path");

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
