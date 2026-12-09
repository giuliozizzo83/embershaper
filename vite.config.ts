import vinext from "vinext";
import { defineConfig } from "vite";

// Nome del Worker su Cloudflare: deve coincidere con quello creato nel pannello.
const WORKER_NAME = "embershaper";

export default defineConfig(async () => {
  // Niente richieste di rete per i metadati di anteprima e niente telemetria.
  process.env.CLOUDFLARE_CF_FETCH_ENABLED ??= "false";
  process.env.WRANGLER_SEND_METRICS ??= "false";
  process.env.WRANGLER_WRITE_LOGS ??= "false";

  // Wrangler legge le variabili sopra quando il plugin viene importato.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    plugins: [
      vinext(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        config: {
          name: WORKER_NAME,
          main: "vinext/server/fetch-handler",
          compatibility_flags: ["nodejs_compat"],
        },
      }),
    ],
  };
});
