import { createTaskService, type TaskStore } from "@starter/service";
import { expect, it } from "vitest";
import { localDatabase, memoryTasks } from "./index";

async function contract(store: TaskStore) {
  const svc = createTaskService(store);
  const added = await svc.add("Read changelog");
  const changed = await svc.setDone({ id: added.id, version: 1, done: true });
  expect(changed).toMatchObject({ done: true, version: 2 });
  expect(await svc.setDone({ id: added.id, version: 1, done: false })).toBeUndefined();
  expect(await svc.recent()).toContainEqual(changed);
}
it("preserves the latest edit in memory", () => contract(memoryTasks()));
it("rejects remote connections and connection options", () => {
  for (const value of [
    "postgres://remote.invalid/test",
    "postgres://127.0.0.1/test?host=remote.invalid",
    "http://127.0.0.1/test",
  ])
    expect(() => localDatabase(value)).toThrow();
});
const testUrl = process.env.TEST_DATABASE_URL;
it.skipIf(!testUrl)("runs the same contract on a disposable PostgreSQL database", async () => {
  if (!testUrl || !URL.canParse(testUrl) || !new URL(testUrl).pathname.endsWith("_test"))
    throw new Error("Use a dedicated _test database");
  const db = localDatabase(testUrl);
  try {
    await db.initialize();
    await contract(db.store);
  } finally {
    await db.close();
  }
});
