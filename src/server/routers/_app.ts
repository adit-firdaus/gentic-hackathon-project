import { router } from '../trpc';
import { helloProcedure } from './hello';
import { fsRouter } from './fs';
import { browserRouter } from './browser';

export const appRouter = router({
  hello: helloProcedure,
  fs: fsRouter,
  browser: browserRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
