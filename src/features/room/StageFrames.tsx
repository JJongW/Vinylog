// 벽 액자(wallpaper) 3개 — 클릭하면 사진을 올려 액자 안에 채운다(자동 리사이즈).
// 좌표는 back_clear_final의 액자 내부(%). 오버레이라 .stage-photo 안에 들어간다.
import React from "react";
import { getFrames, setFrame, fileToResizedDataUrl } from "../../lib/stageFrames";

// 액자 내부 사각형(% of 사진 레이어). 스크린샷으로 미세조정.
const FRAME_RECTS = [
  { left: "32%", top: "19.5%", width: "9%", height: "19%" },
  { left: "46%", top: "19.5%", width: "9.2%", height: "19%" },
  { left: "60.2%", top: "19.5%", width: "9.2%", height: "19%" },
];

export function StageFrames() {
  const [frames, setFrames] = React.useState<(string | null)[]>(getFrames);
  const [busy, setBusy] = React.useState<number | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const targetRef = React.useRef<number>(0);

  const pick = (i: number) => {
    targetRef.current = i;
    fileRef.current?.click();
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 같은 파일 다시 선택 가능하게
    if (!file) return;
    const i = targetRef.current;
    setBusy(i);
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      setFrames(setFrame(i, dataUrl));
    } catch {
      /* ignore bad file */
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      {FRAME_RECTS.map((rect, i) => (
        <button
          key={i}
          type="button"
          className="stage-frame-slot"
          style={rect}
          onClick={() => pick(i)}
          aria-label={frames[i] ? "액자 사진 바꾸기" : "액자에 사진 넣기"}
        >
          {frames[i] ? (
            <img className="stage-frame-photo" src={frames[i]!} alt="" draggable={false} />
          ) : (
            <span className="stage-frame-add">{busy === i ? "…" : "＋ 사진"}</span>
          )}
        </button>
      ))}
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={onFile}
        style={{ display: "none" }}
      />
    </>
  );
}
