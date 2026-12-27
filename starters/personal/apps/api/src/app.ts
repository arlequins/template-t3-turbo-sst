import { createTaskService, type TaskStore } from "@starter/service";
import { router } from "@starter/trpc";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";

const web = "http://127.0.0.1:43170";
export function createApp(store: TaskStore, storage: "memory" | "postgres" = "memory") {
  const tasks = createTaskService(store);
  const app = new Hono();
  // Local development boundary only. Never bind this unauthenticated example to a public interface.
  app.use("*", async (c, next) => {
    if (c.req.header("host") !== "127.0.0.1:43171") return c.body(null, 403);
    return next();
  });
  app.get("/health", (c) => c.json({ ok: true }));
  app.use("/trpc/*", async (c, next) => {
    if (c.req.header("origin") !== web) return c.body(null, 403);
    if (c.req.method !== "OPTIONS" && c.req.header("x-local-client") !== "web") return c.body(null, 403);
    return next();
  });
  app.use(
    "/trpc/*",
    cors({
      origin: web,
      allowHeaders: ["content-type", "x-local-client"],
      allowMethods: ["GET", "POST", "OPTIONS"],
    }),
  );
  app.use("/trpc/*", bodyLimit({ maxSize: 8192 }));
  app.on(["GET", "POST"], "/trpc/*", (c) =>
    fetchRequestHandler({
      endpoint: "/trpc",
      req: c.req.raw,
      router,
      createContext: () => ({ tasks, storage }),
      allowBatching: false,
    }),
  );
  return app;
}
