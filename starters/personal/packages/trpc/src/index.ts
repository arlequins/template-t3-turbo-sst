import type { TaskService } from "@starter/service";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";

const t = initTRPC.context<{ tasks: TaskService; storage: "memory" | "postgres" }>().create({
  isDev: false,
  errorFormatter({ shape }) {
    return shape.data.code === "INTERNAL_SERVER_ERROR"
      ? { ...shape, message: "Could not complete the request." }
      : shape;
  },
});
const task = z.object({
  id: z.uuid(),
  title: z.string(),
  done: z.boolean(),
  version: z.int().positive(),
  createdAt: z.int(),
});
export const router = t.router({
  tasks: t.router({
    recent: t.procedure
      .output(
        z.object({
          items: z.array(task),
          storage: z.enum(["memory", "postgres"]),
        }),
      )
      .query(async ({ ctx }) => ({
        items: await ctx.tasks.recent(),
        storage: ctx.storage,
      })),
    add: t.procedure
      .input(z.strictObject({ title: z.string().trim().min(1).max(120) }))
      .output(task)
      .mutation(({ ctx, input }) => ctx.tasks.add(input.title)),
    setDone: t.procedure
      .input(
        z.strictObject({
          id: z.uuid(),
          version: z.int().positive(),
          done: z.boolean(),
        }),
      )
      .output(task)
      .mutation(async ({ ctx, input }) => {
        const result = await ctx.tasks.setDone(input);
        if (!result)
          throw new TRPCError({
            code: "CONFLICT",
            message: "This task changed. Reload the list.",
          });
        return result;
      }),
  }),
});
export type AppRouter = typeof router;
