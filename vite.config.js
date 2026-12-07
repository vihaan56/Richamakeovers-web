import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

// Load .env into process.env for server-side API handlers
const env = loadEnv('', process.cwd(), '');
Object.entries(env).forEach(([key, value]) => {
  if (process.env[key] === undefined) {
    process.env[key] = value;
  }
});

function localApiPlugin() {
  const apiDir = path.resolve(process.cwd(), 'api');

  return {
    name: 'local-api-plugin',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res) => {
        const [rawPathname, queryString = ''] = (req.url || '').split('?');
        const segments = rawPathname
          .replace(/^\/+|\/+$/g, '')
          .split('/')
          .filter(Boolean);

        // Block internal helpers or path traversal
        if (
          segments.length === 0 ||
          segments.some((s) => s.startsWith('_') || s.includes('..'))
        ) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Not found.' }));
          return;
        }

        const file = path.join(apiDir, ...segments) + '.js';

        try {
          if (!fs.existsSync(file)) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Not found.' }));
            return;
          }

          const resolvedPath = require.resolve(file);
          const mod = await import(`file://${resolvedPath}`);

          const handler = mod.default;
          if (!handler) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'No default export.' }));
            return;
          }

          const chunks = [];
          const requestChunks = [];
          const shimReq = {
            method: req.method,
            headers: req.headers,
            url: req.url,
            query: Object.fromEntries(new URLSearchParams(queryString)),
            body: null,
          };
          const shimRes = {
            statusCode: 200,
            _headers: {},
            setHeader(name, value) {
              this._headers[name] = value;
            },
            status(code) {
              this.statusCode = code;
              return this;
            },
            json(obj) {
              this.setHeader('Content-Type', 'application/json');
              this.end(JSON.stringify(obj));
            },
            end(data) {
              if (data !== undefined) {
                chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
              }
              const body = Buffer.concat(chunks);
              res.statusCode = this.statusCode;
              Object.entries(this._headers).forEach(([k, v]) => res.setHeader(k, v));
              res.end(body);
            },
          };

          if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH' || req.method === 'DELETE') {
            await new Promise((resolve, reject) => {
              req.on('data', (chunk) => requestChunks.push(chunk));
              req.on('end', resolve);
              req.on('error', reject);
            });
            const raw = Buffer.concat(requestChunks);
            const ct = (req.headers['content-type'] || '').toLowerCase();
            if (ct.includes('multipart/form-data')) {
              shimReq.body = raw;
            } else if (ct.includes('application/x-www-form-urlencoded')) {
              shimReq.body = Object.fromEntries(new URLSearchParams(raw.toString('utf8')));
            } else {
              const text = raw.toString('utf8').trim();
              try {
                shimReq.body = text ? JSON.parse(text) : {};
              } catch {
                shimReq.body = text;
              }
            }
          }

          await handler(shimReq, shimRes);
        } catch (err) {
          console.error('Local API dev error:', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: err.message || 'Server error.' }));
        }
      });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  build: {
    target: 'es2020',
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks: {
              vendor: ['react', 'react-dom', 'react-router-dom'],
              motion: ['framer-motion'],
              icons: ['lucide-react'],
            },
          },
        },
  },
}));
