// Auth context: Google sign-in/out + the live session. When a session is
// present it spins up a SyncManager (pull → merge → push, then live sync).
// When cloud is not configured, everything here is an inert no-op and the app
// runs exactly as before (local-only).

import React from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, cloudEnabled } from "./supabase";
import { SyncManager } from "./sync";

interface AuthState {
  /** Whether login/sync is available in this build. */
  enabled: boolean;
  /** undefined = still resolving the initial session. */
  session: Session | null | undefined;
  email: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthState>({
  enabled: false,
  session: null,
  email: null,
  signInWithGoogle: async () => {},
  signOut: async () => {},
});

export function useAuth(): AuthState {
  return React.useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null | undefined>(
    cloudEnabled ? undefined : null,
  );
  const syncRef = React.useRef<SyncManager | null>(null);

  React.useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Start/stop the sync manager as the session comes and goes. Keyed on the
  // user id so we don't restart on mere token refreshes.
  const userId = session?.user?.id ?? null;
  const email = session?.user?.email ?? null;
  React.useEffect(() => {
    if (!userId) {
      syncRef.current?.stop();
      syncRef.current = null;
      return;
    }
    const mgr = new SyncManager(userId, email);
    syncRef.current = mgr;
    void mgr.start();
    return () => {
      mgr.stop();
      if (syncRef.current === mgr) syncRef.current = null;
    };
  }, [userId, email]);

  const signInWithGoogle = React.useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
  }, []);

  const signOut = React.useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  const value: AuthState = {
    enabled: cloudEnabled,
    session,
    email,
    signInWithGoogle,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
