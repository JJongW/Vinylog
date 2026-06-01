// Cover Art Archive (CAA) fallback cover lookup.
//
// CAA is keyed by MusicBrainz MBID, not Discogs id, so we first ask MusicBrainz
// which release is linked to a given Discogs release, then build the CAA URL.
// Used only when a Discogs release has no cover image of its own.

const MB = "/api/musicbrainz";

interface MbUrlRelations {
  relations?: { "target-type"?: string; release?: { id?: string } }[];
}

/** Find the MusicBrainz release MBID linked to a Discogs release id. */
export async function discogsReleaseToMbid(discogsId: number): Promise<string | undefined> {
  const resource = `https://www.discogs.com/release/${discogsId}`;
  const url = `${MB}/ws/2/url?resource=${encodeURIComponent(resource)}&inc=release-rels&fmt=json`;
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return undefined;
    const data = (await res.json()) as MbUrlRelations;
    const rel = (data.relations || []).find(
      (r) => r["target-type"] === "release" && r.release?.id,
    );
    return rel?.release?.id;
  } catch {
    return undefined;
  }
}

/** CAA front-cover URL (redirects to archive.org). 250 | 500 | 1200 px. */
export function caaFrontUrl(mbid: string, size: 250 | 500 | 1200 = 500): string {
  return `https://coverartarchive.org/release/${mbid}/front-${size}`;
}

/**
 * Best-effort fallback cover for a Discogs release with no art of its own.
 * Returns a CAA front-cover URL, or undefined if no MusicBrainz link exists.
 * The URL may still 404 if CAA has no art — render it in an <img> with an
 * onError fallback (see Cover).
 */
export async function fallbackCoverImage(discogsId: number): Promise<string | undefined> {
  const mbid = await discogsReleaseToMbid(discogsId);
  return mbid ? caaFrontUrl(mbid, 500) : undefined;
}
