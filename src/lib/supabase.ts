// Supabase client. Created only if both env vars are present; otherwise the
// app runs in local-only mode (no login UI, localStorage as today).
//
// The anon key is PUBLIC by design — it is meant to ship in the browser bundle
// and is protected by Row Level Security (see supabase/schema.sql). This is
// unlike the Discogs credential, which must stay server-side.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

/** Whether cloud sync / login is configured for this build. */
export const cloudEnabled = supabase !== null;
