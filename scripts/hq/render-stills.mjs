// Renders the pictures shown before, or instead of, the live office.
//
//   node scripts/hq/render-stills.mjs
//
// Needs playwright-core, sharp and Google Chrome.
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';
import { TALL, VIEWS } from '../../resources/js/hq/views.js';

const root = resolve(import.meta.dirname, '../..');
const server = await createServer({ root, configFile: false, logLevel: 'error', publicDir: resolve(root, 'public'), resolve: { dedupe: ['three'] }, server: { port: 5196, watch: null }, optimizeDeps: { entries: ['scripts/hq/preview.html'] } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] });
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
await page.goto('http://localhost:5196/scripts/hq/preview.html');
await page.waitForFunction('window.ready');
await page.evaluate(() => window.start({}));
await page.waitForTimeout(700);
for (const [name, view, w, h, at] of [['hero', VIEWS.hero, 1920, 1080, 'director'], ['hero-tall', { ...VIEWS.hero, ...TALL.hero }, 900, 1400, 'director'], ['portfolio', VIEWS.portfolio, 1600, 1000, 'review'],
    // For computers that are too slow to draw: one picture for every stop on the homepage.
    ...['desks', 'agents', 'back', 'reception'].flatMap((name) => [[`view-${name}`, VIEWS[name], 1600, 900, 'intake'], [`view-${name}-tall`, { ...VIEWS[name], ...TALL[name] }, 780, 1200, 'intake']])]) {
    for (const [time, evening] of [['evening', 1], ['day', 0]]) {
        if (name === 'portfolio' && !evening) continue;
        const file = name.endsWith('-tall') ? `${name.slice(0, -5)}-${time}-tall` : `${name}-${time}`;
        const url = await page.evaluate(([v, o]) => window.frame(v, o), [view, { w, h, evening, steps: 8, at }]);
        const { size } = await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 74, effort: 6 }).toFile(resolve(root, `public/assets/hq/${file}.webp`));
        console.log(file, `${Math.round(size / 1024)} KB`);
    }
}
await browser.close();
await server.close();
