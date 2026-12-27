export type Task = Readonly<{
  id: string;
  title: string;
  done: boolean;
  version: number;
  createdAt: number;
}>;
export type Change = Pick<Task, "id" | "version" | "done">;

export function normalizeTitle(value: string) {
  const title = value.trim().replace(/\s+/gu, " ");
  if (!title || title.length > 120) throw new RangeError("Use 1 to 120 characters.");
  return title;
}
