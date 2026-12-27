import { describe, expect, it, vi } from "vitest";
import type { TRPCContext } from "./context";
import { AppRouter } from "./root";

// This test travels with full and pruned applications. A missing identity must
// stop the request before validation, the database, or an upload signer.
describe("anonymous write boundary", () => {
  it("denies post changes and file uploads before invoking services", async () => {
    const services = vi.fn(() => {
      throw new Error("unexpected service access");
    });
    const ctx = {
      session: null,
      logger: { info: vi.fn() },
      telemetry: {
        trace: (
          _span: string,
          _attributes: unknown,
          next: () => Promise<unknown>,
        ) => next(),
      },
      get services() {
        return services();
      },
    } as unknown as TRPCContext;
    const caller = AppRouter.createCaller(ctx);
    for (const attempt of [
      () => caller.post.create({} as never),
      () => caller.post.update({} as never),
      () => caller.post.delete("example"),
      () =>
        caller.file.createUpload({
          fileName: "demo.txt",
          contentType: "text/plain",
          size: 10,
        }),
    ])
      await expect(attempt()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(services).not.toHaveBeenCalled();
  });
});
