// Emberlog: satellites pass over a land at night, every box of it gets a chance of fire, one
// box says why, and the years line up on a calendar. The land is invented.
import { Color, Group, InstancedMesh, MeshBasicMaterial, Mesh, MeshStandardMaterial, Object3D, ConeGeometry, SphereGeometry } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, drum } from './kit.js';
import { follow, mix, part, path, pause, pop } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
export const colour = 0x191a3a;
export const light = { sky: 0xdfe4ff, floor: 0x2b2d5e, fill: 1.25, sun: 0xffe2c0, power: 2.1, room: 0.35, from: [-9, 16, 10], reach: 15 };
const [COLS, ROWS, S] = [26, 18, 0.5];
const HOT = [0x34376f, 0x6b5a5c, 0xc58a3c, 0xf0792e, 0xe2402a].map((c) => new Color(c));
const heat = (v, out) => { const t = Math.min(3.999, Math.max(0, v) * 4); return out.copy(HOT[Math.floor(t)]).lerp(HOT[Math.floor(t) + 1], t % 1); };

function satellite(tone) {
    const p = new Parts();
    p.add('gloss', 0xe9ecf6, block(0.7, 0.55, 0.55, 0.06)).add('gloss', tone, block(0.72, 0.16, 0.57, 0.04), at(0, 0.1, 0));
    p.add('gloss', 0xaab4c2, drum(0.2, 0.06, 0.22, 28), at(0, -0.36, 0));
    for (const s of [-1, 1]) {
        p.add('gloss', 0xaab4c2, drum(0.025, 0.025, 0.4, 8).rotateX(PI / 2), at(0, 0, s * 0.45));
        p.add('gloss', 0x2f5ad8, block(0.62, 0.04, 1.4, 0.01, 1), at(0, 0, s * 1.3));
        for (let i = 0; i < 4; i++) p.add('matt', 0x9db6f5, block(0.63, 0.045, 0.02, 0, 1), at(0, 0, s * (0.78 + i * 0.35)));
    }
    return p.build();
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(0x191a3a));
    const p = new Parts();
    p.add('matt', 0x23254e, block(COLS * S + 1, 0.3, ROWS * S + 1, 0.1), at(0, 0.15, 0));
    const rnd = random(23);
    // Towns, as small lights between the boxes
    for (let i = 0; i < 46; i++) p.add('lit', 0xffd591, new SphereGeometry(0.035, 8, 6), at((rnd() - 0.5) * COLS * S * 0.94, 0.34, (rnd() - 0.5) * ROWS * S * 0.94));
    scene.add(p.build());
    const under = footing(17, 13, 0.5);
    scene.add(under);
    await pause();
    // The boxes: only where there is land
    const cells = [];
    for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
        const [x, z] = [(i + 0.5 - COLS / 2) / (COLS / 2), (j + 0.5 - ROWS / 2) / (ROWS / 2)];
        const edge = Math.hypot(x * 1.02 + z * 0.3, z * 1.05 - x * 0.12) + Math.sin(x * 7 + z * 4) * 0.08 + Math.sin(z * 11) * 0.05;
        if (edge > 0.98) continue;
        const risk = Math.max(0, 1.1 - Math.hypot(x + 0.12, z + 0.05 + x * 0.5) * 1.9) + (rnd() - 0.5) * 0.28;
        cells.push({ x: (i + 0.5 - COLS / 2) * S, z: (j + 0.5 - ROWS / 2) * S, risk: Math.min(1, Math.max(0.03, risk)), wait: (i / COLS) * 0.75 + rnd() * 0.2 });
    }
    const boxes = new InstancedMesh(block(S * 0.92, 1, S * 0.92, 0.03, 1).translate(0, 0.5, 0), new MeshStandardMaterial({ roughness: 0.55 }), cells.length);
    boxes.castShadow = boxes.receiveShadow = true;
    boxes.frustumCulled = false;
    const tone = new Color();
    cells.forEach((c, i) => boxes.setColorAt(i, heat(0, tone)));
    scene.add(boxes);
    // Two generations of satellites, and what they can see
    const crafts = [0x8f95ad, 0xf0792e].map((c) => { const g = new Group(); g.add(satellite(c)); const beam = new Mesh(new ConeGeometry(1.5, 5, 40, 1, true).translate(0, -2.9, 0), new MeshBasicMaterial({ color: c, transparent: true, opacity: 0.14, depthWrite: false, side: 2 })); g.add(beam); scene.add(g); return g; });
    await pause();

    // One box, lifted out, with three reasons beside it
    const chosen = cells.reduce((a, b) => (Math.hypot(b.x + 0.6, b.z) < Math.hypot(a.x + 0.6, a.z) ? b : a));
    const cube = new Parts().add('gloss', 0xe2402a, block(1.1, 1.1, 1.1, 0.12, 4)).build();
    const frame = new Parts();
    for (const a of [-1, 1]) for (const b of [-1, 1]) frame.add('lit', 0xffffff, block(1.5, 0.03, 0.03, 0, 1), at(0, a * 0.75, b * 0.75)).add('lit', 0xffffff, block(0.03, 1.5, 0.03, 0, 1), at(a * 0.75, 0, b * 0.75)).add('lit', 0xffffff, block(0.03, 0.03, 1.5, 0, 1), at(a * 0.75, b * 0.75, 0));
    const cage = frame.build();
    scene.add(cube, cage);
    const reasons = [[2.5, 0xe2402a], [1.7, 0xf0792e], [1.0, 0xf6b45a]].map(([w, c], i) => {
        const g = new Group();
        const rail = new Parts().add('matt', 0x3b3e7a, block(2.7, 0.3, 0.12, 0.06), at(1.35, 0, -0.03)).build();
        const bar = new Parts().add('gloss', c, block(1, 0.3, 0.2, 0.06), at(0.5, 0, 0.05)).build();
        g.add(rail, bar);
        g.userData = { bar, w };
        g.position.set(chosen.x + 1.35, 4.25 - i * 0.52, chosen.z);
        scene.add(g);
        return g;
    });
    // Every week of every year on one wall
    const [WEEKS, YEARS] = [44, 20];
    const wall = new InstancedMesh(block(0.21, 0.21, 0.08, 0.03, 1), new MeshStandardMaterial({ roughness: 0.6 }), WEEKS * YEARS);
    wall.frustumCulled = false;
    for (let y = 0; y < YEARS; y++) for (let w = 0; w < WEEKS; w++) {
        const near = (c, s) => Math.exp(-(((w - c - Math.sin(y * 1.7) * 0.7) / s) ** 2));
        wall.setColorAt(y * WEEKS + w, heat(Math.min(1, near(34, 2.6) + near(14, 1.7) * 0.62 + rnd() * 0.13), tone));
    }
    scene.add(wall);
    const back = new Parts().add('matt', 0x262959, block(WEEKS * 0.245 + 0.5, YEARS * 0.245 + 0.5, 0.12, 0.1)).build();
    scene.add(back);

    const stops = path([
        [0, [0, 1.4, 0], [-4, 7.5, 14]], [0.3, [0, 1.0, 0], [2, 7.5, 12.5]],
        [0.42, [chosen.x + 1.2, 3.1, chosen.z], [-1.5, 2.6, 8.4]], [0.62, [chosen.x + 1.2, 3.1, chosen.z], [1.6, 2.2, 8]],
        [0.76, [0, 3.7, -3], [-2.2, 1.4, 13.5]], [1, [0, 3.7, -3], [1.8, 1.0, 12.6]],
    ], wide ? 1 : 1.75);
    const spot = new Object3D();
    return (q, time) => {
        follow(camera, view, stops, q, wide, 8, 44);
        cells.forEach((c, i) => {
            const on = part(q, 0.05 + c.wait * 0.2, 0.09 + c.wait * 0.2);
            const h = 0.06 + c.risk * on * (1.15 + Math.sin(time * 1.6 + c.x * 2 + c.z) * 0.05);
            spot.position.set(c.x, 0.3, c.z);
            spot.scale.set(1, c === chosen && q > 0.35 ? 0.05 : h, 1);
            spot.updateMatrix();
            boxes.setMatrixAt(i, spot.matrix);
            boxes.setColorAt(i, heat(c.risk * on, tone));
        });
        boxes.instanceMatrix.needsUpdate = boxes.instanceColor.needsUpdate = true;
        crafts.forEach((g, i) => {
            const t = part(q, 0.0 + i * 0.03, 0.27 + i * 0.03);
            g.position.set(mix(-7, 7.5, t), 5.4 + i * 0.5, i ? 1.7 : -1.7);
            g.rotation.set(0.05, 0, Math.sin(time + i) * 0.04);
            g.visible = q < 0.4;
        });
        const lift = part(q, 0.36, 0.44);
        const drop = part(q, 0.66, 0.72);
        cube.position.set(chosen.x, mix(0.8, 3.7, lift) + Math.sin(time * 1.4) * 0.05, chosen.z);
        cube.rotation.y = time * 0.5;
        cube.scale.setScalar(Math.max(0.0001, (0.4 + lift * 0.6) * (1 - drop) * (q > 0.35 ? 1 : 0)));
        cage.position.copy(cube.position);
        cage.rotation.y = cube.rotation.y;
        cage.scale.setScalar(Math.max(0.0001, pop((q - 0.43) / 0.05) * (1 - drop)));
        reasons.forEach((g, i) => {
            g.scale.setScalar(Math.max(0.0001, pop((q - 0.45 - i * 0.035) / 0.05) * (1 - drop)));
            g.userData.bar.scale.x = Math.max(0.001, part(q, 0.47 + i * 0.035, 0.57 + i * 0.035) * g.userData.w);
        });
        const up = part(q, 0.66, 0.76);
        back.position.set(0, mix(-4, 3.8, up), -3.1);
        for (let y = 0; y < YEARS; y++) for (let w = 0; w < WEEKS; w++) {
            const s = part(q, 0.7 + (w / WEEKS) * 0.14, 0.76 + (w / WEEKS) * 0.14);
            spot.position.set((w + 0.5 - WEEKS / 2) * 0.245, back.position.y + (YEARS / 2 - y - 0.5) * 0.245, -3.0 + s * 0.02);
            spot.scale.setScalar(Math.max(0.0001, s));
            spot.updateMatrix();
            wall.setMatrixAt(y * WEEKS + w, spot.matrix);
        }
        wall.visible = back.visible = up > 0;
        wall.instanceMatrix.needsUpdate = true;
    };
}
