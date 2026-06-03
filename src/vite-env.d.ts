/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL (public). Absent → local-only mode, no login. */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase anon/public key (safe to ship; protected by Row Level Security). */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
