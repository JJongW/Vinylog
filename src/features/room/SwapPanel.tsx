// 한 슬롯의 오브젝트 옵션을 보여주고 선택으로 교체하는 패널(모달 시트).

import React from "react";
import type { RoomObject, SlotId } from "../../types";
import { SLOTS, objectsForSlot } from "../../data/roomCatalog";

export function SwapPanel({
  slot,
  options,
  label: labelProp,
  optional,
  current,
  onPick,
  onClear,
  onClose,
}: {
  slot: SlotId;
  options?: RoomObject[];
  /** 슬롯 라벨(스테이지 슬롯은 roomCatalog.SLOTS에 없으므로 명시 전달) */
  label?: string;
  /** 비울 수 있는가(스테이지 슬롯은 명시 전달) */
  optional?: boolean;
  current?: string;
  onPick: (objectId: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const meta = SLOTS.find((s) => s.id === slot);
  const label = labelProp ?? meta?.label ?? slot;
  const canClear = optional ?? meta?.optional ?? false;
  const opts = options ?? objectsForSlot(slot);
  return (
    <div className="swap-backdrop" onClick={onClose}>
      <div
        className="swap-panel"
        role="dialog"
        aria-label={`${label} 고르기`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="swap-head">
          <span className="swap-title">{label}</span>
          <button className="swap-close" aria-label="닫기" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="swap-grid">
          {canClear && (
            <button
              type="button"
              className={`swap-opt ${!current ? "is-current" : ""}`}
              onClick={() => {
                onClear();
                onClose();
              }}
            >
              <span className="swap-opt-empty">비우기</span>
              <span className="swap-opt-label">없음</span>
            </button>
          )}
          {opts.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`swap-opt ${current === o.id ? "is-current" : ""}`}
              onClick={() => {
                onPick(o.id);
                onClose();
              }}
            >
              <SwapThumb obj={o} />
              <span className="swap-opt-label">{o.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SwapThumb({ obj }: { obj: RoomObject }) {
  const [failed, setFailed] = React.useState(false);
  // 코드 렌더 포스터 갤러리(벽)는 이미지가 없으므로 미니 밴드로 미리보기.
  if (obj.posters) {
    return (
      <span className="swap-opt-band" aria-hidden="true">
        {obj.posters.map((p, i) => (
          <span key={i} style={{ background: p.bg }} />
        ))}
      </span>
    );
  }
  if (failed) return <span className="swap-opt-empty">{obj.label}</span>;
  return (
    <img
      className="swap-opt-img"
      src={obj.src}
      alt={obj.label}
      onError={() => setFailed(true)}
      draggable={false}
    />
  );
}
