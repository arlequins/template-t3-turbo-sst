import { localDatabase, memoryTasks } from "@starter/db";
import { serve } from "@hono/node-server";
import { createApp } from "./app";

const url = process.env.LOCAL_DATABASE_URL;
const db = url ? localDatabase(url) : undefined;
const app = createApp(db?.store ?? memoryTasks(), db ? "postgres" : "memory");
const server = serve({ fetch: app.fetch, hostname: "127.0.0.1", port: 43171 }, () => {
  console.log(db ? "Using local PostgreSQL" : "Using memory. Restarting the API clears tasks.");
});
function stop() {
  server.close(() => {
    void db?.close();
  });
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
