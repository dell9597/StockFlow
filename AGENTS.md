# StockFlow project context

Use this file to resume work across chats. Start with the requested phase or feature. Inspect its entry point, direct callers and relevant tests. Use a scoped Git status or search to catch local edits; expand the search when those files contradict this summary or a dependency crosses the boundary.

## Last verified milestone

Phase 08 connected the frontend to PostgreSQL-backed REST endpoints. Verification covered 18 live browser workflows across desktop, tablet and mobile, 14 Vitest tests, typecheck, lint and the production build. Production pages and the disabled API gate were checked on 2026-12-08. HTTP integration tests exercise all five services on PostgreSQL, including concurrent checkout and cancellation. Test access requires server-side credentials and an existing employee. Production disables all API routes until authentication is implemented.

Products, cart, Dashboard, Categories, Orders and Inventory use TanStack Query and same-origin HTTP. Start at docs/frontend-integration.md for test browser access and reproducible E2E setup. The six-model PostgreSQL design, migration and development seed are in `prisma/`. Start database work at `docs/database-erd.md`. The single warehouse deducts stock on order creation and restores it once on cancellation before payment. Authentication and deployment are future work. Exclude demo fixtures and browser data from production imports.

## Where to start

| Task                                           | Open first                                                                                                                                                     |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Products CRUD, validation, table or filters    | `src/features/products/types.ts` for ProductRepository and validation; `src/features/products/products.tsx` composes the REST adapter, query state and dialogs |
| Dashboard layout or KPI/chart/report UI        | `src/app/page.tsx`, then the relevant component in `src/features/dashboard/`                                                                                   |
| Dashboard data, filters or API integration     | `src/features/dashboard/types.ts` for the contract, `dashboard.tsx` in the same folder for the query and URL range, `api.ts` for REST report assembly          |
| Sidebar, mobile navigation or new module route | `src/lib/modules.ts`, `src/components/layout/app-shell.tsx`, `src/app/[module]/page.tsx`                                                                       |
| Shared visual controls and states              | `src/components/ui/`, `src/components/states/`, `src/app/globals.css`                                                                                          |
| Backend API and database                       | `docs/api.md`, `src/server/`, `.env.example` and `tests/api/integration.mjs`                                                                                   |
| Test or dependency work                        | `package.json`, then the matching test in `tests/` or `tests/e2e/`; installation and local commands are in `README.md`                                         |

## Decisions to carry forward

The root layout owns QueryClient and CartProvider across route transitions. For cart ownership, selectors, query-key families and draft persistence, start with `docs/state-management.md`, `src/features/cart/cart-store.ts` and `src/lib/query-keys.ts`. Changing the catalog adapter must cover the cart price lookup as well as Products.

- Next.js App Router, strict TypeScript, Tailwind and shadcn/ui. Use TanStack Query for server state, URL parameters for shareable filters and local state for component interactions. Reserve Zustand for shared client state.
- Dashboard periods are 7, 30 and 90 days. Demo currency is THB, stored in satang. Paid orders feed revenue and rankings; order count includes every status. Stock indicators are end-date snapshots. Confirm production semantics before implementing persistence.
- Keep database access on the server. Future order creation and stock deduction must share a transaction. Clarify missing database, authorization or business rules before implementing them.
- At each phase, inspect affected files, name planned edits, implement, run typecheck, lint and relevant tests, and report verification. For responsive UI changes use the existing Playwright desktop, tablet and mobile projects against a fresh production build.

## Keep this handoff current

After a verified phase or a material change to routes, contracts or architecture, update the affected row or milestone here in the same change. Record the scope verified and unresolved decisions. Keep implementation details in source and operational commands in the README. Exclude credentials and private environment values.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
