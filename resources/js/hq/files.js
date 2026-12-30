// What the office needs from the network. The page asks for it early, so that it is there by
// the time there is a moment to build. Raise VERSION when any of these files changes.
import { paintAll } from './paint.js';

const VERSION = 5;

// The light arrives as steps between neighbouring points, six bits each, squeezed.
async function unpack(response) {
    const steps = new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const n = steps.length / 3;
    const out = new Uint8Array(steps.length);
    for (let c = 0, k = 0; c < 3; c++) {
        for (let i = 0, v = 0; i < n; i++) {
            v = (v + steps[k++]) & 255;
            out[i * 3 + c] = (v * 255 / 63 + 0.5) | 0;
        }
    }
    return out;
}

let asked = null;
export function gather(assets = '/assets/') {
    const get = async (file) => {
        const r = await fetch(`${assets}${file}?v=${VERSION}`, { priority: 'low' });
        if (!r.ok) throw new Error(file);
        return r;
    };
    asked ??= Promise.all([
        get('office/office.bin').then((r) => r.arrayBuffer()),
        get('hq/light.bin').then(unpack),
        get('hq/light.json').then((r) => r.json()),
        get('hq/floor.webp').then((r) => r.blob()).then((b) => createImageBitmap(b)),
        paintAll(),
    ]).catch((error) => { asked = null; throw error; });
    return asked;
}
