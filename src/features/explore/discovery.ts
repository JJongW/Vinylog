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
    id: "jazz-classics",
    title: "유명 재즈 명반",
    copy: "한 장쯤 곁에 두면 좋은 재즈의 기둥들.",
    params: { genre: "Jazz", style: "Hard Bop" },
  },
  {
    id: "indie-rock",
    title: "인디밴드를 좋아하신다면",
    copy: "작은 무대에서 시작한 소리.",
    params: { genre: "Rock", style: "Indie Rock" },
  },
  {
    id: "this-year",
    title: "올해 나온 음반",
    copy: "최근에 프레싱된 새 바이닐.",
    params: { year: 2026 },
  },
  {
    id: "korea",
    title: "한국에서 눌러낸 음반",
    copy: "국내에서 발매·프레싱된 판들.",
    params: { country: "South Korea" },
  },
  {
    id: "soul-funk",
    title: "밤에 어울리는 소울·펑크",
    copy: "그루브가 도는 저녁을 위해.",
    params: { genre: "Funk / Soul" },
  },
];
