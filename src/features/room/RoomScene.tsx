// 2.5D 청음장 장면(프레젠테이셔널). 슬롯별로 선택된 오브젝트 PNG를 배치한다.
// 자산(PNG)이 아직 없으면 onError로 이미지를 숨기고 라벨 칩 폴백을 보여준다.

import React from "react";
import type { RoomState, SlotId } from "../../types";
import { SLOTS, getObject } from "../../data/roomCatalog";

export function RoomScene({
  room,
  onEditSlot,
  onPlayTurntable,
  activeSlot,
}: {
  room: RoomState;
  onEditSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
  activeSlot?: SlotId;
}) {
  return (
    <div className="room-scene">
      {SLOTS.map((slot) => {
        const objId = room.slots[slot.id];
        const obj = objId ? getObject(objId) : undefined;
        const isTurntable = slot.id === "turntable";
        return (
          <div
            key={slot.id}
            className={`room-slot ${activeSlot === slot.id ? "is-active" : ""}`}
            style={{
              left: slot.layout.left,
              top: slot.layout.top,
              width: slot.layout.width,
              zIndex: slot.layout.z,
            }}
          >
            <button
              type="button"
              className="room-slot-hit"
              aria-label={
                isTurntable
                  ? "레코드 재생"
                  : `${slot.label} 바꾸기`
              }
              onClick={() =>
                isTurntable ? onPlayTurntable() : onEditSlot(slot.id)
              }
            >
              {obj ? (
                <RoomObjImg src={obj.src} label={obj.label} />
              ) : (
                <span className="room-slot-empty">＋ {slot.label}</span>
              )}
            </button>
            {!isTurntable && obj && (
              <button
                type="button"
                className="room-slot-edit"
                aria-label={`${slot.label} 바꾸기`}
                onClick={() => onEditSlot(slot.id)}
              >
                바꾸기
              </button>
            )}
            {isTurntable && (
              <button
                type="button"
                className="room-slot-edit"
                aria-label="턴테이블 바꾸기"
                onClick={() => onEditSlot(slot.id)}
              >
                바꾸기
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// 자산 부재 시 라벨 칩으로 폴백.
function RoomObjImg({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = React.useState(false);
  if (failed) return <span className="room-slot-fallback">{label}</span>;
  return (
    <img
      className="room-obj-img"
      src={src}
      alt={label}
      onError={() => setFailed(true)}
      draggable={false}
    />
  );
}
