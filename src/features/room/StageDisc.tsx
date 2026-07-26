// 턴테이블 플래터 위 회전 레코드 — 라벨은 현재/최근 LP 커버, 상시 느린 회전.
import React from "react";
import type { LP } from "../../types";

export function StageDisc({
  lp,
  platter,
}: {
  lp?: LP;
  platter: { left: string; top: string; size: string };
}) {
  return (
    <span
      className="stage-disc"
      aria-hidden="true"
      style={{ left: platter.left, top: platter.top, width: platter.size }}
    >
      <span
        className="stage-disc-label"
        style={
          lp?.coverImage
            ? { backgroundImage: `url(${lp.coverImage})` }
            : { background: lp?.spineColor || "var(--wood-1)" }
        }
      />
    </span>
  );
}
