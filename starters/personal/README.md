# Personal workspace

Use Node 24 (see .nvmrc) and the pnpm version in package.json. Start in this folder.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm dev
```

Open http://127.0.0.1:43170 and add a task. Refresh keeps it until the API process restarts. The API listens on 127.0.0.1:43171. Use the numeric addresses. The browser origin and host checks match them exactly. Stop both processes with Ctrl+C.

## Change one feature

- The Next.js page owns the QueryClient. Edit the form and list under apps/web/src/features/tasks.
- The web app imports only the router type from packages/trpc. Change input and result schemas there. Hono connects each request to an application service in apps/api/src/app.ts.
- Change business rules in packages/service/src/application/use-cases. This layer uses a storage port and has no database, cloud or UI dependency.
- Both stores under packages/db implement the same port. Stale writes return a conflict, so two open tabs cannot silently undo one another.
- Run pnpm check after each change. The checks cover layer boundaries, formatting, type safety, unit tests, the HTTP contract and a static Next.js build. Run pnpm format to apply safe fixes.

## Optional local PostgreSQL

Create a dedicated empty local database. Set LOCAL_DATABASE_URL in the shell to its connection URI with the numeric host 127.0.0.1. Do not commit a connection string. Run pnpm db:init once, then pnpm dev in the same shell. Initialization creates only the workspace_tasks table when absent. Unset the variable and restart to use memory again.

For the database contract test only, point TEST_DATABASE_URL at a separate disposable local database with a name ending in _test. Run pnpm test. Without that variable the PostgreSQL case is explicitly skipped. The test inserts a task. It never drops tables or truncates data.

## Deployment boundary

This is a local, single-user example. Other processes on your machine can call it. Host and browser-origin checks do not establish identity. Do not expose the API through a tunnel or reverse proxy. Add authentication, authorization, tenant scoping and a migration plan before publishing a service. No deployment or cloud account is configured.

The example shows the 50 most recent tasks. Replace the sample domain and the web copy when starting your product. Third-party notices are preserved in LICENSE and NOTICE.
