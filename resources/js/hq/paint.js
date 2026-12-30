// The fine detail of wood, stone, carpet and cloth, painted from numbers. It takes a while, so
// it happens in workers next to the page, while the other files are still on their way.
import { random } from './random.js';

export const SIZE = 512;

// Tiling value noise.
function noise(seed) {
    const rnd = random(seed);
    const grid = Float32Array.from({ length: 65536 }, rnd);
    return (x, y, period) => {
        const [xi, yi] = [Math.floor(x), Math.floor(y)];
        const [fx, fy] = [x - xi, y - yi];
        const s = (t) => t * t * (3 - 2 * t);
        const g = (a, b) => grid[((((a % period) + period) % period) + (((b % period) + period) % period) * 256) & 65535];
        const [u, v] = [s(fx), s(fy)];
        return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v;
    };
}

/** paint(u, v) returns [red, green, blue, height, roughness], each 0 to 1. */
function surface(paint, depth) {
    const colour = new Uint8Array(SIZE * SIZE * 4);
    const bump = new Uint8Array(SIZE * SIZE * 4);
    const heights = new Float32Array(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        const [r, g, b, h, rough] = paint(x / SIZE, y / SIZE);
        colour.set([r * 255, g * 255, b * 255, 255], i * 4);
        heights[i] = h;
        bump[i * 4 + 3] = rough * 255;
    }
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        const dx = (heights[y * SIZE + ((x + 1) % SIZE)] - heights[y * SIZE + ((x + SIZE - 1) % SIZE)]) * depth;
        const dy = (heights[((y + 1) % SIZE) * SIZE + x] - heights[((y + SIZE - 1) % SIZE) * SIZE + x]) * depth;
        const l = Math.hypot(dx, dy, 1);
        bump[i * 4] = (-dx / l * 0.5 + 0.5) * 255;
        bump[i * 4 + 1] = (-dy / l * 0.5 + 0.5) * 255;
        bump[i * 4 + 2] = (0.5 / l + 0.5) * 255;
    }
    return { colour, bump };
}

const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const timber = (light, dark, seed, gloss) => {
    const n = noise(seed);
    return surface((u, v) => {
        const wave = n(u * 2, v * 6, 256) * 0.5 + n(u * 4, v * 12, 256) * 0.25;
        const ring = Math.abs(Math.sin((v * 9 + wave * 2.4) * Math.PI));
        const pore = n(u * 12, v * 256, 256);
        const t = Math.min(1, ring ** 0.7 * 0.62 + pore * 0.38);
        const c = tint(dark, light, t);
        return [...c, 0.5 + pore * 0.4 + ring * 0.1, gloss + (1 - pore) * 0.16];
    }, 1.1);
};
const woven = (base, seed, threads) => {
    const n = noise(seed);
    return surface((u, v) => {
        const [x, y] = [u * threads, v * threads];
        const over = (Math.floor(x) + Math.floor(y)) % 2;
        const h = over ? Math.sin((x % 1) * Math.PI) : Math.sin((y % 1) * Math.PI);
        const k = 0.74 + h * 0.2 + n(u * 128, v * 128, 128) * 0.16;
        return [base[0] * k, base[1] * k, base[2] * k, h, 0.95];
    }, 2);
};


export const PAINTS = {
    oak: () => timber([0.78, 0.62, 0.45], [0.6, 0.44, 0.3], 3, 0.42),
    walnut: () => timber([0.42, 0.27, 0.18], [0.22, 0.13, 0.085], 9, 0.36),
    cloth: () => woven([0.5, 0.53, 0.57], 5, 96),
    pile: () => {
        const n = noise(21);
        return surface((u, v) => {
            const f = n(u * 220, v * 220, 220);
            const g = n(u * 64, v * 64, 64);
            const k = 0.6 + f * 0.34 + g * 0.12;
            return [0.31 * k, 0.345 * k, 0.4 * k, f, 0.98];
        }, 2.4);
    },
    rug: () => {
        const n = noise(22);
        return surface((u, v) => {
            const f = n(u * 180, v * 60, 180);
            const k = 0.72 + f * 0.3;
            return [0.66 * k, 0.67 * k, 0.69 * k, f, 0.98];
        }, 2.2);
    },
    stone: () => {
        const n = noise(31);
        const turbulence = (u, v) => n(u * 4, v * 4, 4) * 0.5 + n(u * 8, v * 8, 8) * 0.25 + n(u * 16, v * 16, 16) * 0.125 + n(u * 32, v * 32, 32) * 0.06;
        return surface((u, v) => {
            const t = turbulence(u, v);
            const vein = 1 - Math.min(1, Math.abs(Math.sin((u + v + t * 0.9) * Math.PI * 2)) * 6);
            const k = 0.8 + t * 0.14;
            const c = tint([k, k * 0.995, k * 0.98], [0.42, 0.45, 0.5], Math.max(0, vein) * 0.38);
            return [...c, 0.5, 0.2 + t * 0.12];
        }, 0.2);
    },
    plaster: () => {
        const n = noise(41);
        return surface((u, v) => {
            const f = n(u * 90, v * 90, 90) * 0.6 + n(u * 24, v * 24, 24) * 0.4;
            const k = 0.95 + f * 0.05;
            return [k, k, k, f, 0.9];
        }, 0.7);
    },
    brushed: () => {
        const n = noise(51);
        return surface((u, v) => {
            const f = n(u * 6, v * 256, 256);
            const k = 0.82 + f * 0.18;
            return [k, k, k, f, 0.28 + f * 0.22];
        }, 0.6);
    },
    // Poured floor: large joints, fine aggregate, a worn polish.
    poured: () => {
        const n = noise(61);
        const rnd = random(8);
        const chips = Array.from({ length: 700 }, () => [rnd(), rnd(), 0.001 + rnd() * 0.0034, rnd()]);
        const cells = new Map();
        for (const c of chips) {
            const key = `${Math.floor(c[0] * 32)}:${Math.floor(c[1] * 32)}`;
            cells.set(key, [...(cells.get(key) ?? []), c]);
        }
        return surface((u, v) => {
            const cloud = n(u * 5, v * 5, 5) * 0.6 + n(u * 14, v * 14, 14) * 0.4;
            const grit = n(u * 200, v * 200, 200);
            let k = 0.5 + cloud * 0.1 + grit * 0.035;
            for (const [x, y, r, tone] of cells.get(`${Math.floor(u * 32)}:${Math.floor(v * 32)}`) ?? []) {
                if (Math.hypot(u - x, v - y) < r) k = mix(k, 0.3 + tone * 0.6, 0.55);
            }
            const joint = Math.min(u, v) < 0.0022 ? 1 : 0;
            k *= 1 - joint * 0.55;
            return [k * 0.985, k, k * 1.025, 0.5 - joint * 0.5, 0.1 + cloud * 0.18 + joint * 0.5];
        }, 0.5);
    },
};

/** Everything painted: { oak: { colour, bump }, ... } */
export async function paintAll() {
    const names = Object.keys(PAINTS);
    try {
        const crew = Array.from({ length: Math.min(3, Math.max(1, (navigator.hardwareConcurrency ?? 2) - 1)) }, () => new Worker(new URL('./paint.worker.js', import.meta.url), { type: 'module' }));
        const done = {};
        await Promise.all(crew.map(async (worker) => {
            for (let name = names.shift(); name; name = names.shift()) {
                done[name] = await new Promise((resolve, reject) => {
                    worker.onmessage = (e) => resolve(e.data);
                    worker.onerror = reject;
                    worker.postMessage(name);
                });
            }
        })).finally(() => crew.forEach((worker) => worker.terminate()));
        return done;
    } catch {
        // No workers here: paint on the page, one at a time.
        const done = {};
        for (const name of Object.keys(PAINTS)) {
            done[name] = PAINTS[name]();
            await new Promise((next) => setTimeout(next));
        }
        return done;
    }
}
