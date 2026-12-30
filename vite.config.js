import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

// Load .env into process.env for server-side API handlers without overwriting non-empty shell vars
const shellEnvKeys = new Set(
  Object.keys(process.env).filter((key) => Boolean(process.env[key]?.trim()))
);

function syncLocalEnv() {
  const env = loadEnv('', process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (!shellEnvKeys.has(key) && value !== undefined) {
      process.env[key] = value;
    }
  }
}

syncLocalEnv();

function localApiPlugin() {
  const apiDir = path.resolve(process.cwd(), 'api');
  const envFiles = ['.env', '.env.local'].map((file) => path.resolve(process.cwd(), file));
  const routeRewrites = {
    blog: { file: 'public.js', route: 'blog' },
    portfolio: { file: 'public.js', route: 'portfolio' },
    site: { file: 'public.js', route: 'site' },
    'admin/login': { file: 'admin/auth.js', route: 'login' },
    'admin/logout': { file: 'admin/auth.js', route: 'logout' },
    'admin/session': { file: 'admin/auth.js', route: 'session' },
    'admin/blog': { file: 'admin/content.js', route: 'blog' },
    'admin/blog-categories': { file: 'admin/content.js', route: 'blog-categories' },
    'admin/portfolio': { file: 'admin/content.js', route: 'portfolio' },
    'admin/inquiries': { file: 'admin/manage.js', route: 'inquiries' },
    'admin/settings': { file: 'admin/manage.js', route: 'settings' },
    'admin/database': { file: 'admin/manage.js', route: 'database' },
  };

  async function invokeApiHandler(file, routeOverride, queryString, req, res) {
    if (!process.env.TURSO_DATABASE_URL?.trim() || !process.env.ADMIN_PASSWORD?.trim()) {
      syncLocalEnv();
    }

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
    const parsedQuery = Object.fromEntries(new URLSearchParams(queryString));
    if (routeOverride) {
      parsedQuery.route = routeOverride;
    }
    const shimReq = {
      method: req.method,
      headers: req.headers,
      url: req.url,
      query: parsedQuery,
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
      send(data) {
        if (data !== null && typeof data === 'object' && !Buffer.isBuffer(data)) {
          return this.json(data);
        }
        return this.end(data);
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
  }

  return {
    name: 'local-api-plugin',
    configureServer(server) {
      server.watcher.add(envFiles);
      const onEnvFileChange = (changedPath) => {
        if (envFiles.includes(path.resolve(changedPath))) {
          syncLocalEnv();
        }
      };
      server.watcher.on('change', onEnvFileChange);
      server.watcher.on('add', onEnvFileChange);

      server.middlewares.use('/sitemap_index.xml', async (req, res) => {
        try {
          await invokeApiHandler(path.join(apiDir, 'public.js'), 'sitemap-index', '', req, res);
        } catch (err) {
          res.statusCode = 500;
          res.end(err.message || 'Sitemap error');
        }
      });

      server.middlewares.use('/page-sitemap.xml', async (req, res) => {
        try {
          await invokeApiHandler(path.join(apiDir, 'public.js'), 'page-sitemap', '', req, res);
        } catch (err) {
          res.statusCode = 500;
          res.end(err.message || 'Sitemap error');
        }
      });

      server.middlewares.use('/sitemap.xml', (req, res) => {
        res.statusCode = 301;
        res.setHeader('Location', '/sitemap_index.xml');
        res.end();
      });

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

        const routeKey = segments.join('/');
        const rewrite = routeRewrites[routeKey];
        const file = rewrite
          ? path.join(apiDir, rewrite.file)
          : path.join(apiDir, ...segments) + '.js';

        try {
          await invokeApiHandler(file, rewrite?.route, queryString, req, res);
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
    copyPublicDir: !isSsrBuild,
    target: 'es2020',
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks: {
              vendor: ['react', 'react-dom', 'react-router-dom'],
              motion: ['framer-motion'],
              icons: ['lucide-react'],
              three: ['three'],
            },
          },
        },
  },
}));
