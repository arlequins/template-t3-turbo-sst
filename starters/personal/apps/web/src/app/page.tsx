"use client";
import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { TaskPanel } from "~/features/tasks/panel";
import { createApi } from "~/shared/api";
import { brand } from "~/shared/brand";

export default function Home() {
  const [api] = useState(createApi);
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:py-20">
      <p className="flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-teal-800">
        <span aria-hidden="true" className="size-2 rounded-full bg-teal-700" /> LOCAL WORKSPACE
      </p>
      <h1 className="mt-4 mb-8 text-4xl font-semibold tracking-tight wrap-anywhere sm:text-5xl">{brand}</h1>
      <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
        <QueryClientProvider client={api.queryClient}>
          <TaskPanel api={api} />
        </QueryClientProvider>
      </div>
    </main>
  );
}
