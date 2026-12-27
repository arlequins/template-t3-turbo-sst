# A small T3 workspace for everyday development

The personal starter creates two apps, three shared packages and a frozen lockfile in a separate directory. The first screen runs without Docker, OIDC, AWS or an environment file.

한국어 · 아래 명령을 실행하면 원본 옆에 새로운 프로젝트 폴더가 생깁니다. 기존 폴더는 덮어쓰지 않습니다. 기본 저장소는 메모리입니다. API를 재시작하면 입력한 작업이 사라집니다.

日本語 · 次のコマンドで別のフォルダーにアプリを作成します。既存のフォルダーには上書きしません。初期設定ではデータをメモリに保存するため、API を再起動すると内容が消えます。

## Create a project

Use Node 24 and pnpm 10.19.0. Run these commands at the template root. Generating files needs only Node.

```sh
node scripts/create-personal.mjs --name task-desk --dry-run
node scripts/create-personal.mjs --name task-desk --display-name "Task Desk"
```

In the new sibling folder named task-desk, run the following.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm dev
```

The equivalent creation command is `pnpm template:create -- --name task-desk`. The default scope comes from the project name. Use `--scope "@studio"` to choose another. Point `--parent` at an existing directory outside this checkout to change the destination. Only [listed files](../scripts/personal-files.json) are copied. The command never initializes Git, installs packages or copies environment files.

Open http://127.0.0.1:43170 and add a task. Open a second tab. Complete the task in the first tab, then click the stale checkbox in the second. The second update should return a conflict and reload the latest list. The [generated guide](../starters/personal/README.md) explains local PostgreSQL and testing both stores.

## How the example fits together

| Area | Working example | First change |
| --- | --- | --- |
| Next.js static export and Tailwind | apps/web/src/app and features/tasks | Replace the list with a feature. Keep query state near the feature. |
| TanStack Query and tRPC | apps/web/src/shared/api.ts and packages/trpc/src/index.ts | Extend the Zod input and result, then use the inferred client types. Browser imports of the router are type-only. |
| Hono | apps/api/src/app.ts | Connect services to a request. Test the HTTP boundary with app.request. |
| Business logic | packages/service/src | Keep domain, use cases and storage interface independent of HTTP and SQL. |
| Storage | packages/db/src | Apply version checks atomically. Test with a dedicated PostgreSQL database ending in _test. |

## Patterns from working projects

The web and API split, service boundary and typed routers recur in [Beat](https://github.com/arlequins/beat), [Beat Agent](https://github.com/arlequins/beat-agent), [Beat Coding Agent](https://github.com/arlequins/beat-coding-agent) and [Knowledge Agent](https://github.com/arlequins/knowledge-agent). This starter borrows their module boundaries, feature-oriented web code and storage adapters. The new example is a task list with a single concurrency rule. Provider integrations and application-specific deployment workflows stay outside the generated project.

## When to use the larger starter

This example is for one person on a trusted machine. It binds to loopback and checks the browser origin. A local process can still make requests. For user accounts, permissions, background jobs or deployment, start with the [full initializer](../README.md#create-a-project) in a separate checkout. Move the domain and tests first. Require authentication and authorization before exposing a service.

The minimal preset keeps the larger API shape. Without auth, post changes and upload requests are denied. Older generated projects need a separate review before deployment.

## Portability checks

Pull requests and main run the runtime and generator tests on Linux, Windows
and Intel macOS 26. For Apple Silicon, run **macOS ARM64 portability** from
the Actions tab. Both paths use the same test commands. No packages or
cloud credentials are needed for the portability suite.

## Maintenance

Update the personal workspace and its own pnpm-lock.yaml together. Keep the file manifest explicit. CI generates a new directory, installs the lockfile unchanged, runs Knip separately for each workspace and exercises both stores against the same contract. Test short and long scopes when changing aliases or formatting.
