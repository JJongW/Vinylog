// 2.5D 청음장 장면(프레젠테이셔널). 슬롯별로 선택된 오브젝트 PNG를 배치한다.
// 자산(PNG)이 아직 없으면 onError로 이미지를 숨기고 라벨 칩 폴백을 보여준다.
// 벽 슬롯의 코드 렌더 포스터 갤러리와 턴테이블의 회전 레코드 오버레이도 여기서 그린다.

import React from "react";
import type { RoomObject, RoomState, SlotId } from "../../types";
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
        // 오브젝트가 자기 배치를 덮어쓸 수 있다(탁상 램프 vs 플로어 램프).
        const layout = { ...slot.layout, ...obj?.layout };
        return (
          <div
            key={slot.id}
            className={`room-slot ${obj && slot.id !== "wall" ? "has-shadow" : ""} ${activeSlot === slot.id ? "is-active" : ""}`}
            style={{
              left: layout.left,
              top: layout.top,
              width: layout.width,
              zIndex: layout.z,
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
              {obj?.posters ? (
                <RoomGallery posters={obj.posters} />
              ) : obj ? (
                <RoomObjImg src={obj.src} label={obj.label} />
              ) : (
                <span className="room-slot-empty">＋ {slot.label}</span>
              )}
            </button>
            {isTurntable && obj?.platter && (
              <span
                className="room-disc"
                aria-hidden="true"
                style={{
                  left: obj.platter.left,
                  top: obj.platter.top,
                  width: obj.platter.size,
                }}
              />
            )}
            {(isTurntable || obj) && (
              <button
                type="button"
                className="room-slot-edit"
                aria-label={isTurntable ? "턴테이블 바꾸기" : `${slot.label} 바꾸기`}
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

// 코드 렌더 포스터 갤러리(벽 슬롯). 이미지 에셋 없이 미니 포스터 3장을 그린다.
function RoomGallery({
  posters,
}: {
  posters: NonNullable<RoomObject["posters"]>;
}) {
  return (
    <div className="room-gallery">
      {posters.map((p, i) => (
        <div
          key={i}
          className="room-poster"
          style={{ background: p.bg, color: p.ink }}
        >
          <span className="room-poster-title">{p.title}</span>
          {p.sub && <span className="room-poster-sub">{p.sub}</span>}
        </div>
      ))}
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
