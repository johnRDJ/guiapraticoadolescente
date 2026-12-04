// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only; registers nitro/vite itself and forwards the `nitro` options below),
//     VITE_* env injection, @ path alias, React/TanStack dedupe, error logger plugins, and
//     sandbox detection (port/host/strictPort).
// Never import nitro/vite here: the package already adds it, so a second nitro() plugin conflicts.
// Never set ssr.external or resolve.external. Never add compression plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Deploy target: Vercel. Nitro's `vercel` preset emits the Build Output API v3 layout in
  // `.vercel/output/` (static/ for assets, functions/__server.func for the SSR handler as a
  // Vercel Function). Inside Lovable's own build environment the package overrides this with
  // its cloudflare-module preset, so the Lovable preview keeps working.
  nitro: { preset: "vercel" },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
});
