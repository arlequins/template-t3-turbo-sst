import type { TaskStore } from "@starter/service";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { bigint, boolean, integer, pgTable, uuid, varchar } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const tasks = pgTable("workspace_tasks", {
  id: uuid("id").primaryKey(),
  title: varchar("title", { length: 120 }).notNull(),
  done: boolean("done").notNull(),
  version: integer("version").notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export function localDatabase(url: string) {
  if (!URL.canParse(url)) throw new Error("Invalid local database URL");
  const parsed = new URL(url);
  if (
    !["postgres:", "postgresql:"].includes(parsed.protocol) ||
    parsed.hostname !== "127.0.0.1" ||
    parsed.search ||
    parsed.hash ||
    !/^\/[a-z][a-z0-9_]{0,62}$/.test(parsed.pathname)
  )
    throw new Error("Use a dedicated PostgreSQL database on 127.0.0.1");
  const client = postgres({
    host: "127.0.0.1",
    port: Number(parsed.port || 5432),
    database: parsed.pathname.slice(1),
    username: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    max: 2,
    connect_timeout: 3,
  });
  const db = drizzle(client);
  const store: TaskStore = {
    recent: () => db.select().from(tasks).orderBy(desc(tasks.createdAt), asc(tasks.id)).limit(50),
    async insert(row) {
      const [task] = await db.insert(tasks).values(row).returning();
      if (!task) throw new Error("Missing insert result");
      return task;
    },
    async compareAndSet({ id, version, done }) {
      const [row] = await db
        .update(tasks)
        .set({ done, version: sql`${tasks.version}+1` })
        .where(and(eq(tasks.id, id), eq(tasks.version, version)))
        .returning();
      return row;
    },
  };
  return {
    store,
    close: () => client.end({ timeout: 2 }),
    initialize: () => client`create table if not exists workspace_tasks (
   id uuid primary key, title varchar(120) not null, done boolean not null,
   version integer not null, created_at bigint not null
  )`,
  };
}
