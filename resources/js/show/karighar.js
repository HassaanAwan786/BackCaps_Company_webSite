// KariGhar: a home with a few things that need doing, a slot in the calendar, and the person
// who turns up to do them.
import { Group, LatheGeometry, Mesh, MeshBasicMaterial, Shape, ExtrudeGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, drum, person, pipe, tree, van } from './kit.js';
import { mix, part, pause, track } from './stage.js';
import { footing, ground, street, tarmac } from './town.js';

const PI = Math.PI;
const GREEN = 0x16863a;
const GOLD = 0xffc531;
export const colour = 0x0c5a2a;
export const light = { sky: 0xf2fff4, floor: 0x2f8a4e, fill: 1.25, sun: 0xffeccb, power: 2.5, room: 0.45, from: [-13, 20, 19], reach: 24 };
const palette = { walls: [0x1f7a42, 0x2b8a50, 0x186b38, 0x3b9a60], edge: 0x66b886, frame: 0xc4e6d0, glass: 0x0a4722, glow: 0xffe2a0, door: 0x0a4722, accents: [GOLD, 0xffffff], path: 0x2f8a50, paint: 0xd8f0df, post: 0x0a4722, leaf: 0x57b377, trunk: 0x0a4722 };
const lathe = (points, n = 32) => new LatheGeometry(points.map((v) => new Vector2(...v)), n);

const [W, H, D] = [6, 3, 5]; // one room
const WOOD = 0xb9814e;

function shell(p) {
    const wall = [[0xf6e3c4, 0xcfe3dc], [0xd9e4f2, 0xf3cdb8]]; // [floor][side]
    for (const f of [0, 1]) for (const s of [0, 1]) {
        const [x, y] = [(s - 0.5) * W, 0.3 + f * (H + 0.2)];
        p.add('matt', wall[f][s], block(W, H, 0.16, 0.01, 1), at(x, y + H / 2, -D / 2));
        p.add('matt', f ? 0xc99a68 : s ? 0xc99a68 : 0xe9e2d4, block(W, 0.06, D, 0.01, 1), at(x, y + 0.03, 0));
        for (let i = 1; i < 10; i++) if (f || s) p.add('matt', 0xa97a4a, block(0.02, 0.004, D, 0, 1), at(x - W / 2 + i * 0.6, y + 0.062, 0));
        p.add('matt', 0xffffff, block(W, 0.14, 0.05, 0.01, 1), at(x, y + 0.13, -D / 2 + 0.1));
    }
    for (const y of [0.15, 3.4, 6.6]) p.add('matt', 0xffffff, block(W * 2 + 0.5, 0.2, D + 0.3, 0.03), at(0, y, 0));
    for (const x of [-W, W]) p.add('matt', 0xfff6e6, block(0.24, H * 2 + 0.5, D + 0.1, 0.03), at(x, 3.4, 0));
    p.add('matt', 0xfff6e6, block(0.14, H * 2 + 0.3, D - 0.1, 0.02), at(0, 3.4, 0));
    // Roof terrace: low wall, water tank, solar panel
    for (const z of [-D / 2, D / 2]) p.add('matt', 0xffffff, block(W * 2 + 0.6, 0.6, 0.16, 0.03), at(0, 6.95, z));
    for (const x of [-W - 0.1, W + 0.1]) p.add('matt', 0xffffff, block(0.16, 0.6, D, 0.03), at(x, 6.95, 0));
    p.add('gloss', 0x2f6fb5, drum(0.7, 0.7, 1.3, 32), at(-4, 7.75, -0.8)).add('gloss', 0x2f6fb5, drum(0.25, 0.7, 0.25, 32), at(-4, 8.5, -0.8));
    for (const x of [1.6, 3.6]) p.add('gloss', 0x16264a, block(1.8, 0.06, 1.3, 0.02), at(x, 7.5, 0, 0.5)).add('matt', 0xdfe5ee, block(0.08, 0.7, 0.08, 0.01, 1), at(x, 7.1, -0.4));
}

function rooms(p) {
    const rnd = random(4);
    const window = (x, y) => {
        p.add('matt', 0xffffff, block(1.7, 1.4, 0.12, 0.03), at(x, y, -D / 2 + 0.1)).add('lit', 0xcfeaff, block(1.5, 1.2, 0.05, 0.01, 1), at(x, y, -D / 2 + 0.15));
        p.add('matt', 0xffffff, block(0.06, 1.2, 0.05, 0.01, 1), at(x, y, -D / 2 + 0.19)).add('matt', 0xffffff, block(1.5, 0.06, 0.05, 0.01, 1), at(x, y, -D / 2 + 0.19));
    };
    // Kitchen: units along the wall, a sink that leaks, a hob, a fridge, a table
    const y = 0.36;
    p.add('matt', GREEN, block(4.3, 0.86, 0.75, 0.03), at(-3.1, y + 0.43, -1.95)).add('gloss', 0xffffff, block(4.4, 0.08, 0.82, 0.02), at(-3.1, y + 0.9, -1.93));
    for (let i = 0; i < 5; i++) p.add('matt', 0x1c9a45, block(0.78, 0.72, 0.03, 0.02), at(-4.84 + i * 0.87, y + 0.42, -1.57)).add('gloss', GOLD, block(0.26, 0.03, 0.03, 0.01), at(-4.84 + i * 0.87, y + 0.7, -1.53));
    p.add('gloss', 0xaab4c2, block(0.95, 0.05, 0.5, 0.05), at(-3.1, y + 0.945, -1.9)).add('matt', 0x5e6a78, block(0.8, 0.04, 0.38, 0.04), at(-3.1, y + 0.96, -1.9));
    p.add('gloss', 0xc4ccd6, pipe([[-3.1, y + 0.94, -2.2], [-3.1, y + 1.4, -2.2], [-3.1, y + 1.5, -2.05], [-3.1, y + 1.36, -1.93]], 0.035, 18, 10));
    p.add('gloss', 0x1b222c, block(0.8, 0.03, 0.55, 0.02), at(-4.5, y + 0.95, -1.9)).add('gloss', 0xe0704f, drum(0.22, 0.2, 0.26, 28), at(-4.6, y + 1.1, -1.9));
    p.add('matt', 0xffffff, block(1.5, 0.7, 0.42, 0.03), at(-4.9, y + 2.2, -2.2)).add('matt', WOOD, block(1.7, 0.06, 0.34, 0.01), at(-1.55, y + 1.75, -2.24));
    for (let i = 0; i < 5; i++) p.add('gloss', [GOLD, 0xe0704f, 0xffffff][i % 3], drum(0.1, 0.09, 0.22, 16), at(-2.2 + i * 0.32, y + 1.9, -2.24));
    window(-3.1, y + 2.0);
    p.add('gloss', 0xf2f5fa, block(0.86, 2.0, 0.8, 0.06, 3), at(-0.6, y + 1.0, -1.9)).add('matt', 0xaab4c2, block(0.88, 0.02, 0.82, 0, 1), at(-0.6, y + 1.35, -1.9)).add('gloss', 0x8a96a6, block(0.04, 0.5, 0.05, 0.02), at(-0.92, y + 0.95, -1.47));
    p.add('matt', WOOD, drum(0.78, 0.78, 0.07, 40), at(-1.6, y + 0.78, 0.9)).add('matt', WOOD, drum(0.07, 0.3, 0.76, 16), at(-1.6, y + 0.38, 0.9));
    for (const s of [-1, 1]) p.add('matt', GOLD, block(0.42, 0.07, 0.42, 0.03), at(-1.6 + s * 1.05, y + 0.48, 0.9)).add('matt', GOLD, block(0.06, 0.55, 0.42, 0.03), at(-1.6 + s * 1.25, y + 0.78, 0.9)).add('matt', WOOD, drum(0.05, 0.05, 0.46, 10), at(-1.6 + s * 1.05, y + 0.23, 0.9));
    p.add('gloss', 0xffffff, drum(0.2, 0.12, 0.12, 24), at(-1.6, y + 0.87, 0.9));
    for (let i = 0; i < 4; i++) p.add('gloss', 0xf39a2c, new SphereGeometry(0.09, 14, 10), at(-1.6 + Math.cos(i * 1.6) * 0.08, y + 0.97, 0.9 + Math.sin(i * 1.6) * 0.08));
    // Living room
    p.add('matt', 0xe0704f, drum(1.5, 1.5, 0.03, 48), at(3.1, y + 0.05, 0.6)).add('matt', 0xfff0d6, drum(1.15, 1.15, 0.035, 48), at(3.1, y + 0.052, 0.6));
    p.add('matt', 0x2f8f83, block(2.7, 0.36, 1.0, 0.1, 3), at(3.1, y + 0.36, -1.5)).add('matt', 0x2f8f83, block(2.7, 0.8, 0.3, 0.12, 3), at(3.1, y + 0.72, -1.95));
    for (const s of [-1, 1]) p.add('matt', 0x2f8f83, block(0.28, 0.6, 1.0, 0.11, 3), at(3.1 + s * 1.32, y + 0.45, -1.5)).add('matt', s > 0 ? GOLD : 0xffffff, block(0.5, 0.44, 0.17, 0.08, 3), at(3.1 + s * 0.8, y + 0.74, -1.62, -0.25));
    p.add('matt', WOOD, block(1.3, 0.07, 0.65, 0.03), at(3.1, y + 0.42, 0.5)).add('matt', WOOD, block(1.1, 0.36, 0.08, 0.02), at(3.1, y + 0.2, 0.5));
    p.add('matt', 0x3a2a20, block(1.5, 1.0, 0.06, 0.02), at(3.1, y + 2.05, -2.38)).add('matt', 0xfff0d6, block(1.36, 0.86, 0.04, 0.01, 1), at(3.1, y + 2.05, -2.35)).add('gloss', 0xe0704f, new SphereGeometry(0.22, 20, 12).scale(1, 1, 0.12), at(3.3, y + 2.15, -2.33));
    p.add('matt', 0x3a2a20, drum(0.02, 0.02, 1.6, 8), at(5.2, y + 0.8, -1.6)).add('matt', 0x3a2a20, drum(0.2, 0.2, 0.04, 24), at(5.2, y + 0.04, -1.6)).add('lit', 0xffe9b8, drum(0.16, 0.3, 0.4, 28), at(5.2, y + 1.7, -1.6));
    p.add('matt', 0xe0704f, drum(0.26, 0.19, 0.4, 24), at(0.75, y + 0.23, -1.8));
    for (let i = 0; i < 12; i++) p.add('leafy', i % 2 ? 0x3f9a50 : 0x57b36a, new SphereGeometry(0.34, 14, 8).scale(1.1, 0.12, 0.36), at(0.75 + Math.cos(i * 1.1) * 0.24, y + 0.65 + (i % 4) * 0.2, -1.8 + Math.sin(i * 1.1) * 0.24, 0, -i * 1.1, 0.7));
    // Bedroom, with the air conditioner on its wall
    const u = 3.56;
    p.add('matt', WOOD, block(2.4, 0.3, 2.9, 0.05), at(-3.7, u + 0.25, -0.7)).add('matt', 0xffffff, block(2.3, 0.32, 2.75, 0.12, 3), at(-3.7, u + 0.5, -0.65)).add('matt', 0x3f7dea, block(2.36, 0.2, 1.8, 0.09, 3), at(-3.7, u + 0.61, -0.12)).add('matt', WOOD, block(2.5, 1.25, 0.14, 0.05), at(-3.7, u + 0.65, -2.25));
    for (const s of [-1, 1]) p.add('matt', 0xfff6e6, block(0.85, 0.2, 0.5, 0.09, 3), at(-3.7 + s * 0.52, u + 0.74, -1.65, 0.2));
    p.add('gloss', 0xffffff, block(1.7, 0.5, 0.38, 0.1, 3), at(-3.7, u + 2.35, -2.2)).add('matt', 0x9aa7b8, block(1.45, 0.05, 0.05, 0.01, 1), at(-3.7, u + 2.16, -2.02)).add('lit', 0x5fe08a, block(0.12, 0.03, 0.02, 0, 1), at(-3.1, u + 2.36, -2.0));
    p.add('matt', WOOD, block(1.5, 2.1, 0.7, 0.03), at(-0.95, u + 1.08, -2.0)).add('matt', 0x8a5a34, block(0.02, 1.9, 0.02, 0, 1), at(-0.95, u + 1.08, -1.64));
    // The room being painted: half the wall is still the old colour
    p.add('matt', GOLD, block(3.2, H - 0.05, 0.03, 0, 1), at(1.7, u + H / 2 - 0.06, -D / 2 + 0.1));
    for (let i = 0; i < 6; i++) p.add('matt', GOLD, block(0.45, 0.42 + rnd() * 0.2, 0.03, 0.01, 1), at(3.3 + rnd() * 0.55, u + 0.35 + i * 0.44, -D / 2 + 0.101));
    window(4.9, u + 1.7);
    for (const s of [-1, 1]) for (const z of [0, 1]) p.add('matt', 0xe0a45c, block(0.08, 2.15, 0.08, 0.01, 1), at(2.9 + s * 0.35, u + 1.05, -1.85 + z * 0.8, z ? -0.2 : 0.2));
    for (let i = 0; i < 5; i++) p.add('matt', 0xe0a45c, block(0.7, 0.06, 0.16, 0.01, 1), at(2.9, u + 0.36 + i * 0.4, -0.95 - i * 0.085));
    [[1.6, 0.4, GOLD], [2.1, 0.7, 0xffffff], [4.2, 0.2, 0xe0704f]].forEach(([x, z, c]) => p.add('gloss', 0xc4ccd6, drum(0.2, 0.18, 0.34, 28), at(x, u + 0.2, z)).add('matt', c, drum(0.17, 0.17, 0.02, 28), at(x, u + 0.375, z)));
    p.add('matt', 0xffffff, drum(0.09, 0.09, 0.42, 18).rotateZ(PI / 2), at(3.4, u + 0.12, 0.7)).add('matt', 0x3a2a20, drum(0.02, 0.02, 0.6, 8).rotateX(PI / 2), at(3.4, u + 0.1, 1.05));
}

// A round tag with the sign of a trade on it
function tag(kind, tone) {
    const p = new Parts();
    p.add('gloss', tone, drum(0.62, 0.62, 0.14, 48).rotateX(PI / 2)).add('gloss', 0xffffff, new TorusGeometry(0.6, 0.05, 10, 48));
    const flat = (points) => { const s = new Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }).translate(0, 0, 0.06); };
    const ink = 0xffffff;
    if (kind === 'water') p.add('gloss', ink, lathe([[0, -0.3], [0.17, -0.24], [0.23, -0.08], [0.14, 0.12], [0, 0.36]], 28).scale(1, 1, 0.3), at(0, 0, 0.09));
    if (kind === 'cool') for (let i = 0; i < 3; i++) { p.add('gloss', ink, block(0.07, 0.78, 0.06, 0.02), at(0, 0, 0.1, 0, 0, i * PI / 3)); for (const s of [-1, 1]) for (const e of [-1, 1]) p.add('gloss', ink, block(0.05, 0.2, 0.06, 0.02), at(0, 0, 0.1, 0, 0, i * PI / 3).multiply(at(s * 0.07, e * 0.28, 0, 0, 0, s * e * -0.8))); }
    if (kind === 'paint') p.add('gloss', ink, block(0.52, 0.2, 0.12, 0.06), at(-0.03, 0.18, 0.1)).add('gloss', ink, pipe([[0.23, 0.18, 0.1], [0.34, 0.18, 0.1], [0.34, -0.02, 0.1], [0, -0.04, 0.1], [0, -0.14, 0.1]], 0.03, 24, 8)).add('gloss', ink, block(0.1, 0.28, 0.1, 0.04), at(0, -0.26, 0.1));
    if (kind === 'power') p.add('gloss', ink, flat([[0.08, 0.38], [-0.22, -0.06], [-0.02, -0.06], [-0.1, -0.38], [0.22, 0.08], [0.02, 0.08]]));
    if (kind === 'done') p.add('gloss', ink, block(0.12, 0.34, 0.09, 0.03), at(-0.17, -0.06, 0.1, 0, 0, 0.8)).add('gloss', ink, block(0.12, 0.62, 0.09, 0.03), at(0.11, 0.03, 0.1, 0, 0, -0.66));
    return p.build();
}

const cell = (i) => [-1.62 + (i % 7) * 0.54, 1.02 - Math.floor(i / 7) * 0.54];
function calendar() {
    const p = new Parts();
    p.add('gloss', 0xffffff, block(4.4, 4.0, 0.24, 0.1, 3)).add('gloss', GREEN, block(4.42, 0.72, 0.27, 0.09, 3), at(0, 1.66, 0));
    for (const x of [-1.4, 1.4]) p.add('gloss', 0xc4ccd6, new TorusGeometry(0.17, 0.045, 10, 28), at(x, 2.02, 0, 0, PI / 2));
    for (let i = 0; i < 33; i++) { const [x, y] = cell(i); if (i !== 17) p.add('matt', i % 7 > 4 ? 0xe3ece5 : 0xcfe0d4, block(0.44, 0.42, 0.06, 0.04), at(x, y, 0.14)); }
    for (const x of [-1.5, 1.5]) p.add('matt', WOOD, block(0.16, 2.2, 0.16, 0.02), at(x, -2.6, -0.1));
    return p;
}

export async function build({ scene, camera, view, wide }) {
    const behind = await street(palette, { seed: 31, period: 48 });
    behind.position.z = -13;
    const road = tarmac(0x0a4722);
    road.position.z = 10.2;
    scene.add(ground(0x146a34), behind, road);
    await pause();

    const p = new Parts();
    shell(p);
    rooms(p);
    await pause();
    // Lawn, path, fence and a letterbox
    p.add('matt', 0x2a8f4c, block(27, 0.12, 9.4, 0.05), at(3.6, 0.06, 1.6));
    for (let i = 0; i < 6; i++) p.add('matt', 0xf3ead8, block(1.3, 0.06, 0.62, 0.05), at(-3, 0.14, 3.1 + i * 0.74));
    for (let i = 0; i < 9; i++) p.add('matt', 0xffffff, block(1.7, 0.1, 0.014, 0, 1), at(-26 + i * 7, 0.03, 10.2, PI / 2));
    scene.add(p.build());
    await pause();
    scene.add(tree(0x57b377, 0x5a3b22, 7).repeat([[-8.8, -1.5], [7.8, -1.2], [15.4, -0.6], [-8.2, 4.4], [16.2, 3.6]].map(([x, z], i) => at(x, 0.1, z, 0, i * 1.4, 0, i > 2 ? 0.7 : 1.15))));

    const tags = [['cool', 0x3f7dea, -3.7, 5.2, 0.6], ['paint', 0xe0704f, 1.9, 5.1, 1.2], ['water', 0x2f8fd0, -3.1, 2.75, 0.2], ['power', 0xe59a10, 4.7, 2.9, 0.4]].map(([kind, tone, x, y, z]) => {
        const g = tag(kind, tone);
        g.position.set(x, y, z);
        scene.add(g);
        return g;
    });
    const done = tag('done', GREEN);
    scene.add(done);
    await pause();

    const board = new Group();
    board.add(calendar().build());
    const chosen = new Parts().add('gloss', GOLD, block(0.5, 0.48, 0.1, 0.05)).build();
    const ring = new Parts().add('gloss', GREEN, new TorusGeometry(0.42, 0.04, 10, 40)).build();
    board.add(chosen, ring);
    board.position.set(10.4, 3.7, 1);
    board.rotation.y = -0.1;
    scene.add(board);
    const [cx, cy] = cell(17);
    // A clock beside it
    const face = new Parts();
    face.add('gloss', 0xffffff, drum(0.98, 0.98, 0.2, 56).rotateX(PI / 2)).add('gloss', GOLD, new TorusGeometry(0.98, 0.1, 14, 64));
    for (let i = 0; i < 12; i++) face.add('matt', 0x163a24, block(0.05, i % 3 ? 0.1 : 0.2, 0.03, 0.01, 1), at(Math.sin(i * PI / 6) * 0.78, Math.cos(i * PI / 6) * 0.78, 0.11, 0, 0, -i * PI / 6));
    face.add('matt', WOOD, drum(0.09, 0.09, 1.5, 14), at(0, -1.7, 0));
    const clock = face.build();
    clock.position.set(7.35, 2.4, 2.9);
    const hands = [[0.5, 0.09], [0.74, 0.06]].map(([l, w]) => { const g = new Parts().add('gloss', w > 0.07 ? 0x163a24 : GREEN, block(w, l, 0.04, 0.02), at(0, l / 2 - 0.06, 0.14)).build(); clock.add(g); return g; });
    scene.add(clock);
    await pause();

    const ride = new Group();
    ride.add(van({ body: 0xffffff, door: GOLD, low: 0x123d22 }), footing(5.8, 2.7, 0.5));
    const vehicle = ride.children[0];
    scene.add(ride);
    const worker = person({ shirt: GOLD, legs: 0x21405e, hat: 0xffffff });
    const box = new Parts().add('gloss', 0xd9482f, block(0.5, 0.26, 0.24, 0.04), at(0, -0.72, 0)).add('gloss', 0x9aa7b8, block(0.24, 0.04, 0.05, 0.02), at(0, -0.53, 0)).build();
    worker.userData.arms[0].add(box);
    const shade = footing(1.1, 0.9, 0.4);
    scene.add(worker, shade);
    const owner = person({ shirt: 0xe0704f, legs: 0x3a2a48 });
    owner.position.set(-4.6, 0.36, 1.1);
    scene.add(owner);

    // The leak: drops from under the unit, and a puddle that dries once it is mended.
    const drops = new Parts().add('gloss', 0x7fc4f2, new SphereGeometry(0.055, 12, 10).scale(1, 1.4, 1)).build();
    const more = [0, 1, 2].map((i) => { const g = i ? drops.clone() : drops; scene.add(g); return g; });
    const pool = new Mesh(drum(1, 1, 0.012, 48), new MeshBasicMaterial({ color: 0x8fd0f7, transparent: true, opacity: 0.75 }));
    pool.position.set(-3.1, 0.43, -0.85);
    scene.add(pool);

    const k = wide ? 1 : 1.75;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([0.2, 3.7, 0], [2, 3.4, 29]), [0.2, 3.7, 0], 32],
        [0.24, from([-0.6, 3.4, 0], [-3.4, 1.6, 23]), [-0.6, 3.4, 0], 32],
        [0.38, from([9.6, 3.0, 1], [-1.6, 0.9, 15.5]), [9.6, 3.0, 1], 32],
        [0.58, from([9.8, 3.1, 1], [2, 1.2, 14.5]), [9.8, 3.1, 1], 32],
        [0.7, from([-4.6, 2.0, 5], [-1, 2.6, 17]), [-4.6, 2.0, 5], 32],
        [0.84, from([-2.6, 1.8, 0], [1.6, 1.1, 11.5]), [-2.6, 1.8, 0], 32],
        [1, from([-0.2, 4.0, 0], [2.4, 3.2, 28]), [-0.2, 4.0, 0], 32],
    ];
    const pop = (t) => (t <= 0 ? 0.0001 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);

    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        view.centre = wide ? [0.58, 0.53] : [0.45, 0.4];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 7;
        view.far = away + 42;

        tags.forEach((g, i) => {
            const on = pop((q - 0.03 - i * 0.03) / 0.05);
            const picked = i === 2 ? 1 + part(q, 0.2, 0.25) * 0.3 : 1 - part(q, 0.2, 0.26) * 0.3;
            g.scale.setScalar(Math.max(0.0001, on * picked * (1 - part(q, 0.6, 0.66))));
            g.position.y += (([5.2, 5.1, 2.75, 2.9][i] + Math.sin(time * 1.8 + i * 1.6) * 0.08) - g.position.y);
            g.rotation.y = Math.sin(time * 0.9 + i) * 0.3;
        });
        // A finger's worth of hesitation over the days, then the choice.
        const at17 = part(q, 0.44, 0.5);
        const sy = cell(15)[1];
        const slide = part(q, 0.38, 0.44);
        ring.position.set(mix(cell(15)[0], cx, slide), mix(sy, cy, slide), 0.24);
        chosen.position.set(cx, cy, 0.15 + at17 * 0.1 + Math.sin(at17 * PI) * 0.35);
        chosen.scale.setScalar(Math.max(0.0001, pop(at17)));
        // Winds round to half past ten.
        const hour = mix(7.25, 10.5, part(q, 0.4, 0.55));
        hands[0].rotation.z = -hour * PI / 6;
        hands[1].rotation.z = -hour * PI * 2;

        const x = mix(-34, -7.4, part(q, 0.58, 0.72));
        ride.position.set(x, 0, 8.6);
        vehicle.position.y = Math.sin(time * 13) * 0.004;
        vehicle.userData.wheels.forEach((w) => { w.rotation.z = -x / vehicle.userData.radius; });

        const walk = part(q, 0.725, 0.85);
        const leg = walk * 2;
        const wx = leg < 1 ? mix(-5.4, -3, leg) : -3;
        const wz = leg < 1 ? mix(7.2, 6.4, leg) : mix(6.4, -0.75, leg - 1);
        worker.visible = shade.visible = q > 0.72;
        worker.position.set(wx, wz < 2.6 ? 0.36 : 0.15, wz);
        shade.position.set(wx, wz < 2.6 ? 0.4 : 0.17, wz);
        const moving = walk > 0 && walk < 1;
        const step = moving ? Math.sin(q * 330) * 0.55 : 0;
        worker.rotation.y = leg < 1 ? PI / 2 + 0.3 : PI;
        const working = walk >= 1 && q < 0.95;
        worker.userData.legs.forEach((l, i) => { l.rotation.x = i ? step : -step; });
        worker.userData.arms[0].rotation.x = step * 0.4;
        worker.userData.arms[1].rotation.x = working ? -1.2 + Math.sin(time * 9) * 0.22 : -step;
        worker.rotation.x = working ? 0.12 : 0;
        owner.rotation.y = 0.5 + Math.sin(time * 0.6) * 0.1;
        owner.userData.arms[1].rotation.z = q > 0.7 && q < 0.9 ? 2.5 + Math.sin(time * 6) * 0.25 : 0.12;

        const mended = part(q, 0.89, 0.94);
        more.forEach((g, i) => {
            const t = (time * 0.9 + i / 3) % 1;
            g.position.set(-3.1 + (i - 1) * 0.09, 1.18 - t * t * 0.75, -1.45);
            g.visible = mended < 0.2;
        });
        pool.scale.set((1 - mended) * 0.85 + 0.0001, 1, (1 - mended) * 0.5 + 0.0001);
        done.scale.setScalar(Math.max(0.0001, pop((q - 0.92) / 0.05) * 1.5));
        done.position.set(-3.1, 3.5 + Math.sin(time * 2) * 0.05, 3);
        done.rotation.y = Math.sin(time) * 0.25;
    };
}
