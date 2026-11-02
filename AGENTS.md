# AGENTS.md

Electron desktop app: React 18 renderer + Electron main process + local SQLite (better-sqlite3). Built with `electron-vite`. No backend service, no tests, no router.

## Commands

- `npm install` — `postinstall` runs `electron-builder install-app-deps`, which rebuilds `better-sqlite3` for Electron's ABI. If SQLite fails to load (`NODE_MODULE_VERSION` mismatch), rerun `npx electron-builder install-app-deps`.
- `npm run dev` — Electron window with Vite HMR.
- `npm run build` — bundles main/preload/renderer into `out/` (the `main` entry is `out/main/index.js`). It does **not** build an installer, despite the README; use `npx electron-builder` with `electron-builder.yml` for packaging.
- Typecheck (safe, no side effects):
  - `npx tsc -p tsconfig.node.json --noEmit --composite false` — main + preload, currently clean.
  - `npx tsc -p tsconfig.web.json --noEmit --composite false` — renderer; currently fails only on 5 pre-existing `TS6133` unused-symbol errors in `SupplierTable.tsx` and `OrderHistory.tsx`. Don't treat these as regressions.
- **Never run `npx tsc --build` / `tsc -b`**: both projects are `composite`, so it emits `.js`/`.d.ts` beside the sources and overwrites the hand-written `src/preload/index.d.ts`.
- There are no `lint`, `typecheck`, or `test` npm scripts. `eslint.config.mjs` exists but ESLint and its plugins are not installed. `.prettierrc.yaml` (single quotes, no semicolons, 100 cols) is only applied by the VS Code Prettier extension — match it manually.

## Architecture

- `src/main/` — Node/SQLite access and all `ipcMain.handle` registrations (`index.ts` wires everything; one module per domain).
- `src/preload/` — exposes the typed `window.api` via `contextBridge`. The renderer never imports Node/Electron modules or touches SQLite directly.
- `src/renderer/src/` — React UI. `window.api` types come from `preload/index.ts` (`CustomAPI`), so new preload methods are typed automatically.
- Adding an IPC endpoint always means two edits: the handler in `src/main/index.ts` and the wrapper method in `src/preload/index.ts`. Channel names follow `domain:action`.
- Navigation is not a router: `App.tsx` switches on a string `activeTab`, and the sidebar list is `NAV_ITEMS` in `components/Layout.tsx`. A new page must be added in both places. Tab ids are case-sensitive and inconsistent — the receive-stock tab id is `RecieveStock` (typo included).
- Several names are misspelled on disk: `pages/Pos&Search.tsx`, `pages/RecieveStock.tsx`, `components/RecieveStockPage/`. Match existing filenames rather than "fixing" them.
- State lives in Zustand stores under `src/renderer/src/stores/`: `cartStore` (in-memory cart), `recieveStockStore` (draft persisted to `localStorage` key `receive-stock-draft`), `toastStore`. Toast container is already mounted in `App.tsx`; emit notifications with the `toast.success/error/warning/info` helper.
- Styling is Tailwind v4 loaded through `@tailwindcss/vite` and `@import "tailwindcss"` in `assets/global.css`. There is no `tailwind.config.*`; don't add one. Receipt printing depends on the `@media print` rules in `global.css` and the single `#printable-receipt` element — keep both intact.
- Money is stored as SQLite `REAL` and rendered ad hoc with `toFixed(2)` plus a literal `$`. There is no currency/formatting utility to reuse.

## Database

- `src/main/database.ts` owns the schema and runs `CREATE TABLE IF NOT EXISTS` on every window creation. There is no migration framework; schema changes use hand-written idempotent guards (see the `PRAGMA table_info(products)` + `ALTER TABLE` block).
- When adding a column, update the `CREATE TABLE` (fresh installs) **and** add a guarded `ALTER TABLE` (existing databases).
- The database is `inventory.db` in Electron's `userData` directory, not in the repo. Dev and packaged builds on the same machine share that file; the live path is shown in the Settings page. Restore only accepts files that pass an integrity check and contain the inventory tables (`products`, `orders`, `order_items`), writes a safety backup, stages and re-validates a copy, atomically renames it over the live DB, then relaunches the app.
- Import `{ db }` from `./database`; never cache the connection in another module-level variable — `reopenDatabase()` replaces it (restore depends on this).
- Foreign keys are declared but never enforced (`PRAGMA foreign_keys` is never enabled). Integrity is enforced in TypeScript instead: products and suppliers are soft-deleted through the `archived` flag, so list queries must filter `archived = 0`; hard deletion is refused when order/purchase history exists. Categories are the exception — they are hard-deleted with no usage guard.
- Order and purchase line items snapshot product name/SKU/price, so history survives edits or archiving of the product.
- Stock only changes inside better-sqlite3 transactions: orders decrement and log an `OUT` stock movement, purchases increment and log `IN` (`stock_movements` is write-only today).
