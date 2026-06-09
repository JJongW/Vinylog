// Font loading. Instrument Serif (the Vinylog wordmark) via @remotion/google-fonts;
// Pretendard (everything else) via the public CDN, gated behind delayRender so a
// render never captures a frame before the typeface is ready.

import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { useState, useEffect } from "react";
import { continueRender, delayRender } from "remotion";

export const SERIF = loadInstrumentSerif().fontFamily;
export const SANS =
  "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif";

const PRETENDARD_CSS =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css";

/** Inject Pretendard and hold the render until web fonts have settled. */
export function useBrandFonts(): void {
  const [handle] = useState(() => delayRender("pretendard"));
  useEffect(() => {
    const id = "pretendard-css";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = PRETENDARD_CSS;
      document.head.appendChild(link);
    }
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    document.fonts.ready.then(finish);
    // Safety net: never block a render indefinitely on a flaky CDN.
    const t = setTimeout(finish, 4000);
    return () => clearTimeout(t);
  }, [handle]);
}
