// Vercel serverless proxy for the MusicBrainz API.
//
// Used to map a Discogs release → MusicBrainz release MBID, which then keys
// into the Cover Art Archive for a fallback cover image. MusicBrainz requires
// a descriptive User-Agent and rate-limits to ~1 req/sec, so calls go through
// here (the browser can't set User-Agent) and stay sparse (one per detail/add).
//
// No credentials needed. Lives outside tsconfig's `include` (built by Vercel).

const UA = "Vinylog/0.1 +https://github.com/JJongW/Vinylog";

export default async function handler(req: any, res: any) {
  const incoming = new URL(req.url, "http://localhost");
  const path = incoming.pathname.replace(/^\/api\/musicbrainz/, "");
  const target = `https://musicbrainz.org${path}${incoming.search}`;

  try {
    const upstream = await fetch(target, {
      headers: { "User-Agent": UA, Accept: "application/json" },
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader("content-type", upstream.headers.get("content-type") || "application/json");
    res.send(body);
  } catch (err) {
    res.status(502).json({ error: "musicbrainz_proxy_failed", detail: String(err) });
  }
}
