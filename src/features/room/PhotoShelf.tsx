// 실사 무대의 레코드 줄 — 나무 프레임 없이 스파인만 가로로. 넘치면 가로 스크롤.
// 클릭 → onPick → 기존 Detail 슬라이드아웃(시그니처).
import React from "react";
import type { LP } from "../../types";
import { Spine } from "../shelf/Shelf";

export function stageShelfLps(lps: LP[], max = 30): LP[] {
  return lps.slice(0, max);
}

export function PhotoShelf({ lps, onPick }: { lps: LP[]; onPick: (lp: LP) => void }) {
  const [focused, setFocused] = React.useState<LP | null>(null);
  const shown = stageShelfLps(lps);
  return (
    <div className="stage-shelf" role="list">
      {shown.map((lp) => (
        <Spine
          key={lp.id}
          lp={lp}
          onClick={() => onPick(lp)}
          isSelected={focused?.id === lp.id}
          onHover={setFocused}
        />
      ))}
    </div>
  );
}
