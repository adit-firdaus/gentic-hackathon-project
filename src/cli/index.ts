#!/usr/bin/env bun
import { cac } from 'cac';
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../server/routers/_app';

const cli = cac('gentic');

cli
  .command('<path>', 'Call a tRPC endpoint (e.g., fs.list)')
  .option('-i, --input <input>', 'JSON or URL-encoded JSON input')
  .option('-m, --mutation', 'Call as a mutation instead of a query')
  .option('-u, --url <url>', 'tRPC server URL', { default: process.env.GENTIC_API_URL || 'http://localhost:3000/api/trpc' })
  .action(async (path: string, options: { input?: string, mutation?: boolean, url: string }) => {
    // Initialize the tRPC client
    const client = createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          url: options.url,
        }),
      ],
    });

    try {
      let inputObj = undefined;
      
      if (options.input) {
        // Handle URL-encoded or raw JSON
        const decoded = options.input.startsWith('%') ? decodeURIComponent(options.input) : options.input;
        inputObj = JSON.parse(decoded);
      }

      // Navigate the tRPC client proxy to find the target procedure
      const parts = path.split('.');
      let current: any = client;
      
      for (const part of parts) {
        if (current[part]) {
          current = current[part];
        } else {
          console.error(`Error: Invalid tRPC path '${path}'`);
          process.exit(1);
        }
      }

      if (typeof current.query !== 'function' && typeof current.mutate !== 'function') {
         console.error(`Error: '${path}' is not a valid tRPC procedure`);
         process.exit(1);
      }

      // Execute query or mutation
      const result = options.mutation 
        ? await current.mutate(inputObj)
        : await current.query(inputObj);

      console.log(JSON.stringify(result, null, 2));
    } catch (error: any) {
      console.error('tRPC Error:', error?.message || error);
      process.exit(1);
    }
  });

cli.help();

// Parse arguments
cli.parse();