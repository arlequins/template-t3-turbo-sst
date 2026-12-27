import type { Task, TaskStore } from "@starter/service";

export function memoryTasks(): TaskStore {
  const rows = new Map<string, Task>();
  return {
    async recent() {
      return Array.from(rows.values())
        .sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id))
        .slice(0, 50);
    },
    async insert(task) {
      if (rows.has(task.id)) throw new Error("Duplicate task");
      rows.set(task.id, task);
      return task;
    },
    async compareAndSet({ id, version, done }) {
      const current = rows.get(id);
      if (current?.version !== version) return;
      const updated = { ...current, done, version: version + 1 };
      rows.set(id, updated);
      return updated;
    },
  };
}
