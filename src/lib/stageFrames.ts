// 벽 액자(wallpaper) 사진 저장 — 액자 3개에 사용자가 올린 사진을 담는다.
// 업로드 시 캔버스로 자동 축소(최대 변 ~800px, JPEG)해 localStorage 용량을 아낀다.
// 클라우드 동기화(snapshot.ts) 제외: 액자 사진은 큰 base64 blob이라 동기화 스냅샷을
// 부풀리므로 의도적으로 기기-로컬로 둔다(로그인/기기 전환 시 따라오지 않음).

const KEY = "lp-stage-frames-v1";
const COUNT = 3;

export function getFrames(): (string | null)[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        return Array.from({ length: COUNT }, (_, i) => arr[i] ?? null);
      }
    }
  } catch {
    /* ignore */
  }
  return Array.from({ length: COUNT }, () => null);
}

export function setFrame(i: number, dataUrl: string | null): (string | null)[] {
  const arr = getFrames();
  arr[i] = dataUrl;
  try {
    localStorage.setItem(KEY, JSON.stringify(arr));
  } catch {
    /* quota — ignore */
  }
  return arr;
}

/** 업로드 파일 → 자동 축소된 JPEG data URL(최대 변 max px). */
export function fileToResizedDataUrl(file: File, max = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("no canvas ctx"));
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image load failed"));
    };
    img.src = url;
  });
}
