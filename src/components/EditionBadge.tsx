// Small pressing-edition tag (한정반 / 재발매 …). Hairline outline, no fill —
// limited editions get the wood accent to stand out a touch.

import type { Edition } from "../types";
import { EDITION_LABEL } from "../lib/discogs";

export function EditionBadge({ edition }: { edition?: Edition }) {
  if (!edition || edition === "standard") return null;
  return <span className={`edition-badge edition-${edition}`}>{EDITION_LABEL[edition]}</span>;
}
