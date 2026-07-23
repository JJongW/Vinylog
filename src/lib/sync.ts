// Cloud sync: pull/push the user's snapshot to the Supabase `user_data` row,
// and a small manager that runs the first-login merge then debounce-pushes on
// every later store change. All of this is a no-op when not logged in.

import { supabase } from "./supabase";
import {
  applySnapshot,
  emitSnapshotApplied,
  getLocalSnapshot,
  mergeSnapshots,
  onStoreChange,
  type Snapshot,
} from "./snapshot";
import type { Curation, JournalEntry, LP, PaletteId } from "../types";

const TABLE = "user_data";

interface RemoteRow {
  collection: LP[] | null;
  wantlist: LP[] | null;
  journal: Record<string, JournalEntry> | null;
  curations: Curation[] | null;
  username: string | null;
  theme: string | null;
}

/** Fetch the user's snapshot from the cloud, or null if they have no row yet. */
export async function pullRemote(userId: string): Promise<Snapshot | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from(TABLE)
    .select("collection, wantlist, journal, curations, username, theme")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.warn("[sync] pull failed:", error.message);
    return null;
  }
  if (!data) return null;
  const row = data as RemoteRow;
  return {
    collection: row.collection ?? [],
    wantlist: row.wantlist ?? [],
    journal: row.journal ?? {},
    curations: row.curations ?? [],
    username: row.username,
    theme: (row.theme as PaletteId | null) ?? null,
    // The cloud `user_data` row has no `room` column yet (see supabase/schema.sql),
    // so remote room data doesn't exist to pull. mergeSnapshots prefers a
    // non-empty local room, so this only matters when local is also empty.
    room: { slots: {} },
  };
}

/** Upsert the user's snapshot into the cloud. `email` aids future portability. */
export async function pushRemote(
  userId: string,
  email: string | null,
  snap: Snapshot,
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from(TABLE).upsert(
    {
      user_id: userId,
      email,
      collection: snap.collection,
      wantlist: snap.wantlist,
      journal: snap.journal,
      curations: snap.curations,
      username: snap.username,
      theme: snap.theme,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) console.warn("[sync] push failed:", error.message);
}

/**
 * Sync manager for one logged-in session. Call start() right after sign-in:
 * it pulls the cloud row, merges local data into it (lose nothing), applies the
 * result locally, pushes it back, then debounce-pushes on every store change.
 * Call stop() on sign-out to detach listeners.
 */
export class SyncManager {
  private userId: string;
  private email: string | null;
  private off: (() => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private stopped = false;

  constructor(userId: string, email: string | null) {
    this.userId = userId;
    this.email = email;
  }

  async start(): Promise<void> {
    const local = getLocalSnapshot();
    const remote = await pullRemote(this.userId);
    if (this.stopped) return;

    const merged = remote ? mergeSnapshots(local, remote) : local;
    applySnapshot(merged);
    emitSnapshotApplied(); // let the React app reload from localStorage
    await pushRemote(this.userId, this.email, merged);

    // From now on, any local store change debounce-pushes the latest snapshot.
    this.off = onStoreChange(() => this.schedulePush());
    // Flush a final push when the tab is hidden/closed.
    this.onHide = this.onHide.bind(this);
    window.addEventListener("visibilitychange", this.onHide);
    window.addEventListener("pagehide", this.onHide);
  }

  private onHide(): void {
    if (document.visibilityState === "hidden") this.flush();
  }

  private schedulePush(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 1500);
  }

  private flush(): void {
    if (this.stopped) return;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    void pushRemote(this.userId, this.email, getLocalSnapshot());
  }

  stop(): void {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    this.off?.();
    this.off = null;
    window.removeEventListener("visibilitychange", this.onHide);
    window.removeEventListener("pagehide", this.onHide);
  }
}
