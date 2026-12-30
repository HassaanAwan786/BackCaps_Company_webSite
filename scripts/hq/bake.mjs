// Path-traces the light in the headquarters and stores it for the live scene.
//
//   node scripts/hq/bake.mjs [passes]
//   node scripts/hq/bake.mjs furniture     only the shade on the furniture itself
//
// Three kinds of light are kept apart (sky, lamps, sunlight bouncing around), so the
// website can mix any time of day from the same file. Needs three-mesh-bvh,
// playwright-core, sharp and Google Chrome.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const out = resolve(root, 'public/assets/hq');
const passes = Number(process.argv[2] ?? 500);
const server = await createServer({ root, configFile: false, logLevel: 'error', publicDir: resolve(root, 'public'), resolve: { dedupe: ['three'] }, server: { port: 5198, watch: null, fs: { strict: false } }, optimizeDeps: { entries: ['scripts/hq/bake.html'] } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--disable-gpu-watchdog'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('page:', e.message));
page.on('console', (m) => m.type() !== 'debug' && !/vite/.test(m.text()) && console.log(m.text().slice(0, 600)));
await page.goto('http://localhost:5198/scripts/hq/bake.html');
await page.waitForFunction('window.ready', null, { timeout: 60000 });

const shade = async () => {
    const open = {};
    for (const name of await page.evaluate('window.names')) open[name] = Buffer.from(await page.evaluate(([n, k]) => window.bakeModel(n, k), [name, 320])).toString('base64');
    return open;
};
if (process.argv[2] === 'furniture') {
    const known = JSON.parse(readFileSync(`${out}/light.json`, 'utf8'));
    writeFileSync(`${out}/light.json`, JSON.stringify({ ...known, open: await shade() }));
    await browser.close();
    await server.close();
    process.exit();
}

const raw = {};
for (const [part, n] of [['points', passes], ['grid', passes * 2], ['floor', Math.round(passes * 0.4)]]) {
    const r = await page.evaluate(([p, k]) => window.bake(p, k), [part, n]);
    const bytes = Buffer.from(r.data, 'base64');
    raw[part] = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
    console.log(part, r.count, 'samples', Math.round(r.ms / 100) / 10 + 's');
}
// Shared range per kind of light, then a square root so eight bits go further in the dark.
const scale = [0, 1, 2].map((c) => {
    const all = [];
    for (let i = c; i < raw.points.length; i += 9) all.push(raw.points[i]);
    all.sort((a, b) => a - b);
    return Math.max(0.05, all[Math.floor(all.length * 0.992)] * 1.05);
});
const pack = (list) => Uint8Array.from(list, (v, i) => Math.round(255 * Math.sqrt(Math.min(1, v / scale[i % 3]))));
// Six bits per value, stored as steps from one point to the next, then squeezed.
const eight = pack(raw.points);
const steps = new Uint8Array(eight.length);
for (let c = 0, k = 0; c < 3; c++) {
    for (let i = 0, last = 0; i < eight.length / 3; i++) {
        const v = Math.round((eight[i * 3 + c] / 255) * 63);
        steps[k++] = (v - last) & 255;
        last = v;
    }
}
writeFileSync(`${out}/light.bin`, gzipSync(steps, { level: 9 }));
const w = 1536;
await sharp(Buffer.from(pack(raw.floor)), { raw: { width: w, height: raw.floor.length / 3 / w, channels: 3 } }).median(3).blur(0.8).webp({ quality: 88, smartSubsample: true }).toFile(`${out}/floor.webp`);
writeFileSync(`${out}/light.json`, JSON.stringify({ scale, grid: Buffer.from(pack(raw.grid)).toString('base64'), open: await shade() }));
console.log('scale', scale.map((v) => v.toFixed(3)).join(' '));
await browser.close();
await server.close();
