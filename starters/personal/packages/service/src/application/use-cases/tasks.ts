import { type Change, normalizeTitle } from "../../domain/task";
import type { TaskStore } from "../ports/tasks";

export function createTaskService(store: TaskStore) {
  return {
    recent: () => store.recent(),
    add: (title: string) =>
      store.insert({
        id: crypto.randomUUID(),
        title: normalizeTitle(title),
        done: false,
        version: 1,
        createdAt: Date.now(),
      }),
    setDone: (input: Change) => store.compareAndSet(input),
  };
}
export type TaskService = ReturnType<typeof createTaskService>;
