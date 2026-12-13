import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './server/app';

async function startServer() {
  const app = createApiApp();

  // Serve manifest.webmanifest cleanly in dev mode as well as production
  app.get('/manifest.webmanifest', (_req, res, next) => {
    const prodManifest = path.resolve(
      import.meta.dirname || process.cwd(),
      'dist',
      'manifest.webmanifest'
    );
    if (process.env.NODE_ENV === 'production' && fs.existsSync(prodManifest)) {
      res.type('application/manifest+json').sendFile(prodManifest);
      return;
    }
    if (process.env.NODE_ENV !== 'production') {
      res.type('application/manifest+json').json({
        id: '/',
        name: 'Pipzy — Little Twists, Lovely Gifts',
        short_name: 'Pipzy',
        description:
          'AI-powered handmade pipe-cleaner flowers, bouquets, keychains, and gift hampers crafted in Nagpur and delivered all over India.',
        theme_color: '#E15A75',
        background_color: '#FFFDF9',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      });
      return;
    }
    next();
  });

  // Vite dev middleware or production static files
  const isProd = process.env.NODE_ENV === 'production';
  const baseDir = import.meta.dirname || process.cwd();
  const distDir = fs.existsSync(path.resolve(baseDir, 'dist', 'index.html'))
    ? path.resolve(baseDir, 'dist')
    : path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');

  if (isProd && fs.existsSync(distIndex)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(distIndex);
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay {}
`);
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Pipzy server running on http://0.0.0.0:${port}`);
  });
}

startServer();
