import { describe, expect, it, vi } from "vitest";
import { createTaskService } from "./index";

describe("task service", () => {
  it("normalizes once, before storage", async () => {
    const insert = vi.fn(async (task) => task);
    const svc = createTaskService({
      insert,
      recent: async () => [],
      compareAndSet: async () => undefined,
    });
    expect(await svc.add("  Release    notes ")).toMatchObject({
      title: "Release notes",
      version: 1,
      done: false,
    });
    for (const value of ["  ", "a".repeat(121)]) expect(() => svc.add(value)).toThrow(RangeError);
    expect(insert).toHaveBeenCalledTimes(1);
  });
});
