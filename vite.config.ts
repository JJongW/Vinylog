import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const UA = "Vinylog/0.1 +https://github.com/JJongW/Vinylog";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Read all env (incl. non-VITE_ secrets) for the dev-only Discogs proxy.
  // Credentials stay server-side — never exposed to the client bundle.
  // Supports either a personal token or app consumer key/secret.
  const env = loadEnv(mode, ".", "");
  const auth = env.DISCOGS_TOKEN
    ? `Discogs token=${env.DISCOGS_TOKEN}`
    : env.DISCOGS_CONSUMER_KEY && env.DISCOGS_CONSUMER_SECRET
      ? `Discogs key=${env.DISCOGS_CONSUMER_KEY}, secret=${env.DISCOGS_CONSUMER_SECRET}`
      : "";

  return {
    plugins: [react()],
    server: {
      // Dev mirror of the Vercel function at api/discogs/[...path].ts.
      // Client always calls /api/discogs/* so the same code works in prod.
      proxy: {
        "/api/discogs": {
          target: "https://api.discogs.com",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/discogs/, ""),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              proxyReq.setHeader("User-Agent", UA);
              if (auth) proxyReq.setHeader("Authorization", auth);
            });
          },
        },
        // MusicBrainz lookup (Discogs release → MBID) for Cover Art Archive
        // fallback. No auth; just the required unique User-Agent.
        "/api/musicbrainz": {
          target: "https://musicbrainz.org",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/musicbrainz/, ""),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              proxyReq.setHeader("User-Agent", UA);
            });
          },
        },
      },
    },
  };
});
