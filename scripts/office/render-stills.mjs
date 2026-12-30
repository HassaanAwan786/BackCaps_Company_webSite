// Renders every still picture of the office from the live scene, so posters and 3D match.
//
//   node scripts/office/render-stills.mjs [name-filter] [samples]
//
// Needs playwright-core and sharp, plus Google Chrome.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const out = resolve(process.env.OUT ?? `${root}/public/assets/office`);
mkdirSync(out, { recursive: true });
const [, , filter = '', samples = '320'] = process.argv;

const names = ['overview', 'intake', 'scheduling', 'review'];
const jobs = [];
for (const [set, width, height] of [['wide', 1600, 1060], ['tall', 1000, 800], ['desk', 1600, 1000]]) {
    names.forEach((name, step) => {
        if (set === 'desk' && step === 0) return; // the portfolio starts on the desk itself
        jobs.push({ file: `${set}-${name}`, set, step, width, height });
        if (step >= 2) jobs.push({ file: `${set}-${name}-full`, set, step, width, height, conflict: true });
    });
}

const server = await createServer({
    root, configFile: false, publicDir: resolve(root, 'public'), logLevel: 'error',
    server: { port: 5199, watch: null }, optimizeDeps: { entries: ['scripts/office/preview.html'] },
});
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
page.on('pageerror', (e) => console.error('page:', e.message));
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.error('console:', m.text()));
await page.goto('http://localhost:5199/scripts/office/preview.html');
await page.waitForFunction('window.ready');

let set = '';
for (const job of jobs.filter((j) => j.file.includes(filter))) {
    if (job.set !== set) await page.evaluate((s) => window.make(s), (set = job.set));
    const url = await page.evaluate(([step, options]) => window.shoot(step, options),
        [job.step, { conflict: job.conflict, width: job.width, height: job.height, count: Number(samples) }]);
    const image = sharp(Buffer.from(url.split(',')[1], 'base64'));
    const large = await image.clone().webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(`${out}/${job.file}.webp`);
    const half = await image.clone().resize(Math.round(job.width / 2)).webp({ quality: 78, alphaQuality: 90, effort: 6 }).toFile(`${out}/${job.file}-small.webp`);
    console.log(job.file.padEnd(24), `${Math.round(large.size / 1024)} KB`, `${Math.round(half.size / 1024)} KB`);
}
await browser.close();
await server.close();
