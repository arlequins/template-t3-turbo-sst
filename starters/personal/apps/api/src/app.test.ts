import { memoryTasks } from "@starter/db";
import { createTaskService } from "@starter/service";
import { router } from "@starter/trpc";
import { expect, it } from "vitest";
import { createApp } from "./app";

const origin = "http://127.0.0.1:43170";
const headers = {
  host: "127.0.0.1:43171",
  origin,
  "x-local-client": "web",
  "content-type": "application/json",
};
it("rejects missing and foreign origins, unexpected hosts and plain form requests", async () => {
  const app = createApp(memoryTasks());
  for (const h of [
    { origin: "" },
    { origin: "https://unrelated.invalid" },
    { host: "unrelated.invalid" },
    { "x-local-client": "" },
  ]) {
    const response = await app.request("/trpc/tasks.add", {
      method: "POST",
      headers: { ...headers, ...h },
      body: JSON.stringify({ title: "Example" }),
    });
    expect(response.status).toBe(403);
  }
});
it("validates input and guards stale writes through the typed router", async () => {
  const api = router.createCaller({
    tasks: createTaskService(memoryTasks()),
    storage: "memory",
  });
  await expect(api.tasks.add({ title: "  " })).rejects.toMatchObject({
    code: "BAD_REQUEST",
  });
  const item = await api.tasks.add({ title: "Review API" });
  const update = { id: item.id, done: true, version: item.version };
  expect(await api.tasks.setDone(update)).toMatchObject({ version: 2 });
  await expect(api.tasks.setDone(update)).rejects.toMatchObject({
    code: "CONFLICT",
  });
});
it("carries actual tRPC requests through Hono", async () => {
  const app = createApp(memoryTasks());
  const added = await app.request("/trpc/tasks.add", {
    method: "POST",
    headers,
    body: JSON.stringify({ title: "First task" }),
  });
  expect(added.status).toBe(200);
  const result = await app.request("/trpc/tasks.recent", { headers });
  expect(result.headers.get("access-control-allow-origin")).toBe(origin);
  expect(await result.json()).toMatchObject({
    result: {
      data: {
        items: [{ title: "First task", done: false }],
        storage: "memory",
      },
    },
  });
});
it("keeps unexpected storage errors off the wire", async () => {
  const app = createApp({
    ...memoryTasks(),
    async recent() {
      throw new Error("private detail");
    },
  });
  const r = await app.request("/trpc/tasks.recent", { headers });
  expect(r.status).toBe(500);
  expect(await r.text()).not.toContain("private detail");
});
