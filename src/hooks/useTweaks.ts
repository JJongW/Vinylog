// useTweaks ─────────────────────────────────────────────────────────────────
// Single source of truth for live tweak values (palette, columns, vinyl speed…).
// setTweak persists via the prototype host (__edit_mode_set_keys → host rewrites
// the EDITMODE block on disk) and emits a same-window "tweakchange" event so
// in-page listeners can react. In a standalone build the postMessage is a no-op.

import React from "react";

export type SetTweak<T> = {
  (edits: Partial<T>): void;
  <K extends keyof T>(key: K, val: T[K]): void;
};

export function useTweaks<T extends Record<string, unknown>>(defaults: T): [T, SetTweak<T>] {
  const [values, setValues] = React.useState<T>(defaults);

  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback(
    (keyOrEdits: keyof T | Partial<T>, val?: unknown) => {
      const edits =
        typeof keyOrEdits === "object" && keyOrEdits !== null
          ? (keyOrEdits as Partial<T>)
          : ({ [keyOrEdits as keyof T]: val } as Partial<T>);
      setValues((prev) => ({ ...prev, ...edits }));
      window.parent.postMessage({ type: "__edit_mode_set_keys", edits }, "*");
      window.dispatchEvent(new CustomEvent("tweakchange", { detail: edits }));
    },
    [],
  ) as SetTweak<T>;

  return [values, setTweak];
}
