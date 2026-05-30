import { createFileRoute } from '@tanstack/react-router';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '../../../server/routers/_app';

export const Route = createFileRoute('/api/trpc/$')({
  server: {
    handlers: {
      GET: (ctx) => {
        try {
          return fetchRequestHandler({
            endpoint: '/api/trpc',
            req: ctx.request,
            router: appRouter,
            createContext: () => ({}),
          });
        } catch (e) {
          console.error('tRPC error', e);
          throw e;
        }
      },
      POST: (ctx) => {
        return fetchRequestHandler({
          endpoint: '/api/trpc',
          req: ctx.request,
          router: appRouter,
          createContext: () => ({}),
        });
      },
    },
  },
});
