import type { AppRouter } from "@starter/trpc";
import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";

export function createApi() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 10000 },
      mutations: { retry: false },
    },
  });
  const client = createTRPCClient<AppRouter>({
    links: [
      httpLink({
        url: "http://127.0.0.1:43171/trpc",
        headers: { "x-local-client": "web" },
      }),
    ],
  });
  return {
    queryClient,
    rpc: createTRPCOptionsProxy<AppRouter>({ client, queryClient }),
  };
}
export type Api = ReturnType<typeof createApi>;
