import React from "react";
import { Composition } from "remotion";
import { Promo, PROMO_DURATION, PROMO_FPS } from "./Promo";
import { SiteShort, SHORT_DURATION, SHORT_FPS } from "./SiteShort";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Real captured screens of vinylog.kr, shown as a browser session. */}
    <Composition
      id="VinylogSiteShort"
      component={SiteShort}
      durationInFrames={SHORT_DURATION}
      fps={SHORT_FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="VinylogPromoLandscape"
      component={Promo}
      durationInFrames={PROMO_DURATION}
      fps={PROMO_FPS}
      width={1920}
      height={1080}
      defaultProps={{ orientation: "landscape" as const }}
    />
    <Composition
      id="VinylogPromoPortrait"
      component={Promo}
      durationInFrames={PROMO_DURATION}
      fps={PROMO_FPS}
      width={1080}
      height={1920}
      defaultProps={{ orientation: "portrait" as const }}
    />
  </>
);
