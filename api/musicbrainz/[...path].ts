// Vercel serverless proxy for the MusicBrainz API.
//
// Used to map a Discogs release → MusicBrainz release MBID, which then keys
// into the Cover Art Archive for a fallback cover image. MusicBrainz requires
// a descriptive User-Agent and rate-limits to ~1 req/sec, so calls go through
// here (the browser can't set User-Agent) and stay sparse (one per detail/add).
//
// No credentials needed. Lives outside tsconfig's `include` (built by Vercel).

const UA = "Vinylog/0.1 +https://github.com/JJongW/Vinylog";

// See api/discogs for why we read req.query (the vercel.json rewrite delivers the
// path segments in req.query.path; other keys are the caller's query).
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
  const target = buildTarget(req, "https://musicbrainz.org", "path");

  try {
    const upstream = await fetch(target, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader(
      "content-type",
      upstream.headers.get("content-type") || "application/json",
    );
    res.send(body);
  } catch (err) {
    res
      .status(502)
      .json({ error: "musicbrainz_proxy_failed", detail: String(err) });
  }
}
