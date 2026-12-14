# Marcos MMSS - Order Management System

A comprehensive **Order Management and Back-Office Administration System** for a print/mold shop business. Built as a monorepo using Turborepo, it provides a modern web interface for managing orders, customers, and pricing.

## Features

- **Order Management**: Create, track, and manage orders with custom pricing calculations
- **Dynamic Pricing**: Mold pricing, list pricing, discounts, and multi-dimensional calculations
- **Customer Database**: Contact management and order history tracking
- **File Management**: S3-integrated file uploads, with images optimized in the browser before upload
- **Public Order Tracking**: External interface with QR code support
- **Multi-Store Support**: Manage multiple store locations

## Tech Stack

**Frontend**

- [SvelteKit](https://kit.svelte.dev/) - Full-stack framework
- [Svelte 5](https://svelte.dev/) - Reactive UI components
- [TailwindCSS](https://tailwindcss.com/) - Utility-first CSS
- [Bits UI](https://bits-ui.com/) - Component library

**Backend & Infrastructure**

- [AWS CDK](https://aws.amazon.com/cdk/) - Infrastructure as Code
- [DynamoDB](https://aws.amazon.com/dynamodb/) - NoSQL database
- [S3](https://aws.amazon.com/s3/) - File storage
- [Auth0](https://auth0.com/) - Authentication

**Analytics**

- [PostHog](https://posthog.com/) - Product analytics and user behavior tracking

**Build Tools**

- [Turborepo](https://turbo.build/) - Monorepo task runner
- [Bun](https://bun.sh/) - Package manager
- [TypeScript](https://www.typescriptlang.org/) - Type safety

## Project Structure

```
balerial/
├── apps/
│   ├── marcos/                 # SvelteKit backoffice application
│   │   ├── src/
│   │   │   ├── routes/         # Pages and API endpoints
│   │   │   ├── lib/            # Components, services, utilities
│   │   │   └── auth.ts         # Auth0 configuration
│   │   └── svelte.config.js
│   │
│   └── marcos-aws/             # AWS CDK infrastructure
│       ├── lib/                # Stack definitions
│       │   ├── database/       # DynamoDB tables
│       │   └── file/           # S3 buckets
│
├── packages/
│   ├── marcos-core/            # Core business logic
│   │   └── src/
│   │       ├── service/        # Domain services
│   │       ├── repository/     # Data access layer
│   │       ├── types/          # TypeScript definitions
│   │       └── utilities/      # Helpers and calculations
│   │
│   ├── balerial-s3/            # S3 utilities
│   ├── balerial-dynamo/        # DynamoDB utilities
│   └── typescript-config/      # Shared TypeScript config
│
├── turbo.json                  # Turborepo configuration
└── package.json                # Workspace configuration
```

## Apps

| App          | Description                                           |
| ------------ | ----------------------------------------------------- |
| `marcos`     | SvelteKit backoffice application for order management |
| `marcos-aws` | AWS CDK app for infrastructure deployment             |

## Packages

| Package                          | Description                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------- |
| `@marcsimolduressonsardina/core` | Core business logic, types, and services ([docs](packages/marcos-core/README.md)) |
| `@balerial/s3`                   | S3 utilities (presigned URLs, uploads, tagging)                                   |
| `@balerial/dynamo`               | DynamoDB repository and table abstractions                                        |
| `@repo/typescript-config`        | Shared TypeScript configuration                                                   |

### DynamoDB Toolbox migration (in progress)

The persistence layer is being migrated from `@balerial/dynamo` repositories in `marcos-core` to [DynamoDB Toolbox](https://www.dynamodbtoolbox.com/) entities in `@balerial/marcos-dynamo` (`packages/balerial-marcos-dynamo`). Both approaches coexist until the migration is finished.

- **Migrated:** Config, OrderSet, OrderAuditTrail, File, CalculatedItem, ListPricing, Customer, PublicCustomer. Table keys live in `apps/marcos-aws/lib/database/`.
- **Pending:** Order and PublicOrder share the order table and still use `BalerialDynamoRepository` and the order table builder in `marcos-core`.

See [services.md](packages/marcos-core/docs/services.md#persistence-layer-dynamodb) for how each repository is wired.

## Naming Glossary

The repo mixes several names and scopes; this is what they mean:

| Name                                      | Meaning                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **marcos**                                | Spanish for "frames" — the backoffice app and its business-logic packages.                                                                                                                                                                                                                                                 |
| **MMSS / marcsimolduressonsardina**       | _Marcs i Moldures Son Sardina_, the framing shop the system is built for. `mmss` is its acronym, used to prefix AWS resources (`mmss-{env}-files`, `{env}-mmss-stack`) and workspace names (`mmss-marcos-app`, `mmss-aws`). The full name is the npm scope for business-logic packages (`@marcsimolduressonsardina/core`). |
| **balerial**                              | Codename for the reusable, business-agnostic layer (a nod to the Balearic Islands, where the shop is located). The `@balerial/dynamo` and `@balerial/s3` packages contain no shop-specific logic and could be reused in other projects. The monorepo itself is also named after it.                                        |
| **@repo/\***                              | Conventional Turborepo placeholder scope for internal tooling configs (TypeScript). Never published.                                                                                                                                                                                                                       |
| **`CDK_ENV_NAME`**                        | Infrastructure environment prefix (`dev`, `prod`) — every AWS resource name starts with it.                                                                                                                                                                                                                                |
| **`ENV_NAME`**                            | Runtime environment label inside the app (`pre`, `prod`, or anything for local dev) — used for tracking and feature-flag scoping, independent of `CDK_ENV_NAME`.                                                                                                                                                           |
| **Table version suffixes** (`-v2`, `-v3`) | Historical schema migrations — DynamoDB primary keys are immutable, so key changes required new tables. See [DynamoDB schemas](packages/marcos-core/docs/database.md).                                                                                                                                                     |

## Documentation

In-depth documentation for the core business logic (pricing, orders, services) lives in the `@marcsimolduressonsardina/core` package:

| Document                                                     | Description                                                                                                    |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [Core overview](packages/marcos-core/README.md)              | Package architecture, structure, public entry points, and the `ServiceFactory` dependency injection            |
| [Pricing engine](packages/marcos-core/docs/pricing.md)       | Price types and formulas, the mold matrix, fabric/crossbar pricing, markup, dimension handling, and validation |
| [Orders & totals](packages/marcos-core/docs/orders.md)       | Order/quote/external lifecycle, calculated items, discounts, totals, payments, and audit trail                 |
| [Supporting services](packages/marcos-core/docs/services.md) | Customers, files, config, public receipts, the persistence layer, errors, and logging                          |
| [DynamoDB schemas](packages/marcos-core/docs/database.md)    | Every table's keys, GSIs, stored attributes, and which indexes are public                                      |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 22+
- [Bun](https://bun.sh/) 1.x+ (package manager — do not use npm/yarn/pnpm)
- AWS CLI configured with credentials (for infrastructure deployment)

### Installation

```bash
# Install dependencies
bun install

# Start the dev server (offline, needs Docker)
bun run dev

# Build all packages
bun run build
```

> **Note:** Use `bun run <script>` for package scripts. `bun build` (without `run`) invokes Bun's built-in bundler instead of the Turborepo `build` task, so it will not do what you expect. `bun install` is the one exception — it's a built-in Bun command.

### Available Scripts

These scripts are defined at the repo root and run across the workspace via Turborepo:

| Command                            | Description                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------------- |
| `bun install`                      | Install all workspace dependencies                                                                |
| `bun run dev`                      | Start the app offline (Docker emulators, seeded)                                                  |
| `bun run dev:down`                 | Stop the offline emulators (wipes local data)                                                     |
| `bun run dev:aws`                  | Start development mode against real AWS and Auth0                                                 |
| `bun run build`                    | Build all packages and apps                                                                       |
| `bun run test`                     | Run the marcos-core tests against the AWS Emulator                                                |
| `bun run test:e2e`                 | Run the app's Playwright e2e tests (Docker)                                                       |
| `bun run test:e2e:ui`              | Same, in Playwright's interactive UI mode                                                         |
| `bun run lint`                     | Lint the whole repo with Oxlint                                                                   |
| `bun run format`                   | Format the whole repo with Oxfmt                                                                  |
| `bun run update-packages:patch`    | Update dependencies to their latest patch version and reinstall                                   |
| `bun run update-packages:minor`    | Update dependencies to their latest minor or patch version and reinstall                          |
| `bun run update-packages:major`    | Update dependencies to their latest version, including breaking majors, and reinstall             |
| `bun run update-packages:security` | Fix known vulnerabilities without breaking upgrades, then list what's left                        |
| `bun run update-packages-support`  | Update dev tooling (Turbo, Vite, TypeScript, Oxlint, Oxfmt…) to its latest minor or patch version |
| `bun run skills`                   | Install Claude Code skills                                                                        |

## How to Develop

### Offline (default, no AWS or Auth0 account needed)

Requires Docker. From the repo root:

```bash
bun run dev       # start emulators, create tables/buckets, load the snapshot, run the app
bun run dev:down  # stop the emulators (wipes local data)
```

Open **http://127.0.0.1:5173** (not `localhost`: presigned S3 URLs point at `127.0.0.1`). Log in with any username on the mock login page: a username starting with `ext` (e.g. `ext-tienda1`) is an external store whose store id is that username, anything else is a price manager in the main store (`local-store`).

- AWS (DynamoDB + S3) runs in [AWS Emulator](https://github.com/aws/aws-emulator), Auth0 is replaced by [mock-oauth2-server](https://github.com/navikt/mock-oauth2-server). Both are defined in `apps/marcos-aws/local/`.
- Data lives in memory only: restarting the containers wipes it, and `seed.ts` recreates empty tables and buckets on every run.
- Config comes from `apps/marcos/.env.offline` (Vite `--mode offline`), which overrides every variable in `.env`.
- **Realistic data:** `bun run data:snapshot` (with prod read-only AWS credentials in your shell, e.g. `AWS_PROFILE`, and `SOURCE_MAIN_STORE_ID=<prod main store id>`) downloads the main store's last month of orders (with their customers and calculated items) plus pricing and config, anonymizes customers, phones, staff, store ids and free text in memory, and writes the gitignored `apps/marcos-aws/local/.data/snapshot.json`. Every `bun run dev` loads it if present. Order sets, files/photos and the audit trail are not copied. Never commit or share the snapshot.
- The first run needs network to build the emulator image and pull the mock image. Google Fonts don't load offline, so the UI falls back to system fonts.

### Against real AWS

`bun run dev:aws` talks to **real AWS resources** (DynamoDB tables and S3 buckets). You therefore need those resources to exist in an AWS account and a set of credentials that are allowed to use them. The high-level flow is:

1. Deploy the CDK infrastructure to an AWS account (creates the tables, buckets, and IAM policies).
2. Create an AWS access key for a user/role that holds those policies.
3. Put that key plus the rest of the configuration into `apps/marcos/.env`.
4. Run the dev server.

### 1. Deploy the CDK environment

The infrastructure lives in `apps/marcos-aws` and is deployed with the AWS CDK. In CI this is automated (see `.github/workflows/aws-deploy-*.yml`), but you can deploy an environment manually.

First, configure AWS credentials for an account/identity that has permission to create the infrastructure (CDK bootstrap, CloudFormation, DynamoDB, S3, IAM, SQS). The pipeline deploys to **`eu-central-1`**, so use the same region unless you intend to run a separate environment:

```bash
export AWS_ACCESS_KEY_ID=...
export AWS_SECRET_ACCESS_KEY=...
export AWS_REGION=eu-central-1
```

The CDK app reads its configuration from environment variables (see `apps/marcos-aws/lib/mmss.app.ts`). Both are **required** or the synth will throw:

| Variable                 | Description                                                           |
| ------------------------ | --------------------------------------------------------------------- |
| `CDK_ENV_NAME`           | Environment name, used as a prefix for all resources (e.g. `preview`) |
| `ALLOWED_UPLOAD_ORIGINS` | Comma-separated list of origins allowed to upload to S3 (CORS)        |

Then, from `apps/marcos-aws`, run the CDK commands through Bun:

```bash
cd apps/marcos-aws

# Bootstrap the target account/region (first time only)
bun run cdk bootstrap

# Preview the changes
bun run cdk diff

# Deploy the stack
bun run cdk deploy --all --require-approval never
```

This creates the DynamoDB tables, S3 buckets, and — importantly — three IAM **managed policies** that scope access to those resources:

- `${CDK_ENV_NAME}-main-store-read-policy`
- `${CDK_ENV_NAME}-main-store-write-policy`
- `${CDK_ENV_NAME}-public-track-orders-policy`

Their ARNs are exported as CloudFormation outputs.

### 2. Get an AWS key with the deployment's role to develop locally

The local app does **not** reuse your deployment credentials. Instead, you need an AWS access key for an IAM user (or role) that has the managed policies created by the CDK deployment attached to it. Without those policies the app cannot read or write the tables/buckets and will fail at runtime.

1. In IAM, create (or pick) a user for local development.
2. Attach the `${CDK_ENV_NAME}-main-store-read-policy` and `${CDK_ENV_NAME}-main-store-write-policy` managed policies (and `${CDK_ENV_NAME}-public-track-orders-policy` if you are working on the public order tracking flow).
3. Create an access key for that user — this is the `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` pair the app uses.

The public tracking feature uses a **separate, narrower** credential pair (`TRACK_AWS_ACCESS_KEY_ID` / `TRACK_AWS_SECRET_ACCESS_KEY`) that should only carry the `public-track-orders-policy`.

### 3. Configure the app environment

Copy [`apps/marcos/.env.example`](apps/marcos/.env.example) to `apps/marcos/.env` and fill in the values produced by the deployment plus the third-party credentials (Auth0, PostHog). The table/bucket names must match those created by CDK for your `CDK_ENV_NAME`. The example file documents every variable; see also the [Environment Variables](#environment-variables) section below.

> SvelteKit reads these via `$env/static/private` and `$env/static/public`, so changes to `.env` require restarting the dev server.

### 4. Run the app

```bash
# From the repo root
bun run dev:aws

# …or scope it to just the backoffice app
bun run dev:aws --filter=mmss-marcos-app
```

The dev server is served by Vite (`vite dev --host`) and listens on `http://localhost:5173` by default. Because it runs with `--host` it is also reachable from other devices on your network.

> **Auth0:** add the dev URL (e.g. `http://localhost:5173`) to your Auth0 application's allowed callback / logout / web origin URLs, otherwise login will fail locally.

### Working in a single workspace

Turborepo runs every workspace by default. To target one, use `--filter` (by package name) or run the script directly in the package with `--cwd`:

```bash
# Run a root task for one workspace only
bun run build --filter=mmss-marcos-app

# Run a script defined inside a specific package
bun run --cwd apps/marcos check        # svelte-check type checking
bun run --cwd apps/marcos check:watch  # type checking in watch mode
bun run --cwd apps/marcos preview      # preview a production build
```

### Before committing

Pull requests into `main` run the marcos-core tests (`marcos-core-tests.yml`) and the app's e2e tests (`marcos-e2e.yml`). Run these before pushing:

```bash
bun run lint      # Oxlint across the repo (incl. .svelte <script> blocks)
bun run format    # Oxfmt (.svelte via its bundled Prettier)
bun run --cwd apps/marcos check   # Svelte/TypeScript type checking
bun run test      # marcos-core tests (Docker)
bun run test:e2e  # app e2e tests (Docker), see apps/marcos/e2e/README.md
```

### Disabling analytics locally

PostHog tracking can be turned off so local activity doesn't pollute analytics. Set these in `apps/marcos/.env`:

```bash
TRACKING_DISABLED=true         # server-side tracking → NoOp
PUBLIC_TRACKING_DISABLED=true  # client-side tracking → NoOp
```

## Environment Variables

The application requires the following environment variables:

### AWS Configuration

- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AWS_REGION` - AWS region
- `TRACK_AWS_ACCESS_KEY_ID` - AWS access key for public tracking
- `TRACK_AWS_SECRET_ACCESS_KEY` - AWS secret key for public tracking

### Database Tables

- `ORDER_TABLE` - Orders table name
- `CUSTOMER_TABLE` - Customers table name
- `FILE_TABLE` - Files table name
- `CONFIG_TABLE` - Configuration table name
- `LIST_PRICING_TABLE` - List pricing table name
- `ORDER_SET_TABLE` - Order sets table name
- `ORDER_AUDIT_TRAIL_TABLE` - Audit trail table name
- `CALCULATED_ITEM_ORDER_TABLE` - Calculated items table name

### S3 Buckets

- `MOLD_PRICES_BUCKET` - Mold prices storage
- `FILES_BUCKET` - File uploads storage

### Authentication

- `AUTH_SECRET` - Better Auth session secret
- `AUTH_AUTH0_ID` - Auth0 client ID
- `AUTH_AUTH0_SECRET` - Auth0 client secret
- `AUTH_AUTH0_ISSUER` - Auth0 issuer URL

### Analytics

- `PUBLIC_POSTHOG_KEY` - PostHog project API key (used by both client- and server-side tracking)
- `PUBLIC_POSTHOG_PROXY` - Optional reverse-proxy host for client-side PostHog
- `TRACKING_DISABLED` - Set to `true` to disable server-side tracking
- `PUBLIC_TRACKING_DISABLED` - Set to `true` to disable client-side tracking

### Application

- `ENV_NAME` - Environment name (`pre`/`prod`; anything else for local dev)
- `MAIN_STORE_ID` - Primary store identifier
- `MAINTENANCE_MODE` - Set to `true` to enable maintenance mode (redirects all traffic to `/maintenance`)
- `VERCEL_GIT_COMMIT_REF` - Git branch reference (provided by Vercel; set manually for local dev)

The full annotated list lives in [`apps/marcos/.env.example`](apps/marcos/.env.example).

## Feature Flags

Feature flags are managed via [PostHog](https://posthog.com/) and split into server-side and client-side enums:

- **Server-side**: `ServerFeature` in `apps/marcos/src/lib/server/shared/tracking/server.features.ts`
- **Client-side**: `ClientFeature` in `apps/marcos/src/lib/shared/tracking/client.features.ts`

## Deployment

### AWS Infrastructure (CDK)

Infrastructure deployment is automated via GitHub Actions (`.github/workflows/aws-deploy-*.yml`, deploying to `eu-central-1`). To deploy manually, set the required CDK env vars (`CDK_ENV_NAME`, `ALLOWED_UPLOAD_ORIGINS` — see [How to Develop](#how-to-develop)) and run:

```bash
cd apps/marcos-aws

# Bootstrap CDK (first time only)
bun run cdk bootstrap

# Preview changes
bun run cdk diff

# Deploy infrastructure
bun run cdk deploy --all --require-approval never
```

### Infrastructure Resources

- **DynamoDB Tables**: Customer, Order, File, Config, ListPricing, OrderSet, OrderAuditTrail, CalculatedItemOrder — schemas documented in [DynamoDB schemas](packages/marcos-core/docs/database.md)
- **S3 Buckets**: MoldPrices, Files

## License

Private
