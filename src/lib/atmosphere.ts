// 방 구성 → 앱 전체 팔레트(Palette) 산출. v1은 선택된 오브젝트들의 value(어둠→밝음)
// 평균으로 베이스 wood 팔레트를 고르고, 조명(또는 임의) accent를 앱 accent로 쓴다.
// warmth는 데이터로 보존하되 v1 파생에선 예약(스펙 §11: 합성 알고리즘 확정 항목).

import type { Palette, RoomState } from "../types";
import { PALETTES } from "../theme/palettes";
import { getObject } from "../data/roomCatalog";

export function deriveAtmosphere(room: RoomState): Palette {
  const objs = Object.values(room.slots)
    .map((id) => (id ? getObject(id) : undefined))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  const values = objs
    .map((o) => o.atmosphere.value)
    .filter((v): v is number => typeof v === "number");
  const avgValue = values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : 0;

  const baseId =
    avgValue >= 0.25 ? "oak" : avgValue <= -0.25 ? "midnight" : "walnut";
  const base = PALETTES[baseId];

  const lightingAccent = room.slots.lighting
    ? getObject(room.slots.lighting)?.atmosphere.accent
    : undefined;
  const anyAccent = objs.find((o) => o.atmosphere.accent)?.atmosphere.accent;
  const accent = lightingAccent || anyAccent || base.accent;

  return { ...base, accent };
}
