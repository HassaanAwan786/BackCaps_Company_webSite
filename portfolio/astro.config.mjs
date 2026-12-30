// @ts-check
/// <reference types="node" />
import { createReadStream, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const site = new URL('../', import.meta.url);
const path = (/** @type {string} */ to) => fileURLToPath(new URL(to, site));

// The office pictures and model belong to the company site, on the same host. When this
// project runs on its own, serve them from there too.
const office = {
  name: 'office-assets',
  /** @param {any} server */
  configureServer(server) {
    server.middlewares.use('/assets/office', (/** @type {any} */ req, /** @type {any} */ res, /** @type {any} */ next) => {
      const name = req.url.split('?')[0].match(/^\/([\w-]+\.(webp|glb))$/)?.[1];
      const file = name && path(`public/assets/office/${name}`);
      if (!file || !existsSync(file)) return next();
      res.setHeader('Content-Type', name.endsWith('glb') ? 'model/gltf-binary' : 'image/webp');
      createReadStream(file).pipe(res);
    });
  },
};

// Built as a static folder that Laravel's public directory serves at /zohaib/.
export default defineConfig({
  site: 'https://backcaps.com',
  base: '/zohaib',
  trailingSlash: 'ignore',
  outDir: '../public/zohaib',
  build: { assets: 'assets', inlineStylesheets: 'never' },
  vite: {
    plugins: [office],
    // The office code lives in the company project; both use the copy of three installed here.
    resolve: { dedupe: ['three'] },
    server: { fs: { allow: [path('.')] } },
    build: { chunkSizeWarningLimit: 900 },
  },
});
