# AGENTS.md

pnpm + Turborepo monorepo:
- `apps/backend` — Fastify REST API, scrapers, cron jobs, queues/workers.
- `apps/frontend` — Vue 3 + Vite + Tailwind.
- `packages/types` — shared domain/API types, imported directly from TS source (`main: index.ts`, no build).
- `packages/testing` — shared test builders (`GameBuilder`, `GamePriceBuilder`, etc.).

## Setup

- Node >= 20 (CI uses 24); pnpm 12.14.0 via `packageManager`.
- `pnpm i`, then copy `.env.example` → `.env` in **both** `apps/backend` and `apps/frontend`.
- `pnpm docker:up` starts MySQL 8, Redis 8, and RabbitMQ (management UI on `:15672`). The MySQL init dump creates both `game_deal` and `game_deal_test`.
- Backend tests use `.env.test` and a real MySQL database at `localhost:3306/game_deal_test`; start Docker before testing. If the test DB is missing, recreate the MySQL container so `compose/mysql/dump.sql` runs again.
- There is no standalone migration command: `DatabaseService.connect()` runs all Kysely migrations automatically on app/test startup.
- Frontend env var is `VITE_SERVER_URL`. Backend needs `DB_*`, `REDIS_*`, `RABBITMQ_URL`, `JWT_SECRET`, etc.

## Commands

- Everything: `pnpm build`, `pnpm test`, `pnpm start:watch`.
- Backend dev: `pnpm start:backend:watch`; frontend dev: `pnpm start:frontend:watch`.
- Single backend test: `pnpm --filter backend test -- src/modules/.../thing.spec.ts` (the script already runs `jest --runInBand`).
- Single frontend test: `pnpm --filter frontend test -- src/components/NavBar.spec.ts`.
- Frontend typecheck: `pnpm --filter frontend type-check` (also part of `pnpm build:frontend`).
- Lint: root `pnpm lint` (ESLint across the repo, auto-fixes); `pnpm lint:backend` / `pnpm lint:frontend` and their `:fix` variants run each package's own `lint`/`lint:fix` script through Turbo.
- Coverage (what CI runs): `pnpm test:backend:cov`, `pnpm test:frontend:cov`.

## Backend wiring

- Entry point is `apps/backend/src/main.ts`. Controllers and cron jobs are registered manually there; adding one requires updating `main.ts`.
- DI uses tsyringe (`@singleton`/`@injectable`, `container.resolve`). Shared registrations live in `src/dependencies/dependency.container.ts`; tests load it via `testing/setup.ts`.
- Backend TS path aliases live only in `apps/backend/tsconfig.json`; `jest.config.ts` derives `moduleNameMapper` from it via `pathsToModuleNameMapper`.
- API docs are a static, hand-written spec at `src/modules/api/docs/swagger.yaml`; the build's `postbuild` copies it into `dist`. Update it when routes change.
- Database access is Kysely; migrations live in `src/modules/database/migrations`.
- Queue refactor is in progress: new RabbitMQ implementations are under `src/modules/queue/rabbitmq/`, while existing BullMQ queues and all workers still use BullMQ/Redis. Check the code, not just the README.

## Testing notes

- Backend Jest specs are colocated `*.spec.ts` and often hit real MySQL: they seed via `@packages/testing` builders and delete rows in `afterEach`. Keep tests isolated.
- Backend aliases include `@testing/*` (`apps/backend/testing`) and `@packages/*`; frontend Vitest runs in jsdom with setup in `apps/frontend/testing/setup.ts` (canvas/scroll mocks).
- Frontend specs are colocated `*.spec.ts`, excluded from `tsconfig.app.json`, and included by `tsconfig.vitest.json`.

## Conventions

- Conventional Commits are enforced by commitlint; the pre-commit hook runs ESLint on staged `ts/js/vue` files.
- ESLint enforces `simple-import-sort`. Follow `.editorconfig`: 2 spaces, LF, final newline.
