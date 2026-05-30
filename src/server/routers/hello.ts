import { z } from 'zod';
import { publicProcedure } from '../trpc';

export const helloProcedure = publicProcedure
  .input(
    z.object({
      text: z.string().optional(),
    }),
  )
  .query((opts) => {
    return {
      greeting: `hello ${opts.input?.text ?? 'world'}`,
    };
  });
