// Renders the pictures that stand in for the project films until, or instead of, the live ones.
// The first shows before a film is ready; the numbered ones follow its text on slow computers.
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
// One moment for every part of a film's text.
const MOMENTS = {
    loaders: [0.17, 0.5, 0.92], hezzni: [0.1, 0.5, 0.92], order: [0.06, 0.42, 0.65, 0.92], karighar: [0.17, 0.53, 0.97],
    parcel: [0.05, 0.5, 0.96], revstamp: [0.17, 0.47, 0.7, 1], agentcaps: [0.15, 0.45, 0.675, 0.95],
};
for (const [name, moments] of Object.entries(MOMENTS).filter(([name]) => !only || name === only)) {
    for (const [end, width, height] of [['', 1440, 900], ['-tall', 780, 1200]]) {
        const page = await browser.newPage({ viewport: { width, height } });
        page.on('pageerror', (error) => console.error(error.message));
        await page.goto(`http://localhost:5197/scripts/hq/scene.html?scene=${name}&power=2`);
        await page.waitForFunction('window.ready', null, { timeout: 40000 });
        for (const [i, p] of moments.entries()) {
            const url = await page.evaluate((at) => window.at(at), p);
            const file = `scene-${name}${i ? `-${i + 1}` : ''}${end}`;
            const { size } = await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(width).webp({ quality: 72, effort: 6 }).toFile(resolve(root, `public/assets/site/work/${file}.webp`));
            console.log(file, `${Math.round(size / 1024)} KB`);
        }
        await page.close();
    }
}
await browser.close();
await server.close();
