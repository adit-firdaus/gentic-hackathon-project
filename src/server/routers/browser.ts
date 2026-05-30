import { z } from 'zod';
import { publicProcedure, router } from '../trpc';

export const browserRouter = router({
  fetch: publicProcedure
    .input(
      z.object({
        url: z.string().url(),
      })
    )
    .query(async (opts) => {
      try {
        const response = await fetch(opts.input.url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          }
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
        }
        let html = await response.text();
        
        const urlObj = new URL(opts.input.url);
        const baseUrl = `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`;
        
        if (html.includes('<head>')) {
          html = html.replace('<head>', `<head><base href="${baseUrl}">`);
        } else {
          html = `<base href="${baseUrl}">` + html;
        }
        
        return { html };
      } catch (error: any) {
        throw new Error(`Browser fetch error: ${error.message}`);
      }
    })
});
