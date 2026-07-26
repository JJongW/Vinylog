// 실사 사진 무대. 고정 비율(4:5) 스테이지를 뷰포트에 맞춰 스케일하고,
// 내부 오버레이는 스테이지 대비 %좌표로 절대 배치한다(Task 2~4).
import React from "react";
import type { LP, RoomState, SlotId } from "../../types";

export function PhotoStage({
  lps,
  room,
  onPick,
  onSetSlot,
  onClearSlot,
  onPlayTurntable,
}: {
  lps: LP[];
  room: RoomState;
  onPick: (lp: LP) => void;
  onSetSlot: (slot: SlotId, objectId: string) => void;
  onClearSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
}) {
  return (
    <div className="stage">
      <div className="stage-frame">
        <img
          className="stage-plate"
          src="/room/stage/plate.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
        />
        {/* Task 2: 교체 모형 슬롯 · Task 3: LP 책장 · Task 4: 도는 레코드 */}
      </div>
    </div>
  );
}
