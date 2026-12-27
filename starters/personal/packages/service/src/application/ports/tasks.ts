import type { Change, Task } from "../../domain/task";

export interface TaskStore {
  recent(): Promise<Task[]>;
  insert(task: Task): Promise<Task>;
  // A stale or missing row cannot overwrite another edit.
  compareAndSet(input: Change): Promise<Task | undefined>;
}
