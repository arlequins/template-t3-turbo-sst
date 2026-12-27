# template-t3-turbo-sst

## Start a personal TypeScript project

Generate a standalone Next.js + Hono + tRPC app with a real task flow, TanStack Query,
Zod, Tailwind and a storage port. It starts in memory. The optional PostgreSQL
adapter uses Drizzle. No cloud account, Docker or API key is needed to try it.

```sh
node scripts/create-personal.mjs --name task-desk --dry-run
node scripts/create-personal.mjs --name task-desk
```

In the new sibling directory `task-desk`, run `pnpm install --frozen-lockfile`,
`pnpm check` and `pnpm dev`. Open http://127.0.0.1:43170.
The local-only app has no authentication. Restarting its default API clears the list.
See [the personal workspace guide](docs/personal-workspace.md) for the folder map,
custom naming, local database setup and a two-tab conflict test.

## Full application template

Start here for a web product with a client-only Next.js frontend, a Hono and
tRPC API, and Drizzle on PostgreSQL. Authentication, background jobs and AWS
deployment can be selected during initialization.

## Choose the starting point

| First feature | Repository |
| --- | --- |
| Local product idea or developer tool | [Personal workspace](docs/personal-workspace.md) |
| Product UI, OIDC, API and cloud deployment | Full initializer below |
| Local chat with Ollama and MinIO | [Conversation starter](https://github.com/arlequins/template-agent) |
| Indexed documents, citations and evaluation | [Knowledge starter](https://github.com/arlequins/template-knowledge-agent) |
| Account-wide IAM and budget controls | [AWS baseline](https://github.com/arlequins/template-sst-aws) |

Use a fresh copy for each project. Read the [runtime requirements](#requirements)
and [preview the initializer](#create-a-project) before changing files.
Run the following checks in the untouched starter with the versions pinned in
[package.json](package.json). They do not provision a database or AWS resources.

```sh
pnpm install --frozen-lockfile
pnpm test:template-init
pnpm architecture:check
```

## Stack

| Area | Technology |
| --- | --- |
| Workspace | pnpm catalogs, Turborepo, TypeScript, Biome |
| Web | Next.js App Router, client-only static export, React, Tailwind CSS |
| API | Hono, tRPC, local Node.js server, AWS Lambda deployment |
| Database | PostgreSQL, Drizzle ORM, migrations, and idempotent seeds |
| Authentication | OpenID Connect Authorization Code with PKCE and JWT validation |
| Infrastructure | SST Ion, CloudFront, Lambda, Step Functions, EventBridge |
| Testing | Vitest, PostgreSQL integration tests, Playwright, accessibility checks |

Internal packages use the placeholder scope `@acme/*`. The initializer replaces
it when creating a project.

## Requirements

- Node.js and pnpm versions matching [`package.json`](./package.json)
- Docker for local PostgreSQL and end-to-end tests
- AWS credentials only for cloud-backed SST commands

Use the Node.js version in [`.nvmrc`](./.nvmrc). The preinstall check reports an
actionable error when the runtime does not match.

## Create a Project

Preview repository-wide replacements before applying them:

```bash
pnpm template:init -- --name customer-portal --display-name "Customer Portal" --scope @company --domain customer.example.org --dry-run
pnpm template:init -- --name customer-portal --display-name "Customer Portal" --scope @company --domain customer.example.org --description "Customer portal"
pnpm install
```

The initializer updates package names, SST application names, repository
metadata, and example domains. It refuses to modify a dirty worktree unless
`--force` is provided.

`--display-name` controls user-facing branding and defaults to a title-cased
version of `--name`. The generated `template.features.json` records the project
identity, selected preset, and enabled optional features for later tooling.

The default preset retains the complete template. For a smaller starting point:

```bash
pnpm template:init -- --name customer-portal --scope @company --domain customer.example.org --preset minimal --prune
pnpm install
```

The minimal preset keeps `web + api + trpc + db`. Without authentication, post mutations and upload requests are denied. Use `--features` to select
`auth`, `batch`, `sst`, `example-ui`, or the independently versioned
`blog-theme`. `--prune` physically removes omitted modules and the lockfile; the
next install creates a lockfile for the selected composition.

The blog theme is a static multilingual portfolio with localized MDX, content
schema validation, canonical metadata, and light/dark theme support. See
[Versioned Blog Theme](./docs/blog-theme.md) and
[Static Portfolio Deployment](./docs/static-portfolio.md).

## Local Quickstart

Start PostgreSQL, apply migrations and seeds, and launch the local OIDC provider,
API, and web app:

```bash
cp .env.localhost.example .env.localhost
pnpm install
pnpm dev:local
```

Open `http://localhost:3000`. The development identity provider accepts any
non-empty username and password. PostgreSQL uses host port `55433` by default.
Stop the database with `pnpm db:stop`.

The API endpoints are:

- Liveness: `http://localhost:5000/health/live`
- PostgreSQL-backed readiness: `http://localhost:5000/health/ready`
- Interactive API explorer: `http://localhost:5000/docs`
- OpenAPI document: `http://localhost:5000/openapi.json`
- tRPC: `http://localhost:5000/api/trpc`

See [Application Architecture](./docs/architecture.md) for request flow and
workspace boundaries, and [OpenID Connect Authentication](./docs/authentication.md)
for provider configuration.

## Common Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev:local` | Start the complete local application stack. |
| `pnpm dev` | Run development tasks when dependencies are already available. |
| `pnpm dev:sst` | Run web, API, and batch through cloud-backed SST development. |
| `pnpm check` / `pnpm check:fix` | Check or fix Biome formatting and lint rules. |
| `pnpm typecheck` | Typecheck every workspace. |
| `pnpm test` | Run unit and contract tests. |
| `pnpm test:e2e` | Run isolated PostgreSQL and browser end-to-end tests. |
| `pnpm test:e2e:blog` | Verify blog locale, SEO, theme persistence, and responsive layout. |
| `pnpm db:setup` | Apply committed migrations and pending seeds. |
| `pnpm turbo gen` | Generate an application, package, or tRPC domain. |
| `pnpm gen:feature` | Generate a clean-architecture command or query slice. |

Database schema changes use:

```bash
pnpm db:create-migration --name=describe_change
pnpm db:check
```

See [`packages/db-backbone/README.md`](./packages/db-backbone/README.md) for the
migration workflow and [Database Operations](./docs/database-operations.md) for
backup, restore, and deployment ordering.

## Environment and Secrets

- `.env.localhost.example` is the complete local-stack configuration.
- `.env.example` documents shared and cloud-oriented variables.
- `pnpm env:check` verifies environment schemas and examples stay synchronized.
- `pnpm env:pull` and `pnpm env:push` synchronize supported values with AWS
  Secrets Manager.

Application code should access validated environment values through `@acme/env`
instead of reading `process.env` throughout the codebase.

## Template Qualification

Validate SST configuration without SST sign-in or AWS credentials:

```bash
cp .env.example .env
pnpm test:sst
```

Validate complete generated repositories:

```bash
pnpm test:template-output full
pnpm test:template-output minimal
```

These checks do not emulate AWS. Cloud deployment, preview stages, and sandbox
smoke tests still require AWS credentials. See [SST Local Testing](./docs/sst-local-testing.md)
and [Template Readiness](./docs/template-readiness.md).

## Deployment

- Web builds as a static export for S3 and CloudFront.
- API deploys through a Lambda Function URL or API Gateway HTTP API preset.
- Batch workflows use Step Functions, Lambda, and EventBridge schedules.

Read [Deployment and Supply-Chain Security](./docs/deployment-security.md) before
configuring GitHub OIDC roles or production environments. Deployment-specific
commands and tradeoffs live in [`apps/api/README.md`](./apps/api/README.md) and
[`apps/batch/README.md`](./apps/batch/README.md).
The complete workflow map and required GitHub variables are documented in
[CI/CD Operations](./docs/ci-cd.md).

## Documentation

Use the [documentation index](./docs/README.md) to find architecture,
development, operations, security, and engineering conventions. Package-level
details live beside their implementation under `apps/*/README.md` and
`packages/*/README.md`.

## Publishing a Fork

1. Run `pnpm template:init` and prune unused modules.
2. Replace example identity, domain, seed, and IAM values.
3. Configure branch protection, deployment environments, and cloud roles.
4. Update `LICENSE`, `NOTICE`, ownership, support, and incident contacts.
5. Run local, generated-template, and relevant cloud qualification checks.

## Changelog and License

See [CHANGELOG.md](./CHANGELOG.md). The project is available under the
[MIT License](./LICENSE), with upstream attribution in [NOTICE](./NOTICE).
