// 발견(Discovery) bundles — editorial rows shown before any search.
//
// Each bundle is a fixed Discogs facet query (genre/style/decade/country).
// Discogs exposes no real popularity chart, so "유명한"/"많이 듣는" here means
// a curated facet, not a ranking. Copy stays plainspoken — no marketing tone.

import type { DiscoverParams } from "../../lib/discogs";

export interface DiscoveryBundle {
  id: string;
  title: string;
  copy: string;
  params: DiscoverParams;
}

export const DISCOVERY_BUNDLES: DiscoveryBundle[] = [
  {
    id: "soul-funk",
    title: "밤에 어울리는 소울·펑크",
    copy: "그루브가 도는 저녁을 위해.",
    params: { genre: "Funk / Soul" },
  },
  {
    id: "jazz-classics",
    title: "재즈, 한 장쯤 곁에 두면",
    copy: "오래 두고 듣게 되는 기둥 같은 음반들.",
    params: { genre: "Jazz", style: "Hard Bop" },
  },
  {
    id: "indie-rock",
    title: "작은 무대에서 시작한 소리",
    copy: "인디 록을 좋아한다면, 여기서부터.",
    params: { genre: "Rock", style: "Indie Rock" },
  },
  {
    id: "korea",
    title: "한국에서 눌러낸 음반",
    copy: "가까운 곳에서 발매·프레싱된 판들.",
    params: { country: "South Korea" },
  },
  {
    id: "this-year",
    title: "올해 갓 나온 새 음반",
    copy: "따끈하게 프레싱된 한 장.",
    params: { year: 2026 },
  },
];
