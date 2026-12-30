// Renders the pictures that stand in for the project films until, or instead of, the live ones.
//
//   node scripts/hq/render-scenes.mjs [name]
//
// Needs playwright-core, sharp and Google Chrome.
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const server = await createServer({ root, configFile: false, logLevel: 'error', publicDir: resolve(root, 'public'), resolve: { dedupe: ['three'] }, server: { port: 5197, watch: null }, optimizeDeps: { entries: ['scripts/hq/scene.html'] } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] });
const only = process.argv[2];
for (const [name, p] of [['hezzni', 0.1], ['parcel', 0.05], ['order', 0.06], ['karighar', 0.17], ['agentcaps', 0.15], ['loaders', 0.17]].filter(([name]) => !only || name === only)) {
    for (const [end, width, height] of [['', 1440, 900], ['-tall', 780, 1200]]) {
        const page = await browser.newPage({ viewport: { width, height } });
        page.on('pageerror', (error) => console.error(error.message));
        await page.goto(`http://localhost:5197/scripts/hq/scene.html?scene=${name}`);
        await page.waitForFunction('window.ready', null, { timeout: 40000 });
        const url = await page.evaluate((at) => window.at(at), p);
        const { size } = await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(width).webp({ quality: 72, effort: 6 }).toFile(resolve(root, `public/assets/site/work/scene-${name}${end}.webp`));
        console.log(name + end, `${Math.round(size / 1024)} KB`);
        await page.close();
    }
}
await browser.close();
await server.close();
