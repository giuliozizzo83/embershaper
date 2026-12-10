// Permette a Node di caricare i moduli TypeScript dell'app importati senza
// estensione (es. "./official-options"), come fa Vite durante la build.
import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(`
      import { existsSync } from "node:fs";
      import { fileURLToPath } from "node:url";
      export async function resolve(specifier, context, next) {
        if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\\.[cm]?[jt]sx?$/.test(specifier) && context.parentURL) {
          for (const ext of [".ts", ".tsx"]) {
            const url = new URL(specifier + ext, context.parentURL);
            if (existsSync(fileURLToPath(url))) return next(url.href, context);
          }
        }
        return next(specifier, context);
      }
    `),
);
