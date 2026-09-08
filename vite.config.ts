import { sites } from "@openai/sites-vite-plugin";
import tailwindcss from "@tailwindcss/postcss";
import vinext from "vinext";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import hostingConfig from "./.openai/hosting.json" with { type: "json" };

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID = "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

// Cloudflare Workers is the default target. Nitro takes over for Vercel and the
// other platforms it presets, which Vercel's build container signals via VERCEL.
const useNitro = Boolean(process.env.VERCEL || process.env.NITRO_PRESET);

const localBindingConfig = {
  main: "vinext/server/fetch-handler",
  compatibility_date: "2026-08-08",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Nitro's build environment does not resolve the `style` export condition, so
  // postcss-import cannot find the bare `tailwindcss` / `shadcn` CSS entries.
  const cssImportAliases: Record<string, string> = useNitro
    ? {
        tailwindcss: fileURLToPath(
          new URL("./node_modules/tailwindcss/index.css", import.meta.url),
        ),
        "shadcn/tailwind.css": fileURLToPath(
          new URL("./node_modules/shadcn/dist/tailwind.css", import.meta.url),
        ),
      }
    : {};

  const platformPlugins = useNitro
    ? [(await import("nitro/vite")).nitro()]
    : [
        // Wrangler snapshots its log path while the Cloudflare plugin is imported.
        (await import("@cloudflare/vite-plugin")).cloudflare({
          viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
          config: localBindingConfig,
        }),
      ];

  return {
    css: { postcss: { plugins: [tailwindcss()] } },
    server: isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined,
    resolve: { alias: cssImportAliases },
    plugins: [vinext(), sites(), ...platformPlugins],
  };
});
