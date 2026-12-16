# Marcos MMSS

Order management and back-office system for a print/mold shop. Turborepo monorepo.

## Tech

- SvelteKit + Svelte 5 + TailwindCSS (frontend)
- AWS DynamoDB + S3 (backend)
- Auth0 (authentication)
- PostHog (analytics)
- TypeScript throughout

## Structure

- `apps/marcos` — SvelteKit backoffice app (deployed on Vercel)
- `apps/marcos-aws` — AWS CDK infrastructure
- `packages/marcos-core` — Core business logic and services
- `packages/marcos-contracts` — Shared domain types and repository DTOs (no dependencies)
- `packages/balerial-marcos-dynamo` — Marcos persistence adapters using DynamoDB Toolbox
- `packages/balerial-s3` — S3 utilities
- `packages/typescript-config` — Shared TypeScript config

## Package boundaries

The packages are isolated on purpose. Keep this dependency graph and don't add edges to it:

```
apps/marcos           ──▶ marcos-core, marcos-contracts
apps/marcos-aws       ──▶ marcos-core, AWS SDK / CDK
marcos-core           ──▶ marcos-contracts, balerial-marcos-dynamo, balerial-s3
marcos-contracts      ──▶ nothing
balerial-marcos-dynamo ──▶ marcos-contracts, DynamoDB Toolbox, AWS SDK (DynamoDB)
balerial-s3           ──▶ AWS SDK (S3)
```

- AWS and database libraries (`@aws-sdk/*`, any DB client) only live in `balerial-*` packages and `apps/marcos-aws`. Never add them to `marcos-core` or `apps/marcos`. The only AWS reference in core today is the type-only `@smithy/types` credentials type in `ICoreConfiguration`.
- `apps/marcos` depends on `marcos-core` and `marcos-contracts` only. It must never import `balerial-*` packages, AWS libraries, or any database adapter.
- `marcos-contracts` holds types only (domain types, enums, repository DTOs) and depends on nothing. Business logic stays in `marcos-core`. Import types from `@marcsimolduressonsardina/contracts`, never re-export them from core.
- `marcos-core` talks to storage only through the `balerial-*` APIs. Swapping the database or a DB library happens inside the `balerial-*` package, so core changes as little as possible.
- No cycles, including in tests: a package's tests can't import a package that depends on it, and relative imports into another package (`../../other-package/src/...`) aren't allowed.
- Before creating a package or adding a dependency between packages, show the resulting graph and get it agreed first.

## Layer responsibilities

Each rule lives in exactly one layer. Don't let a change spill across packages or layers.

- A repository owns the rules that protect its data: store scoping, soft-delete filtering, uniqueness (one customer per phone in a store, one price ID per type) and required fields. Every caller gets them just by using the repository, so never move them up into a service.
- A service owns business logic and orchestration across repositories. It doesn't repeat checks the repository already does, and it never goes around a repository to reach storage.
- Don't copy a check into a second layer "to be safe". If it's missing where it belongs, add it there.
- A migration or refactor keeps every rule in the package and layer where it was and keeps its behaviour. Port it one to one: same reads, same filters, same errors, same ordering. Don't also move logic between packages, move it between repository and service, or change behaviour (new write conditions, retries, different DynamoDB operations) in the same change. Propose those separately.
- If a rule needs something from a package it can't depend on, such as an error class from core, pass it in. Don't move the rule or add a dependency edge to get it.
- Keep a change to the packages and files the task names. If another package needs work, say so instead of doing it.

## DynamoDB Toolbox

All Marcos repositories use [DynamoDB Toolbox](https://www.dynamodbtoolbox.com/) in `packages/balerial-marcos-dynamo/src/`.

| Module                 | Repositories             |
| ---------------------- | ------------------------ |
| `calculated-item.ts`   | CalculatedItem           |
| `config.ts`            | Config                   |
| `customer.ts`          | Customer, PublicCustomer |
| `file.ts`              | File                     |
| `list-pricing.ts`      | ListPricing              |
| `order.ts`             | Order, PublicOrder       |
| `order-audit-trail.ts` | OrderAuditTrail          |
| `order-set.ts`         | OrderSet                 |

- Keep DTOs in `marcos-contracts` and repositories in `balerial-marcos-dynamo`.
- Define table keys and indexes for CDK and local seeding in `apps/marcos-aws/lib/database/*-table.ts`.
- Update `packages/marcos-core/docs/services.md` and this table when adding a repository.

## Commands

```bash
bun install           # Install dependencies
bun run dev           # Dev fully offline: Docker AWS Emulator + mock OIDC, seeded (see README)
bun run dev:down      # Stop the offline emulators (wipes local data)
bun run dev:aws       # Dev against real AWS + Auth0 (needs apps/marcos/.env)
bun run test          # marcos-core tests against the AWS Emulator (Docker)
bun run test:e2e      # apps/marcos Playwright e2e tests (Docker), see apps/marcos/e2e/README.md
bun run test:e2e:ui   # Same, in Playwright UI mode
bun run build         # Build all packages
bun run lint          # Lint with Oxlint (incl. .svelte <script> blocks)
bun run format        # Format with Oxfmt (.svelte via its bundled Prettier)
```

Use `bun run <script>` for package scripts. `bun build` (without `run`) invokes Bun's built-in bundler, not the Turborepo `build` task. `bun install` is the exception — it's a built-in Bun command.

## Conventions

- Package manager: bun (do not use npm, yarn, or pnpm)
- Node.js 22+
- Use `$env/static/private` and `$env/static/public` for env vars in SvelteKit (not process.env)
- Path alias `@/` maps to `src/lib/` in the marcos app
- Changelog entries in `apps/marcos/src/lib/data/changelog.ts` should be user-friendly and in Spanish
- UI text is in Spanish

## UI components

When building or editing UI, always reuse existing components from `src/lib/components/`. Never invent ad-hoc styles for borders, cards, or containers — use the `Box` component (`src/lib/components/generic/Box.svelte`) for card-like containers. Follow the patterns established in existing pages like `ErrorBox.svelte` for full-page centered layouts. Check existing components before writing custom markup.

## Server-side architecture (SvelteKit)

Services and config are injected via SvelteKit `locals` — do not instantiate them directly in server files.

- `locals.services` — `ServiceFactory` instance (lazy-initialized; access services via getters e.g. `locals.services.orderService`)
- `locals.config` — `ICoreConfiguration` with AWS/DB config
- `locals.user` — authenticated `AppUser` (may be undefined for public routes)
- `locals.trackingContext` — server-side tracking context

`ServiceFactory` lives in `packages/marcos-core/src/service/service-factory.ts`. It lazily creates service instances and handles dependency injection between them (e.g. `orderService` depends on `customerService`, `pricingService`, etc.).

## Tracking

Two separate tracking systems exist:

- **Client-side**: `Tracking` singleton from `@/shared/tracking` (`src/lib/shared/tracking/`). Uses `PostHogTracking` in production and `NoOpTracking` in dev/disabled mode. `NoOpTracking` only logs in the browser (guarded by `browser` from `$app/environment`).
- **Server-side**: `locals.trackingContext` injected via hooks, backed by `src/lib/server/shared/tracking/`.

## Feature flags

Feature flags are managed via PostHog. Two enums define them:

- **Server-side**: `ServerFeature` in `src/lib/server/shared/tracking/server.features.ts`
- **Client-side**: `ClientFeature` in `src/lib/shared/tracking/client.features.ts`

Feature flag checks should happen in SvelteKit hooks or load functions — not inside services like `AuthService`.

## Maintenance mode

Maintenance mode is controlled by the `MAINTENANCE_MODE` env var (set to `true` to enable). It is enforced via a dedicated SvelteKit handle (`maintenanceHandle` in `src/lib/server/shared/maintenance/`) that runs early in the hook sequence. When enabled, all requests (except `/maintenance` itself) are redirected to `/maintenance`. The maintenance page auto-refreshes every 30s via `invalidateAll()` so users are redirected back once the flag is disabled (requires redeployment to toggle).

## Hooks architecture

Request handling is composed via `sequence()` in `hooks.server.ts`. Each concern lives in its own module:

1. `ServerTracking.contextHandle` — injects `locals.trackingContext`
2. `maintenanceHandle` — `MAINTENANCE_MODE` env-var redirect to `/maintenance`
3. `authHandle` — Auth0 session handling
4. `getUserHandle` — populates `locals.user`, `locals.config`, `locals.services`
5. `apiAuthHandle` — API route authentication

New cross-cutting concerns should follow this pattern: create a handle in `src/lib/server/shared/` and add it to the sequence.
