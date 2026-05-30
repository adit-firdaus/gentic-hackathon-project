import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import fs from 'fs/promises';
import path from 'path';

const ROOT_DIR = path.join(process.cwd(), 'public', 'session');

// Ensure the directory exists
fs.mkdir(ROOT_DIR, { recursive: true }).catch(console.error);

export const fsRouter = router({
  list: publicProcedure
    .input(
      z.object({
        path: z.string().optional(),
      }).optional(),
    )
    .query(async (opts) => {
      const reqPath = opts.input?.path || '/';
      const targetPath = path.normalize(path.join(ROOT_DIR, reqPath));
      
      if (!targetPath.startsWith(ROOT_DIR)) {
        throw new Error('Access denied');
      }

      try {
        const entries = await fs.readdir(targetPath, { withFileTypes: true });
        
        const files = await Promise.all(entries.map(async (entry) => {
          const entryPath = path.join(targetPath, entry.name);
          let size = 0;
          try {
            if (entry.isFile()) {
              const stat = await fs.stat(entryPath);
              size = stat.size;
            }
          } catch (e) {
            // ignore stat errors
          }
          
          return {
            name: entry.name,
            type: entry.isDirectory() ? 'directory' : 'file',
            size,
          };
        }));

        files.sort((a, b) => {
          if (a.type === b.type) {
            return a.name.localeCompare(b.name);
          }
          return a.type === 'directory' ? -1 : 1;
        });

        return {
          path: reqPath,
          files
        };
      } catch (error: any) {
        throw new Error(`Failed to read directory: ${error.message}`);
      }
    }),

  createDir: publicProcedure
    .input(z.object({ path: z.string(), name: z.string() }))
    .mutation(async (opts) => {
      const { path: reqPath, name } = opts.input;
      const targetPath = path.normalize(path.join(ROOT_DIR, reqPath, name));
      if (!targetPath.startsWith(ROOT_DIR)) throw new Error('Access denied');
      
      try {
        await fs.mkdir(targetPath, { recursive: true });
        return { success: true };
      } catch (error: any) {
        throw new Error(`Failed to create directory: ${error.message}`);
      }
    }),

  createFile: publicProcedure
    .input(z.object({ path: z.string(), name: z.string(), content: z.string().optional() }))
    .mutation(async (opts) => {
      const { path: reqPath, name, content } = opts.input;
      const targetPath = path.normalize(path.join(ROOT_DIR, reqPath, name));
      if (!targetPath.startsWith(ROOT_DIR)) throw new Error('Access denied');
      
      try {
        await fs.writeFile(targetPath, content || '');
        return { success: true };
      } catch (error: any) {
        throw new Error(`Failed to create file: ${error.message}`);
      }
    }),

  rename: publicProcedure
    .input(z.object({ path: z.string(), oldName: z.string(), newName: z.string() }))
    .mutation(async (opts) => {
      const { path: reqPath, oldName, newName } = opts.input;
      const oldPath = path.normalize(path.join(ROOT_DIR, reqPath, oldName));
      const newPath = path.normalize(path.join(ROOT_DIR, reqPath, newName));
      
      if (!oldPath.startsWith(ROOT_DIR) || !newPath.startsWith(ROOT_DIR)) {
        throw new Error('Access denied');
      }
      
      try {
        await fs.rename(oldPath, newPath);
        return { success: true };
      } catch (error: any) {
        throw new Error(`Failed to rename: ${error.message}`);
      }
    }),

  delete: publicProcedure
    .input(z.object({ path: z.string(), name: z.string() }))
    .mutation(async (opts) => {
      const { path: reqPath, name } = opts.input;
      const targetPath = path.normalize(path.join(ROOT_DIR, reqPath, name));
      if (!targetPath.startsWith(ROOT_DIR)) throw new Error('Access denied');
      
      try {
        const stat = await fs.stat(targetPath);
        if (stat.isDirectory()) {
          await fs.rm(targetPath, { recursive: true, force: true });
        } else {
          await fs.unlink(targetPath);
        }
        return { success: true };
      } catch (error: any) {
        throw new Error(`Failed to delete: ${error.message}`);
      }
    }),

  writeFile: publicProcedure
    .input(z.object({ path: z.string(), content: z.string() }))
    .mutation(async (opts) => {
      const { path: reqPath, content } = opts.input;
      let relativePath = reqPath;
      if (relativePath.startsWith('/session')) {
        relativePath = relativePath.slice('/session'.length);
      }
      const targetPath = path.normalize(path.join(ROOT_DIR, relativePath));
      if (!targetPath.startsWith(ROOT_DIR)) throw new Error('Access denied');
      
      try {
        await fs.writeFile(targetPath, content);
        return { success: true };
      } catch (error: any) {
        throw new Error(`Failed to write file: ${error.message}`);
      }
    }),

  uploadFile: publicProcedure
    .input(z.object({ path: z.string(), name: z.string(), contentBase64: z.string() }))
    .mutation(async (opts) => {
      const { path: reqPath, name, contentBase64 } = opts.input;
      const targetPath = path.normalize(path.join(ROOT_DIR, reqPath, name));
      if (!targetPath.startsWith(ROOT_DIR)) throw new Error('Access denied');
      
      try {
        // Strip the base64 prefix if present (e.g. data:image/png;base64,...)
        const base64Data = contentBase64.replace(/^data:([A-Za-z-+/]+);base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        const dirPath = path.dirname(targetPath);
        await fs.mkdir(dirPath, { recursive: true });
        await fs.writeFile(targetPath, buffer);
        return { success: true };
      } catch (error: any) {
        throw new Error(`Failed to upload file: ${error.message}`);
      }
    })
});
