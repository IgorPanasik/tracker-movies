import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// `npm run dev` проксирует API на прод: локальные Vercel Functions требуют VPN,
// потому что DNS отдаёт для TMDB адрес 127.0.0.1.
// В `vercel dev` переменная VERCEL=1, поэтому там прокси выключен и работают
// локальные функции.
const remoteApiProxy = process.env.VERCEL
  ? undefined
  : {
      "/api": {
        target: "https://tracker-movies.vercel.app",
        changeOrigin: true,
      },
      "/tmdb-img": {
        target: "https://tracker-movies.vercel.app",
        changeOrigin: true,
      },
    };

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [react(), tailwindcss()],
  server: {
    proxy: remoteApiProxy,
  },
});
