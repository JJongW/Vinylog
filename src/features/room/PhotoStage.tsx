// 실사 사진 무대. 고정 비율(4:5) 스테이지를 뷰포트에 맞춰 스케일하고,
// 내부 오버레이는 스테이지 대비 %좌표로 절대 배치한다(Task 2~4).
import React from "react";
import type { LP, RoomState, SlotId } from "../../types";
import { STAGE_SLOTS, getObject, objectsForSlot, DEFAULT_STAGE } from "../../data/stageCatalog";
import { SwapPanel } from "./SwapPanel";
import { PhotoShelf } from "./PhotoShelf";
import { StageDisc } from "./StageDisc";
import { StageFrames } from "./StageFrames";
import { greeting } from "../../lib/journal";

export function PhotoStage({
  lps,
  room,
  userName = "익명",
  onPick,
  onSetSlot,
  onClearSlot,
  onPlayTurntable,
}: {
  lps: LP[];
  room: RoomState;
  userName?: string;
  onPick: (lp: LP) => void;
  onSetSlot: (slot: SlotId, objectId: string) => void;
  onClearSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
}) {
  const [activeSlot, setActiveSlot] = React.useState<SlotId | null>(null);
  const g = greeting();
  return (
    <div className="stage">
      <div className="stage-frame">
       <div className="stage-photo">
        <img
          className="stage-plate"
          src="/room/stage/plate.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
        />
        <StageFrames />
        <div className="stage-shelf-slot">
          <PhotoShelf lps={lps} onPick={onPick} />
        </div>
        {/* Task 4: 도는 레코드 */}
        {STAGE_SLOTS.map((slot) => {
          // room.slots[id]가 있어도 옛 room 카탈로그(예: turntable-classic)에서 온
          // 값일 수 있어 이 스테이지 카탈로그엔 없는 id일 수 있다 — 그 경우도 기본값으로.
          const savedId = room.slots[slot.id];
          const objId = (savedId && getObject(savedId)) ? savedId : DEFAULT_STAGE.slots[slot.id];
          const obj = objId ? getObject(objId) : undefined;
          const isTt = slot.id === "turntable";
          const layout = { ...slot.layout, ...obj?.layout };
          return (
            <div
              key={slot.id}
              className="stage-slot"
              style={{ left: layout.left, top: layout.top, width: layout.width, zIndex: layout.z }}
            >
              <button
                type="button"
                className="stage-slot-hit"
                aria-label={isTt ? "레코드 재생" : `${slot.label} 바꾸기`}
                onClick={() => (isTt ? onPlayTurntable() : setActiveSlot(slot.id))}
              >
                {obj && (
                  <img className="stage-obj-img" src={obj.src} alt={obj.label}
                       onError={(e) => ((e.target as HTMLImageElement).style.visibility = "hidden")}
                       draggable={false} />
                )}
              </button>
              {isTt && obj?.platter && (
                <StageDisc lp={lps[0]} platter={obj.platter} />
              )}
              {obj && (
                <button type="button" className="stage-slot-edit"
                        onClick={() => setActiveSlot(slot.id)}>바꾸기</button>
              )}
            </div>
          );
        })}
       </div>
       {/* 조용한 인사말 — 벽 빈 공간(프레임 기준이라 크롭돼도 항상 보임). 마케팅 헤드라인 아님 */}
       <div className="stage-greeting">
         <span className="stage-greeting-eyebrow">
           {userName}님의 책장 · {g.day}요일 {g.period}
         </span>
         <p className="stage-greeting-line">{g.message}</p>
       </div>
      </div>
      {activeSlot && (
        <SwapPanel
          slot={activeSlot}
          options={objectsForSlot(activeSlot)}
          label={STAGE_SLOTS.find((s) => s.id === activeSlot)?.label}
          optional
          current={room.slots[activeSlot]}
          onPick={(oid) => { onSetSlot(activeSlot, oid); setActiveSlot(null); }}
          onClear={() => { onClearSlot(activeSlot); setActiveSlot(null); }}
          onClose={() => setActiveSlot(null)}
        />
      )}
    </div>
  );
}
