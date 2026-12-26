import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GALLERY_DATA_PATH = path.resolve(__dirname, 'public', 'gallery-data.json');

/**
 * Local dev-only middleware that saves gallery edits permanently to public/gallery-data.json
 * so every caption, title, date, couple name, or uploaded photo edited in the UI is saved
 * directly into the project folder ready for deployment.
 */
function permanentGallerySavePlugin(): Plugin {
  return {
    name: 'permanent-gallery-save',
    handleHotUpdate({ file }) {
      if (path.resolve(file) === GALLERY_DATA_PATH) {
        return [];
      }
    },
    configureServer(server) {
      server.middlewares.use('/__save-permanent', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8');
            const parsed = JSON.parse(raw) as {
              version?: number;
              profile?: unknown;
              photos?: unknown;
            };
            if (!parsed || !parsed.profile || !Array.isArray(parsed.photos)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, error: 'Invalid gallery payload' }));
              return;
            }
            await fs.mkdir(path.dirname(GALLERY_DATA_PATH), { recursive: true });
            await fs.writeFile(GALLERY_DATA_PATH, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                error: err instanceof Error ? err.message : 'Write failed',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), permanentGallerySavePlugin()],
  server: {
    watch: {
      ignored: ['**/public/gallery-data.json'],
    },
  },
});
