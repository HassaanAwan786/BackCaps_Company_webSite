// Revstamp: papers find their place in a register, get a clear answer from a stamp, and only
// then does the crane set the missing span of the bridge.
import { Color, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, car, drum, looks, lorry, person } from './kit.js';
import { clamp, mix, part, pause, track } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const YELLOW = 0xf7b733;
const CONCRETE = 0xc3c8cd;
const DARK = 0x1a2027;
const CODES = [['A', 0x1fa35a], ['B', 0x2f7de0], ['C', 0xf0a020], ['D', 0xd9402f], ['U', 0x7f8a99]];
export const colour = 0x232a32;
export const light = { sky: 0xf4f7ff, floor: 0x59606a, fill: 1.15, sun: 0xffe6bd, power: 2.7, room: 0.42, from: [-13, 18, 17], reach: 25, deep: 110 };

const [SPAN, DECK, BZ] = [6.4, 4.6, -4]; // one bridge span, its height, its line
const PIERS = [6, 12.4, 18.8, 25.2, 31.6];
const GAP = 1; // which span is missing

/** The five answers, as solid letters lying flat, their tops away from the reader. */
function letter(code, tone) {
    const p = new Parts();
    const arc = (r, a, turn, x, y, sx = 1) => p.add('gloss', tone, new TorusGeometry(r, 0.05, 8, 22, a).rotateZ(turn).scale(sx, 1, 1), at(x, y, 0));
    const bar = (w, h, x, y, r = 0) => p.add('gloss', tone, block(w, h, 0.1, 0.025), at(x, y, 0, 0, 0, r));
    if (code === 'A') { bar(0.1, 0.58, -0.105, 0, -0.36); bar(0.1, 0.58, 0.105, 0, 0.36); bar(0.25, 0.09, 0, -0.09); }
    if (code === 'B') { bar(0.1, 0.54, -0.15, 0); arc(0.115, PI, -PI / 2, -0.07, 0.125, 1.25); arc(0.13, PI, -PI / 2, -0.07, -0.125, 1.35); bar(0.12, 0.1, -0.1, 0.24); bar(0.12, 0.1, -0.1, 0); bar(0.12, 0.1, -0.1, -0.25); }
    if (code === 'C') arc(0.22, PI * 1.5, PI / 4, 0.03, 0);
    if (code === 'D') { bar(0.1, 0.54, -0.15, 0); arc(0.22, PI, -PI / 2, -0.12, 0, 1.3); }
    if (code === 'U') { arc(0.16, PI, PI, 0, -0.08); bar(0.1, 0.36, -0.16, 0.09); bar(0.1, 0.36, 0.16, 0.09); }
    const g = p.build();
    g.rotation.x = -PI / 2;
    const all = new Group();
    all.add(g);
    return all;
}

function paper(w = 0.98, d = 1.32) {
    const p = new Parts().add('matt', 0xffffff, block(w, 0.03, d, 0.01));
    p.add('matt', DARK, block(w * 0.3, 0.006, 0.12, 0.002, 1), at(-w * 0.28, 0.017, -d * 0.4));
    for (let i = 0; i < 4; i++) p.add('matt', 0xbfc7d1, block(w * (i === 3 ? 0.45 : 0.78), 0.005, 0.045, 0, 1), at(i === 3 ? -w * 0.165 : 0, 0.017, -d * 0.25 + i * 0.095));
    return p;
}

function site(p) {
    const rnd = random(14);
    // The town the road leads to, already lit
    for (let x = -62; x < 92; x += 4.6) {
        const [h, w] = [5 + rnd() * 11, 3.4 + rnd() * 1.4];
        const z = -31 - rnd() * 7;
        p.add('matt', [0x2d3742, 0x35404c, 0x3d4956][Math.floor(rnd() * 3)], block(w, h, 4, 0.05, 1), at(x, h / 2, z));
        for (let y = 1.4; y < h - 0.9; y += 1.35) for (let i = 0; i < 3; i++) if (rnd() < 0.42) p.add('lit', rnd() < 0.75 ? 0xffd591 : 0xcfe0ff, block(0.5, 0.62, 0.06, 0, 1), at(x + (i - 1) * 1.0, y, z + 2.02));
    }
    // Sand, gravel and earth heaps
    for (const [x, z, r, h, c] of [[-16.5, -9, 3.4, 1.9, 0xc79a62], [-5.4, -10.5, 2.8, 1.5, 0xb98a55], [1.6, -11.5, 3.6, 2.1, 0xc79a62], [37, -10, 4.6, 2.6, 0xb98a55]]) p.add('matt', c, new SphereGeometry(1, 28, 12, 0, PI * 2, 0, PI / 2).scale(r, h, r * 0.8), at(x, 0, z));
    // Site office with a lit window and steps
    p.add('matt', 0xf2f4f6, block(5.4, 2.6, 2.6, 0.06), at(-12.6, 1.65, -7)).add('matt', YELLOW, block(5.46, 0.34, 2.66, 0.05), at(-12.6, 2.82, -7)).add('matt', DARK, block(5.6, 0.12, 2.8, 0.03), at(-12.6, 3.02, -7));
    for (const x of [-14.2, -12.9]) p.add('matt', DARK, block(1.02, 1.0, 0.08, 0.03), at(x, 1.75, -5.7)).add('lit', 0xffe2a0, block(0.88, 0.86, 0.04, 0.01, 1), at(x, 1.75, -5.66));
    p.add('gloss', DARK, block(0.92, 1.95, 0.08, 0.03), at(-11.1, 1.4, -5.7));
    for (let i = 0; i < 2; i++) p.add('matt', 0x8b949e, block(1.1, 0.16, 0.4, 0.02), at(-11.1, 0.12 + i * 0.16, -5.1 - i * 0.28));
    for (const x of [-14.9, -10.3]) for (const z of [-8, -6]) p.add('matt', CONCRETE, block(0.4, 0.36, 0.4, 0.03), at(x, 0.18, z));
    // Pipes, reinforcing steel, timber
    for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1]]) p.add('matt', CONCRETE, new TorusGeometry(0.5, 0.11, 10, 30), at(2.6 + i * 1.24, 0.62 + j * 1.07, -7.4)).add('matt', CONCRETE, drum(0.61, 0.61, 2.4, 28).rotateX(PI / 2), at(2.6 + i * 1.24, 0.62 + j * 1.07, -8.7)).add('matt', 0x2b323a, drum(0.42, 0.42, 0.04, 24).rotateX(PI / 2), at(2.6 + i * 1.24, 0.62 + j * 1.07, -7.48));
    for (let i = 0; i < 16; i++) p.add('gloss', 0x9c6a4a, drum(0.035, 0.035, 5, 6).rotateZ(PI / 2), at(-1.2 + rnd() * 0.3, 0.2 + (i % 4) * 0.075, -5.4 + Math.floor(i / 4) * 0.09));
    for (const x of [-3, 0.6]) p.add('matt', 0xb98a55, block(0.16, 0.15, 0.7, 0.02), at(x, 0.08, -5.25));
    // Barriers and cones along the road
    for (let i = 0; i < 9; i++) {
        const x = 5 + i * 3.6;
        p.add('matt', 0xf4f5f6, block(2.5, 0.55, 0.3, 0.06), at(x, 0.42, 0.5)).add('matt', 0xe0533d, block(0.7, 0.56, 0.31, 0.06), at(x - 0.6, 0.42, 0.5)).add('matt', 0xe0533d, block(0.7, 0.56, 0.31, 0.06), at(x + 0.75, 0.42, 0.5)).add('matt', 0xf4f5f6, block(2.5, 0.16, 0.6, 0.04), at(x, 0.09, 0.5));
        if (i % 3 === 1) p.add('matt', DARK, drum(0.03, 0.03, 0.5, 8), at(x, 0.94, 0.5)).add('lit', 0xffc24a, new SphereGeometry(0.11, 14, 10), at(x, 1.22, 0.5));
    }
    for (const [x, z] of [[-5.2, 3.2], [-6.6, 3.8], [3.4, 1.7], [-14.6, 1.6], [4, 3.4]]) p.add('matt', 0xf0642d, drum(0.045, 0.23, 0.72, 18), at(x, 0.4, z)).add('matt', 0xffffff, drum(0.113, 0.152, 0.16, 18), at(x, 0.46, z)).add('matt', 0xf0642d, block(0.56, 0.06, 0.56, 0.02), at(x, 0.03, z));
    // The road that stays open
    p.add('matt', 0x343c45, block(70, 0.04, 6.4, 0, 1), at(38, 0.02, 4.3));
    for (let i = 0; i < 18; i++) p.add('matt', 0xf4f5f6, block(1.7, 0.012, 0.13, 0, 1), at(5 + i * 3.9, 0.046, 4.3));
    for (const z of [1.3, 7.3]) p.add('matt', YELLOW, block(70, 0.012, 0.1, 0, 1), at(38, 0.046, z));
}

function pier(p, x) {
    p.add('matt', CONCRETE, block(1.9, 0.4, 5.4, 0.06), at(x, 0.2, BZ));
    for (const z of [-1.5, 1.5]) p.add('matt', CONCRETE, drum(0.46, 0.46, DECK - 1.2, 28), at(x, (DECK - 1.2) / 2 + 0.4, BZ + z));
    p.add('matt', CONCRETE, block(1.25, 0.62, 5.3, 0.08), at(x, DECK - 0.5, BZ));
    for (const z of [-1.7, 0, 1.7]) p.add('matt', DARK, block(0.5, 0.12, 0.5, 0.02), at(x, DECK - 0.13, BZ + z));
}
function span(p, x, y = DECK) {
    for (const z of [-1.7, 0, 1.7]) p.add('matt', 0xaeb5bc, block(SPAN - 0.06, 0.62, 0.34, 0.03), at(x, y + 0.24, BZ + z)).add('matt', 0xaeb5bc, block(SPAN - 0.06, 0.12, 0.8, 0.02), at(x, y - 0.04, BZ + z));
    p.add('matt', CONCRETE, block(SPAN - 0.04, 0.24, 5.2, 0.03), at(x, y + 0.66, BZ)).add('matt', 0x343c45, block(SPAN - 0.04, 0.05, 4.4, 0, 1), at(x, y + 0.8, BZ));
    for (const s of [-1, 1]) p.add('matt', CONCRETE, block(SPAN - 0.04, 0.5, 0.2, 0.03), at(x, y + 1.0, BZ + s * 2.5));
    for (let i = 0; i < 2; i++) p.add('matt', 0xf4f5f6, block(1.4, 0.01, 0.1, 0, 1), at(x - 1.6 + i * 3.2, y + 0.83, BZ));
}

function lattice(p, length, size, along) {
    const n = Math.round(length / (size * 1.25));
    const step = length / n;
    const put = (g, a, b, c, ...turn) => p.add('gloss', YELLOW, g, along(a, b, c, ...turn));
    for (const s of [-1, 1]) for (const t of [-1, 1]) put(block(length, 0.1, 0.1, 0.01, 1), length / 2, s * size / 2, t * size / 2);
    const slant = Math.hypot(step, size);
    const lean = Math.atan2(size, step);
    for (let i = 0; i < n; i++) for (const t of [-1, 1]) {
        put(block(slant, 0.055, 0.055, 0, 1), (i + 0.5) * step, 0, t * size / 2, 0, 0, i % 2 ? lean : -lean);
        put(block(slant, 0.055, 0.055, 0, 1), (i + 0.5) * step, t * size / 2, 0, 0, i % 2 ? lean : -lean, 0);
    }
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(0x3a424b));
    const p = new Parts();
    site(p);
    await pause();
    PIERS.forEach((x) => pier(p, x));
    PIERS.slice(0, -1).forEach((x, i) => { if (i !== GAP) span(p, x + SPAN / 2); });
    for (const x of [35, 41.4]) span(p, x);
    // The ramp up to the bridge
    p.add('matt', 0xb98a55, block(1.2, DECK + 0.6, 6.4, 0.05), at(5.2, (DECK + 0.6) / 2 - 0.1, BZ)).add('matt', CONCRETE, block(0.5, DECK + 0.7, 5.8, 0.04), at(5.75, (DECK + 0.7) / 2, BZ));
    const slope = Math.atan2(DECK + 0.8, 15);
    p.add('matt', 0xa67b4b, block(16.2, 5, 5.7, 0.05), at(-1.9, 0.02, BZ, 0, 0, slope)).add('matt', 0x343c45, block(16.2, 0.06, 4.4, 0, 1), at(-1.9 - Math.sin(slope) * 2.52, 0.02 + Math.cos(slope) * 2.52, BZ, 0, 0, slope));
    await pause();
    scene.add(p.build());
    await pause();
    const shade = footing(20, 9, 0.35);
    shade.position.set(18.8, 0.03, BZ);
    scene.add(shade);

    // The register: twenty places, one for every type of document
    const [COLS, ROWS] = [5, 4];
    const REG = [-9.6, 0, -1.9];
    const r = new Parts();
    r.add('gloss', DARK, block(6.9, 5.1, 0.24, 0.1, 3), at(0, 3.15, -0.12)).add('gloss', YELLOW, block(6.92, 0.34, 0.27, 0.08, 3), at(0, 5.5, -0.12));
    for (const x of [-2.7, 2.7]) r.add('matt', 0x8b949e, block(0.18, 1.4, 0.18, 0.02), at(x, 0.5, -0.2)).add('matt', 0x8b949e, block(0.24, 0.12, 1.5, 0.03), at(x, 0.07, -0.1));
    const slot = (i) => [(i % COLS - (COLS - 1) / 2) * 1.32, 4.62 - Math.floor(i / COLS) * 1.14];
    for (let i = 0; i < COLS * ROWS; i++) { const [x, y] = slot(i); r.add('matt', 0x343c45, block(1.18, 0.98, 0.05, 0.05), at(x, y, 0.02)); }
    const register = r.build();
    register.position.set(...REG);
    register.rotation.y = 0.12;
    scene.add(register);
    const card = new Parts().add('matt', 0xffffff, block(1.02, 0.82, 0.04, 0.03)).add('matt', DARK, block(0.34, 0.16, 0.02, 0.02), at(-0.28, 0.25, 0.02));
    for (let i = 0; i < 2; i++) card.add('matt', 0xc3cad2, block(i ? 0.5 : 0.8, 0.06, 0.012, 0, 1), at(i ? -0.15 : 0, 0.03 - i * 0.13, 0.021));
    const many = (geometry, material) => { const m = new InstancedMesh(geometry, material, COLS * ROWS); m.castShadow = true; m.frustumCulled = false; register.add(m); return m; };
    const cards = card.geometries().map(([look, g]) => many(g, looks[look]));
    // A status tab on every card, each with its own colour
    const tabs = many(block(0.3, 0.13, 0.05, 0.05), new MeshStandardMaterial({ roughness: 0.4 }));
    const status = [0, 1, 0, 0, 4, 1, 0, 2, 0, 1, 0, 0, 4, 0, 1, 3, 0, 1, 0, 4].map((i) => new Color(CODES[i][1]));
    tabs.instanceColor = new InstancedBufferAttribute(new Float32Array(status.flatMap((c) => c.toArray())), 3);
    await pause();

    // The table where answers are given
    const DESK = [-1.0, 0, 1.0];
    const table = new Group();
    table.position.set(...DESK);
    const t = new Parts();
    t.add('matt', 0xd9b382, block(9.2, 0.16, 2.3, 0.05), at(0, 1.5, 0, 0.3)).add('matt', DARK, block(9.2, 0.14, 0.12, 0.03), at(0, 1.26, 1.08, 0.3));
    for (const x of [-3.9, 3.9]) t.add('matt', DARK, block(0.14, 1.85, 0.14, 0.02), at(x, 0.92, -0.85)).add('matt', DARK, block(0.14, 1.15, 0.14, 0.02), at(x, 0.58, 0.85)).add('matt', DARK, block(0.12, 0.12, 1.8, 0.02), at(x, 0.35, 0));
    table.add(t.build());
    const top = new Group();
    top.position.y = 1.5;
    top.rotation.x = 0.3;
    table.add(top);
    scene.add(table);
    const under = footing(10.6, 3.4, 0.45);
    under.position.set(DESK[0], 0.03, DESK[2]);
    scene.add(under);
    const sheetParts = paper();
    const answers = CODES.map(([code, tone], i) => {
        const x = (i - 2) * 1.72;
        const sheet = sheetParts.build();
        sheet.position.set(x, 0.1, 0);
        const mark = letter(code, tone);
        mark.position.set(x + 0.1, 0.16, 0.3);
        const stamp = new Parts().add('matt', 0x7a4a2c, new SphereGeometry(0.2, 22, 14), at(0, 0.86, 0)).add('matt', 0x7a4a2c, drum(0.075, 0.13, 0.5, 20), at(0, 0.55, 0)).add('gloss', DARK, block(0.72, 0.18, 0.72, 0.05), at(0, 0.24, 0)).add('gloss', tone, block(0.7, 0.1, 0.7, 0.03), at(0, 0.1, 0)).build();
        stamp.position.set(x + 0.1, 0.2, 0.3);
        top.add(sheet, mark, stamp);
        return { sheet, mark, stamp, x };
    });
    // The document that has to come back gets a new revision on top of the old one
    const revision = sheetParts.build();
    const passed = letter('A', CODES[0][1]);
    top.add(revision, passed);
    await pause();

    const crew = [person({ shirt: YELLOW, legs: 0x2c3a4a, hat: 0xffffff }), person({ shirt: 0xf0642d, legs: 0x2c3a4a, hat: YELLOW, skin: 0xb97f58 }), person({ shirt: YELLOW, legs: 0x39424c, hat: 0xf0642d })];
    crew[0].position.set(-5.7, 0, 0.0);
    crew[1].position.set(DESK[0] - 0.3, 0, DESK[2] - 1.75);
    crew[2].position.set(10.6, 0, -0.6);
    crew[0].rotation.y = -1.9;
    crew[2].rotation.y = 0.9;
    scene.add(...crew);
    const roll = new Parts().add('matt', 0xffffff, drum(0.07, 0.07, 0.9, 14).rotateZ(PI / 2), at(0, -0.6, 0.1)).build();
    crew[2].userData.arms[0].add(roll);

    // A tower crane; its hook hangs over the gap when it has turned
    const tower = [PIERS[GAP] + SPAN / 2 + 6.2, 0, BZ - 4.4];
    const crane = new Parts();
    const HIGH = 15;
    lattice(crane, HIGH, 1.1, (a, b, c, rx = 0, ry = 0, rz = 0) => at(b, a, c, 0, 0, 0).multiply(at(0, 0, 0, 0, 0, PI / 2)).multiply(at(0, 0, 0, rx, ry, rz)));
    crane.add('matt', CONCRETE, block(3.2, 0.7, 3.2, 0.06), at(0, 0.35, 0));
    const mast = crane.build();
    mast.position.set(...tower);
    scene.add(mast);
    const turning = new Group();
    const head = new Parts();
    lattice(head, 12, 0.8, (a, b, c, rx = 0, ry = 0, rz = 0) => at(-a, b + 0.6, c, 0, 0, 0).multiply(at(0, 0, 0, rx, ry, rz)));
    lattice(head, 4.6, 0.8, (a, b, c, rx = 0, ry = 0, rz = 0) => at(a, b + 0.6, c, 0, 0, 0).multiply(at(0, 0, 0, rx, ry, rz)));
    head.add('matt', CONCRETE, block(1.5, 1.7, 1.3, 0.06), at(4, -0.2, 0)).add('gloss', 0xf2f4f6, block(1.2, 1.4, 1.1, 0.1, 3), at(-0.7, -0.7, 0.95)).add('gloss', 0x0d1624, block(0.06, 0.8, 0.9, 0.03), at(-1.29, -0.6, 0.95)).add('gloss', YELLOW, block(0.24, 2.6, 0.24, 0.03), at(0, 2.2, 0)).add('lit', 0xff5a3c, new SphereGeometry(0.13, 14, 10), at(0, 3.6, 0));
    for (const [x, y] of [[-8.5, 1.05], [3.8, 1.05]]) { const l = Math.hypot(x, 3.4 - y); head.add('matt', DARK, block(l, 0.035, 0.035, 0, 1), at(x / 2, (3.4 + y) / 2, 0, 0, 0, Math.atan2(3.4 - y, -x))); }
    turning.add(head.build());
    turning.position.set(tower[0], HIGH, tower[2]);
    scene.add(turning);
    const goal = [PIERS[GAP] + SPAN / 2 - tower[0], BZ - tower[2]];
    const arm = Math.hypot(...goal);
    const over = Math.atan2(goal[1], -goal[0]);
    await pause();

    const piece = new Parts();
    span(piece, 0, 0);
    const load = piece.build();
    load.children.forEach((m) => m.geometry.translate(0, 0, -BZ));
    scene.add(load);
    const rope = new Parts().add('matt', 0x0f1317, drum(0.035, 0.035, 1, 8), at(0, -0.5, 0)).build();
    const slings = new Parts();
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const l = Math.hypot(2.4, 1.9, 2.0); slings.add('matt', 0x0f1317, drum(0.022, 0.022, l, 6), at(x * 1.2, 1.75, z * 0.95).multiply(new Matrix4().lookAt(new Vector3(), new Vector3(x * 2.4, -2, z * 1.9), new Vector3(0, 1, 0))).multiply(at(0, 0, 0, PI / 2))); }
    slings.add('gloss', YELLOW, block(0.42, 0.5, 0.3, 0.06), at(0, 2.95, 0));
    const hook = slings.build();
    scene.add(rope, hook);

    // Stop and go at the foot of the bridge
    const signal = new Parts().add('matt', DARK, drum(0.07, 0.09, 3, 12), at(0, 1.5, 0)).add('gloss', DARK, block(0.56, 1.24, 0.36, 0.08), at(0, 3.4, 0)).build();
    signal.position.set(9.2, 0, -0.5);
    const lamp = (tone, y) => { const g = new Parts().add('lit', tone, new SphereGeometry(0.19, 20, 14).scale(1, 1, 0.5)).build(); g.position.set(0, y, 0.19); signal.add(g); return g; };
    const [stop, go] = [lamp(0xff4a36, 3.68), lamp(0x46e08a, 3.12)];
    scene.add(signal);
    await pause();

    const truck = lorry({ cab: YELLOW, body: 0xf2f4f6, stripe: DARK, long: 4.6 });
    truck.scale.setScalar(1.02);
    const truckShade = footing(8.4, 3, 0.5);
    truck.position.set(30, 0, -10.5);
    truckShade.position.set(30, 0.03, -10.5);
    scene.add(truck, truckShade);
    // Traffic below, and later on the bridge as well
    const traffic = car({ merged: true }).geometries().map(([look, g]) => { const m = new InstancedMesh(g, looks[look], 9); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });

    // Progress, as seven days of bars on a plinth
    const pad = new Parts().add('matt', DARK, block(7.6, 0.24, 2.0, 0.08), at(0, 0.12, 0)).build();
    pad.position.set(-10.2, 0, 3.6);
    pad.rotation.y = 0.12;
    scene.add(pad);
    const days = [[0.35, 0.5], [1.7, 0.7], [2.0, 0.95], [1.5, 0.9], [1.35, 1.35], [0.9, 0.8], [1.8, 1.5]].map(([a, b], i) => [[a, 0x6b4fd0, -0.21], [b, 0x1fa35a, 0.21]].map(([h, tone, dx]) => { const g = new Parts().add('gloss', tone, block(0.36, 1, 0.5, 0.05), at(0, 0.5, 0)).build(); g.position.set((i - 3) * 1.02 + dx, 0.24, 0); g.userData.h = h; pad.add(g); return g; }));

    const k = wide ? 1 : 1.75;
    const near = wide ? 1 : 1.5; // all five answers have to fit on a phone
    const from = (a, far) => a.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([-9.2, 2.9, -1.7], [4.6, 2.2, 17]), [-9.2, 2.9, -1.7], 32],
        [0.22, from([-9.3, 3.0, -1.7], [-0.8, 1.5, 13.5]), [-9.3, 3.0, -1.7], 32],
        [0.32, from([-0.6, 1.5, 1.0], [-0.6, 6.6 * near, 10.6 * near]), [-0.6, 1.5, 1.0], 32],
        [0.5, from([-0.6, 1.5, 1.0], [1.0, 6.9 * near, 11.0 * near]), [-0.6, 1.5, 1.0], 32],
        [0.6, from([14.6, 5.6, -4], [-8, 1.6, 27]), [14.6, 5.6, -4], 33],
        [0.74, from([15, 5.0, -4], [-3.5, 3.2, 26]), [15, 5.0, -4], 33],
        [0.88, from([0.5, 3.4, -1.5], [-7, 13, 35]), [0.5, 3.4, -1.5], 33],
        [1, from([0.8, 3.4, -1.5], [0, 14, 36]), [0.8, 3.4, -1.5], 33],
    ];
    const spot = new Object3D();
    const bump = (v) => (v <= 0 ? 0.0001 : v >= 1 ? 1 : 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2);

    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        const low = Math.max(part(q, 0.35, 0.42) * (1 - part(q, 0.5, 0.56)), part(q, 0.78, 0.86));
        view.centre = wide ? [mix(0.66, 0.67, low), mix(0.54, 0.29, low)] : [0.5, mix(0.42, 0.3, low)];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 10;
        view.far = away + 62;

        // Papers fly from the office to their place in the register.
        for (let i = 0; i < COLS * ROWS; i++) {
            const [x, y] = slot(i);
            const v = part(q, 0.02 + i * 0.0085, 0.075 + i * 0.0085);
            const rest = 1 - v;
            spot.position.set(mix(4.6 - (i % 3) * 0.3, x, v), mix(1.1, y, v) + Math.sin(v * PI) * 1.1, 0.08 + rest * 3.4);
            spot.rotation.set(rest * -1.3, rest * 1.2, rest * (i % 2 ? 1.6 : -1.2));
            spot.scale.setScalar(Math.max(0.0001, clamp(v * 6)));
            spot.updateMatrix();
            cards.forEach((m) => m.setMatrixAt(i, spot.matrix));
            const lit = bump((q - 0.09 - i * 0.0085) / 0.03);
            spot.position.set(x + 0.31, y + 0.25, 0.115);
            spot.rotation.set(0, 0, 0);
            spot.scale.setScalar(lit);
            spot.updateMatrix();
            tabs.setMatrixAt(i, spot.matrix);
        }
        cards.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
        tabs.instanceMatrix.needsUpdate = true;

        // One stamp after the other.
        answers.forEach(({ sheet, mark, stamp, x }, i) => {
            const start = 0.29 + i * 0.026;
            const down = part(q, start, start + 0.016) - part(q, start + 0.022, start + 0.045);
            const gone = part(q, 0.47, 0.52);
            stamp.position.y = 0.2 + (1 - down) * 1.0 + gone * 2.2 + Math.sin(time * 1.6 + i) * 0.03 * (1 - down);
            stamp.scale.setScalar(Math.max(0.0001, 1 - gone));
            mark.scale.setScalar(q > start + 0.016 ? 1 : 0.0001);
            if (i === 2) sheet.rotation.y = mark.rotation.y = part(q, 0.5, 0.54) * 0.16;
            else sheet.position.x = x;
        });
        const again = part(q, 0.5, 0.56);
        revision.visible = again > 0;
        revision.position.set(mix(-5, 0.03, again), 0.27 + Math.sin(again * PI) * 1.1, 0.02);
        revision.rotation.y = (1 - again) * 1.2 - 0.05;
        passed.position.set(0.13, 0.33, 0.32);
        passed.scale.setScalar(bump((q - 0.555) / 0.03));

        // Green light: the crane turns, lowers the span, lets go.
        const free = q > 0.585;
        stop.scale.setScalar(free ? 0.6 : 1);
        go.scale.setScalar(free ? 1 : 0.6);
        stop.visible = !free;
        go.visible = free;
        const swing = part(q, 0.56, 0.66);
        const lower = part(q, 0.65, 0.745);
        const letgo = part(q, 0.76, 0.82);
        const angle = over + (1 - swing) * 0.62 - letgo * 0.45 + Math.sin(time * 0.5) * 0.012 * (1 - lower);
        turning.rotation.y = angle;
        const [hx, hz] = [tower[0] - Math.cos(angle) * arm, tower[2] + Math.sin(angle) * arm];
        const height = mix(9.2, DECK, lower);
        const free2 = lower >= 1;
        load.position.set(free2 ? PIERS[GAP] + SPAN / 2 : hx, height, free2 ? BZ : hz);
        load.rotation.y = free2 ? 0 : (1 - swing) * 0.5 + Math.sin(time * 0.9) * 0.02 * (1 - lower);
        const lift = letgo * 4.6;
        hook.position.set(hx, height + 0.7 + lift, hz);
        rope.position.set(hx, HIGH + 0.2, hz);
        rope.scale.y = Math.max(0.1, HIGH + 0.2 - (height + 0.7 + lift + 3.1));

        const cross = part(q, 0.77, 0.8);
        for (let i = 0; i < 9; i++) {
            const above = i > 5;
            const way = i % 2 ? 1 : -1;
            const run = above ? 34 : 58;
            const d = ((time * (above ? 4.2 : 5.5 + (i % 3)) + i * 13.7) % run);
            spot.position.set((above ? 6 : 5) + (way > 0 ? d : run - d), above ? DECK + 0.83 : 0.05, above ? BZ - way * -1.05 : 4.3 + way * 1.6);
            spot.rotation.set(0, way > 0 ? 0 : PI, 0);
            spot.scale.setScalar(above ? Math.max(0.0001, cross) : 1);
            spot.updateMatrix();
            traffic.forEach((m) => m.setMatrixAt(i, spot.matrix));
        }
        traffic.forEach((m) => { m.instanceMatrix.needsUpdate = true; });

        crew[1].userData.arms[1].rotation.x = -0.7 - 0.5 * Math.max(0, Math.sin(q * 240)) * (q > 0.29 && q < 0.45 ? 1 : 0);
        crew[0].userData.arms[1].rotation.x = -1.3 + Math.sin(time * 1.4) * 0.12;
        crew[2].userData.arms[1].rotation.z = free ? 2.4 + Math.sin(time * 5) * 0.2 : 0.12;
        days.forEach((pair, i) => pair.forEach((g, j) => { g.scale.y = Math.max(0.001, g.userData.h * bump((q - 0.79 - i * 0.012 - j * 0.006) / 0.07)); g.visible = q > 0.79; }));
    };
}
