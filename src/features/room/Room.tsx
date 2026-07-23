// 청음장 컨테이너: 장면 + 스왑 패널을 조립한다. 방 구성 상태는 App이 소유하고
// props로 받는다. 여기서는 어떤 슬롯의 스왑 패널을 열지(activeSlot)만 관리.

import React from "react";
import type { RoomState, SlotId } from "../../types";
import { RoomScene } from "./RoomScene";
import { SwapPanel } from "./SwapPanel";

export function Room({
  room,
  onSetSlot,
  onClearSlot,
  onPlayTurntable,
}: {
  room: RoomState;
  onSetSlot: (slot: SlotId, objectId: string) => void;
  onClearSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
}) {
  const [activeSlot, setActiveSlot] = React.useState<SlotId | null>(null);
  return (
    <div className="room">
      <RoomScene
        room={room}
        activeSlot={activeSlot ?? undefined}
        onEditSlot={(slot) => setActiveSlot(slot)}
        onPlayTurntable={onPlayTurntable}
      />
      {activeSlot && (
        <SwapPanel
          slot={activeSlot}
          current={room.slots[activeSlot]}
          onPick={(objectId) => onSetSlot(activeSlot, objectId)}
          onClear={() => onClearSlot(activeSlot)}
          onClose={() => setActiveSlot(null)}
        />
      )}
    </div>
  );
}
