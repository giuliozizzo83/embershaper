# EmberShaper

Scheda personaggio per D&D 5e in italiano: app web installabile (PWA) che gira su Cloudflare Workers, all'indirizzo embershaper.it.

## Requisiti

- Node.js 22 o superiore
- pnpm (la versione è fissata in `package.json`, campo `packageManager`)

## Comandi

```sh
pnpm install --frozen-lockfile   # installa le dipendenze
pnpm dev                         # anteprima di sviluppo su http://localhost:5173
pnpm build                       # crea la versione di produzione in dist/
pnpm start                       # prova in locale il Worker appena compilato
pnpm test:pwa                    # verifica service worker e funzionamento offline
pnpm deploy                      # compila e pubblica su Cloudflare (serve wrangler login)
```

## Pubblicazione

Il Worker su Cloudflare si chiama `embershaper` (vedi `vite.config.ts`) ed è collegato a questo repository con Workers Builds:

- comando di build: `pnpm run build`
- comando di deploy: `npx wrangler deploy`

Ogni push sul ramo `main` ricompila e pubblica il sito.

## Struttura

- `app/page.tsx`: interfaccia dell'app
- `app/*-rules.ts`, `app/*-engine.ts`, `app/data.ts`: regole di gioco e calcoli
- `app/*.generated.ts`: cataloghi di incantesimi e talenti, generati dagli script Python in `scripts/`
- `app/api/pdf/route.ts`: generazione della scheda in PDF
- `public/sw.js`, `scripts/generate-service-worker.mjs`: funzionamento offline
- `db/`, `drizzle/`: predisposizione per un database D1, al momento non usato

I personaggi vengono salvati nel browser di chi usa l'app (localStorage), non sul server.
