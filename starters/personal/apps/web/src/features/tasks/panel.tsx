"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Api } from "~/shared/api";

const filters = ["All", "Open", "Done"] as const;
export function TaskPanel({ api }: { api: Api }) {
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [notice, setNotice] = useState("");
  const tasks = api.rpc.tasks;
  const query = useQuery(tasks.recent.queryOptions());
  async function refresh() {
    await api.queryClient.invalidateQueries({
      queryKey: tasks.recent.queryKey(),
    });
  }
  const add = useMutation(
    tasks.add.mutationOptions({
      onSuccess: async () => {
        setTitle("");
        setFilter("All");
        setNotice("Task added.");
        await refresh();
      },
      onError: () => setNotice("Could not add the task. Your draft is still here."),
    }),
  );
  const update = useMutation(
    tasks.setDone.mutationOptions({
      onSuccess: async () => {
        setNotice("Saved.");
        await refresh();
      },
      onError: async (error) => {
        setNotice(
          error.data?.code === "CONFLICT"
            ? "This task changed in another window. Check the latest version."
            : "Could not save. Check the API and try again.",
        );
        await refresh();
      },
    }),
  );
  const busy = add.isPending || update.isPending;
  const rows = query.data?.items ?? [];
  const filtered = rows.filter((row) => filter === "All" || row.done === (filter === "Done"));
  return (
    <section aria-labelledby="tasks">
      <div className="flex items-center justify-between gap-3">
        <h2 id="tasks" className="text-xl font-semibold">
          Tasks
        </h2>
        <button
          type="button"
          className="text-sm font-medium text-teal-800"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
        >
          Refresh
        </button>
      </div>
      <form
        className="mt-4 flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy && title.trim() && !query.isError) {
            setNotice("");
            add.mutate({ title });
          }
        }}
      >
        <input
          className="min-w-0 flex-[1_1_13rem] rounded-xl border border-stone-300 px-4 py-3"
          aria-label="New task"
          autoComplete="off"
          placeholder="What needs doing?"
          maxLength={120}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={add.isPending}
        />
        <button
          className="rounded-xl bg-teal-800 px-6 py-3 font-semibold text-white"
          type="submit"
          disabled={busy || !title.trim() || !query.isSuccess}
        >
          Add task
        </button>
      </form>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {filters.map((value) => (
          <button
            type="button"
            className="rounded-full px-4 py-2 text-sm font-medium aria-pressed:bg-slate-900 aria-pressed:text-white"
            key={value}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-6 text-sm text-slate-600" role="status">
        {query.isError
          ? "Cannot reach the local API. Start both apps and refresh."
          : query.isPending
            ? "Loading tasks…"
            : notice}
      </p>
      {query.isSuccess && filtered.length === 0 ? (
        <p className="my-4 rounded-xl border border-dashed border-slate-300 px-3 py-7 text-center text-slate-600">
          {rows.length ? "No matching tasks." : "Start with one small task."}
        </p>
      ) : null}
      <ul className="divide-y divide-slate-200" aria-busy={busy}>
        {filtered.map((row) => (
          <li key={row.id}>
            <label className="flex cursor-pointer items-center gap-3 py-4">
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-teal-800"
                checked={row.done}
                disabled={busy || query.isError}
                onChange={(event) =>
                  update.mutate({
                    id: row.id,
                    version: row.version,
                    done: event.target.checked,
                  })
                }
              />
              <span className={row.done ? "wrap-anywhere text-slate-500 line-through" : "wrap-anywhere"}>
                {row.title}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-slate-600">
        {query.data?.storage === "memory"
          ? "Memory · API restart clears tasks."
          : query.data?.storage === "postgres"
            ? "Local PostgreSQL"
            : ""}{" "}
        <br />
        Latest 50 tasks · {rows.filter((row) => row.done).length} of {rows.length} done
      </p>
    </section>
  );
}
