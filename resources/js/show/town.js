// Streets that can roll past for ever: one stretch of road, repeated three times.
import { Group, PlaneGeometry, Mesh, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, breath, drum, tree } from './kit.js';

const PI = Math.PI;
const pane = (w, h) => new PlaneGeometry(w, h);

function building(p, rnd, c, x, z, w, h, d) {
    const wall = c.walls[Math.floor(rnd() * c.walls.length)];
    p.add('matt', wall, block(w, h, d, 0.08), at(x, h / 2, z));
    p.add('matt', c.edge, block(w + 0.24, 0.24, d + 0.24, 0.05), at(x, h, z));
    if (rnd() < 0.6) p.add('matt', c.edge, block(1.3, 0.8, 1.1, 0.05), at(x + (rnd() - 0.5) * (w - 2), h + 0.45, z));
    const front = z + d / 2;
    const n = Math.max(2, Math.round(w / 1.5));
    const gap = w / n;
    for (let y = 3.9; y < h - 1; y += 1.75) {
        for (let i = 0; i < n; i++) {
            const wx = x - w / 2 + gap * (i + 0.5);
            const lit = rnd() < 0.3;
            p.add('matt', c.frame, block(0.98, 1.2, 0.1, 0.03, 1), at(wx, y, front + 0.01));
            p.add(lit ? 'lit' : 'gloss', lit ? c.glow : c.glass, pane(0.8, 1.02), at(wx, y, front + 0.07));
        }
    }
    // A shop on the ground floor, under an awning
    p.add('lit', c.glow, pane(w - 1.9, 1.5), at(x - 0.55, 1.35, front + 0.03));
    p.add('matt', c.frame, block(w - 1.7, 0.16, 0.14, 0.03, 1), at(x - 0.55, 0.52, front + 0.05));
    for (let i = 0; i <= 2; i++) p.add('matt', c.frame, block(0.09, 1.6, 0.12, 0.02, 1), at(x - 0.55 + (i - 1) * (w - 1.85) / 2, 1.35, front + 0.05));
    p.add('gloss', c.door, block(0.84, 1.95, 0.1, 0.03), at(x + w / 2 - 0.68, 1.02, front + 0.04));
    const stripes = Math.round((w - 1.5) / 0.42);
    for (let i = 0; i < stripes; i++) p.add('matt', i % 2 ? c.frame : c.accents[Math.floor(x * 7 + 99) % c.accents.length], block(0.42, 0.05, 1.05, 0.01, 1), at(x - 0.55 - (w - 1.5) / 2 + 0.21 + i * 0.42, 2.45, front + 0.5, 0.38));
}

/** Everything beside and on the road, `period` metres long. */
export async function street(c, { period = 48, seed = 3, tall = 1, far = -8.6 } = {}) {
    const rnd = random(seed);
    const p = new Parts();
    let x = -period / 2;
    while (x < period / 2 - 3) {
        const w = Math.min(5 + rnd() * 3.4, period / 2 - x);
        await breath();
        building(p, rnd, c, x + w / 2, far, w - 0.3, (5.6 + rnd() * 5) * tall, 5);
        x += w;
    }
    p.add('matt', c.path, block(period, 0.16, 3.1, 0.02, 1), at(0, 0.08, -4.55));
    p.add('matt', c.path, block(period, 0.16, 2.6, 0.02, 1), at(0, 0.08, 4.7));
    for (let i = 0; i < period / 4; i++) p.add('matt', c.paint, block(1.9, 0.012, 0.13, 0, 1), at(-period / 2 + i * 4 + 2, 0.022, 1.15));
    for (const z of [-2.75, 3.15]) p.add('matt', c.paint, block(period, 0.012, 0.08, 0, 1), at(0, 0.021, z));
    for (let i = 0; i < 4; i++) {
        const lx = -period / 2 + (i + 0.5) * (period / 4);
        p.add('matt', c.post, drum(0.05, 0.075, 4.8, 10), at(lx, 2.4, -3.3));
        p.add('matt', c.post, block(0.09, 0.08, 1.2, 0.03), at(lx, 4.78, -2.8));
        p.add('lit', c.glow, block(0.15, 0.05, 0.55, 0.02), at(lx, 4.72, -2.45));
        p.add('matt', c.post, block(1.5, 0.08, 0.42, 0.03), at(lx + 2.6, 0.6, -3.7));
        for (const s of [-1, 1]) p.add('matt', c.post, block(0.07, 0.45, 0.36, 0.02), at(lx + 2.6 + s * 0.6, 0.36, -3.7));
    }
    const piece = new Group();
    await breath();
    piece.add(p.build());
    await breath();
    const green = tree(c.leaf, c.trunk, seed);
    piece.add(green.repeat(Array.from({ length: 6 }, (_, i) => at(-period / 2 + 5.5 + i * 8 + rnd() * 1.6, 0.12, -3.75, 0, rnd() * 6))));

    const whole = new Group();
    for (let i = -1; i < 2; i++) {
        const copy = i ? piece.clone() : piece;
        copy.position.x = i * period;
        whole.add(copy);
    }
    /** Keep a stretch of street around x, moved along by `gone` metres. */
    whole.userData.roll = (cx, gone) => { whole.position.x = Math.round((cx + gone) / period) * period - gone; };
    return whole;
}

export function ground(colour, size = 260) {
    const mesh = new Mesh(new PlaneGeometry(size, size).rotateX(-PI / 2), new MeshStandardMaterial({ color: colour, roughness: 0.94 }));
    mesh.receiveShadow = true;
    return mesh;
}
export function tarmac(colour) {
    const mesh = new Mesh(new PlaneGeometry(400, 6.9).rotateX(-PI / 2), new MeshStandardMaterial({ color: colour, roughness: 0.9 }));
    mesh.position.set(0, 0.012, 0.1);
    mesh.receiveShadow = true;
    return mesh;
}

// The soft dark patch where something meets the ground.
let soft = null;
export function footing(w, d, strength = 0.5) {
    if (!soft) {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const pen = c.getContext('2d');
        const data = pen.createImageData(64, 64);
        for (let i = 0; i < 4096; i++) {
            const e = (v) => Math.min(1, Math.max(0, (1 - Math.abs(v / 31.5 - 1)) / 0.36));
            const s = e(i % 64) * e(i >> 6);
            data.data[i * 4 + 3] = 255 * s * s * (3 - 2 * s);
        }
        pen.putImageData(data, 0, 0);
        soft = new CanvasTexture(c);
    }
    const mesh = new Mesh(new PlaneGeometry(w, d).rotateX(-PI / 2), new MeshBasicMaterial({ map: soft, color: 0, transparent: true, opacity: strength, depthWrite: false }));
    mesh.position.y = 0.03;
    mesh.renderOrder = 1;
    return mesh;
}
