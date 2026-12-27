# Changelog

This project adheres to [Semantic Versioning](https://semver.org/).

## [1.3.0](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.2.4...v1.3.0) (2026-12-27)


### Features

* generate a personal TypeScript workspace with a tested storage boundary ([#71](https://github.com/arlequins/template-t3-turbo-sst/issues/71)) ([404e503](https://github.com/arlequins/template-t3-turbo-sst/commit/404e5031a644d1bbd15770f40c09fd12417cd2c1))


### Bug Fixes

* **deps:** address dependency security alerts ([#67](https://github.com/arlequins/template-t3-turbo-sst/issues/67)) ([4ce4ead](https://github.com/arlequins/template-t3-turbo-sst/commit/4ce4ead038001809157eb73427d5ae29531845a1))
* **deps:** secure remaining dependencies ([#69](https://github.com/arlequins/template-t3-turbo-sst/issues/69)) ([079abf2](https://github.com/arlequins/template-t3-turbo-sst/commit/079abf216e0f6469ce7e8f16b5cf6d76e2c43655))

## [1.2.4](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.2.3...v1.2.4) (2026-12-12)


### Bug Fixes

* **deps:** patch web and transitive dependencies ([#65](https://github.com/arlequins/template-t3-turbo-sst/issues/65)) ([4608e3f](https://github.com/arlequins/template-t3-turbo-sst/commit/4608e3fc49bda2c434116b6e66087a21b052ef9c))

## [1.2.3](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.2.2...v1.2.3) (2026-11-09)


### Bug Fixes

* preserve cache results and the saved blog theme ([#63](https://github.com/arlequins/template-t3-turbo-sst/issues/63)) ([29f9d6b](https://github.com/arlequins/template-t3-turbo-sst/commit/29f9d6b549e7f99840b51b3297d4faa3bbf2d50c))

## [1.2.2](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.2.1...v1.2.2) (2026-10-01)


### Bug Fixes

* skip sandbox smoke when endpoints are unconfigured ([#61](https://github.com/arlequins/template-t3-turbo-sst/issues/61)) ([bad42ec](https://github.com/arlequins/template-t3-turbo-sst/commit/bad42ecabc8d5c34253da58701d0a2359257161f))

## [1.2.1](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.2.0...v1.2.1) (2026-08-22)


### Bug Fixes

* preserve architecture migration guidance ([#59](https://github.com/arlequins/template-t3-turbo-sst/issues/59)) ([040a5e7](https://github.com/arlequins/template-t3-turbo-sst/commit/040a5e7e5cc11214a4c7350daae1a2409371f831))

## [1.2.0](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.1.2...v1.2.0) (2026-08-14)


### Features

* **template:** add versioned blog theme and content studio ([5ad609b](https://github.com/arlequins/template-t3-turbo-sst/commit/5ad609b005b9e06c9e338031c2efc604a57f03b7))

## [1.1.2](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.1.1...v1.1.2) (2026-07-23)


### Bug Fixes

* **ci:** upgrade release action to Node 24 ([#52](https://github.com/arlequins/template-t3-turbo-sst/issues/52)) ([07cba06](https://github.com/arlequins/template-t3-turbo-sst/commit/07cba06ca9b65877d6e378f16227c5550c2496c5))

## [1.1.1](https://github.com/arlequins/template-t3-turbo-sst/compare/v1.1.0...v1.1.1) (2026-07-23)


### Bug Fixes

* **ci:** align release tag format ([#50](https://github.com/arlequins/template-t3-turbo-sst/issues/50)) ([31db2f9](https://github.com/arlequins/template-t3-turbo-sst/commit/31db2f9f257c16137be05446eb7fa2b395138923))
* **ci:** enable releases with GitHub token ([#48](https://github.com/arlequins/template-t3-turbo-sst/issues/48)) ([c6ae828](https://github.com/arlequins/template-t3-turbo-sst/commit/c6ae82812d4a20ec55758d67254f73aa01172857))
* **tooling:** redact secret synchronization logs ([#46](https://github.com/arlequins/template-t3-turbo-sst/issues/46)) ([bd52104](https://github.com/arlequins/template-t3-turbo-sst/commit/bd5210452d889ae3382326d6d21bcfdd6bdfdf16))

## [1.1.0] - 2026-07-22

### Added

- Interactive OpenAPI documentation with an API request explorer and browser E2E coverage.
- Clean Architecture feature generator for domain, port, use-case, adaptor, composition, router, and test scaffolding.
- Provider-neutral asynchronous messaging ports with in-memory and AWS adaptors.
- Retry-safe mutation support backed by idempotency keys and optimistic content versioning.
- Resilient S3 cache policies for stale reads, retry backoff, request coalescing, and observability hooks.
- Isolated database integration tests powered by Testcontainers.
- Responsive Playwright visual regression coverage for desktop and mobile layouts.
- Template doctor and feature-matrix checks for generated project qualification.

### Changed

- Standardized application errors across the service, tRPC, and Hono API layers.
- Enforced dead-code and dependency analysis in local tooling and CI.
- Expanded CI to validate database migrations, generated presets, architecture boundaries, Storybook, and browser workflows.

### Fixed

- Made template environment-file updates atomic.
- Stabilized cross-platform visual snapshots with fixed viewport baselines and platform rendering tolerance.

## [1.0.1] - 2026-04-10

### Added

- **`@acme/shared`** — cross-cutting helpers; exports `runDrizzleSeeds` from `@acme/shared/seed` for TypeScript-based Drizzle seeds (ledger table, `SST_STAGE` via `resolveDeployStage()`).
- **`@acme/types`** — shared types including `SeedContext` / `SeedRun` for seed modules.

### Changed

- **`@acme/db-backbone`** — `scripts/seed.ts` delegates to `runDrizzleSeeds`; seed files live under `packages/db-backbone/scripts/seeds/*.ts` (default export). Drizzle-related dependencies use **`catalog:`** entries.
- **Root `pnpm-workspace.yaml`** — `catalog` lists `drizzle-orm`, `drizzle-zod`, `drizzle-kit`, `postgres`, and `tsx` for consistent versions across packages.

### Docs

- Root [`README.md`](./README.md): database seed command, packages index link, pnpm catalog note.
- [`packages/README.md`](./packages/README.md), [`packages/db-backbone/README.md`](./packages/db-backbone/README.md), [`packages/shared/README.md`](./packages/shared/README.md), [`packages/types/README.md`](./packages/types/README.md).

## [1.0.0] - 2026-04-09

### Summary

- **Initial stable release.** Inspired by T3 / [create-t3-turbo](https://github.com/t3-oss/create-t3-turbo), but AWS deployment, batch jobs, and shared packages diverge significantly (see README _How this differs from a stock T3 template_).

### Included

- **Apps:** `apps/web` (Next.js static export + tRPC client), `apps/api` (TanStack Start + tRPC + Nitro on AWS), `apps/batch` (SST Step Functions + Lambda + EventBridge Cron).
- **Shared packages:** `@acme/db-backbone`, `@acme/trpc`, `@acme/ui`, `@acme/env`, `@acme/validators`, `@acme/types`, `@acme/shared`, etc.
- **Infrastructure:** SST (Ion) on AWS; `tooling/sst-bootstrap` for Secrets Manager ↔ root `.env` sync.
- **Tooling:** Turborepo, pnpm workspaces, and Biome.

### Docs

- Root README updated with tech stack, T3 divergence note, and repository layout.
