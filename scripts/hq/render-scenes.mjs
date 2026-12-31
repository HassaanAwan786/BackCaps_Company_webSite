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
    buddy: [0.25, 0.5, 0.95], lifekarts: [0.24, 0.6, 0.96], sellnest: [0.22, 0.6, 0.88], scanner: [0.27, 0.5, 0.86], cowork: [0.1, 0.49, 0.95],
    emberlog: [0.26, 0.6, 0.95], hackathon: [0.3, 0.6, 0.98], fitness: [0.3, 0.58, 0.95], zktraders: [0.24, 0.6, 0.98],
    skybill: [0.24, 0.62, 0.95], deenai: [0.26, 0.55, 0.95], khushu: [0.21, 0.63, 0.96],
};
// Films fill the screen beside their words, in two shapes. The small stage keeps its subject in
// the middle. Both need one picture for every part of their words.
const FILMS = ['loaders', 'hezzni', 'order', 'karighar', 'parcel', 'revstamp', 'agentcaps', 'buddy'];
const jobs = Object.entries(MOMENTS).filter(([name]) => !only || only.split(',').includes(name)).flatMap(([name, moments]) => [
    ...(FILMS.includes(name) ? [['scene', '', 1440, 900, moments], ['scene', '-tall', 780, 1200, moments]] : []),
    ...(name === 'agentcaps' ? [] : [['shelf', '', 1200, 750, moments]]),
].map((job) => [name, ...job]));
async function work() {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
        const [name, kind, end, width, height, moments] = job;
        const page = await browser.newPage({ viewport: { width, height } });
        page.on('pageerror', (error) => console.error(name, error.message));
        await page.goto(`http://localhost:5197/scripts/hq/scene.html?scene=${name}&power=2${kind === 'shelf' ? '&centred' : ''}`);
        await page.waitForFunction('window.ready', null, { timeout: 40000 });
        for (const [i, p] of moments.entries()) {
            const url = await page.evaluate((at) => window.at(at), p);
            const file = `${kind}-${name}${i ? `-${i + 1}` : ''}${end}`;
            const { size } = await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(width).webp({ quality: 72, effort: 6 }).toFile(resolve(root, `public/assets/site/work/${file}.webp`));
            console.log(file, `${Math.round(size / 1024)} KB`);
        }
        await page.close();
    }
}
await Promise.all([work(), work()]);
await browser.close();
await server.close();
