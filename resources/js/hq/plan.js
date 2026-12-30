// The BackCAPS headquarters: one floor, 24 by 12 metres, 3.4 high.
// x runs from the visitor's end (-12) to reception (+12). The window wall is at z = +6,
// the glass rooms line the core at z = -6, and a walkway runs between them.
import { CylinderGeometry, ExtrudeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { MARK, WORD } from './logo.js';
import { at, box, disc, Kit, make, random } from './shapes.js';

export const H = 3.4;
export const ROOM = { x: 12, z: 6 };
const PI = Math.PI;

// How much light each surface returns, for the baker. Colour comes from the live materials.
export const ALBEDO = {
    ceiling: 0.8, wall: 0.72, dark: 0.12, metal: 0.4, frame: 0.1, oak: 0.45, walnut: 0.2, slat: 0.24, stone: 0.5, carpet: 0.2,
    rug: 0.42, white: 0.74, fabric: 0.3, blue: 0.12, navy: 0.06, paper: 0.8, ceramic: 0.7, leaf: 0.14, bark: 0.18, soil: 0.06, leather: 0.1,
    brass: 0.45, black: 0.04, rack: 0.08, sign: 0.75, glow: 0.8, warm: 0.8, screen: 0.04, art: 0.35, book1: 0.5, book2: 0.12, book3: 0.2, chair: 0.12, floor: 0.34,
};

// Lights that shine on their surroundings: centre, two half sides, strength.
export const LAMPS = [];
const lamp = (c, u, v, power) => LAMPS.push({ c, u, v, power });

const cyl = (r1, r2, h, n = 20, open = false) => new CylinderGeometry(r1, r2, h, n, 1, open);
const tube = (points, r, n = 14, k = 7) => new TubeGeometry(new CatmullRomCurve3(points.map((v) => new Vector3(...v))), n, r, k);

function shell(k) {
    const { x: X, z: Z } = ROOM;
    // Ceiling with a slatted raft above the walkway.
    k.add('ceiling', box(24, 0.1, 12, { r: 0, step: 0.5, skip: 'y+' }), at(0, H + 0.05, 0));
    k.add('wall', box(24, H, 0.12, { r: 0, step: 0.5, skip: 'z-' }), at(0, H / 2, -Z - 0.06));
    k.add('wall', box(0.12, H, 12, { r: 0, step: 0.5, skip: 'x+' }), at(X + 0.06, H / 2, 0));
    k.add('wall', box(0.12, H, 12, { r: 0, step: 0.5, skip: 'x-' }), at(-X - 0.06, H / 2, 0));
    k.add('dark', box(24, 0.09, 0.02, { r: 0.004, step: 0.6 }), at(0, 0.045, -Z + 0.01));

    // Window wall: a low sill, slim mullions, a deep head.
    k.add('stone', box(24, 0.16, 0.42, { r: 0.012, step: 0.4 }), at(0, 0.08, Z - 0.08));
    k.add('frame', box(24, 0.07, 0.14), at(0, H - 0.035, Z));
    k.add('frame', box(24, 0.05, 0.12), at(0, 0.18, Z));
    for (let i = 0; i <= 12; i++) k.add('frame', box(0.06, H - 0.2, 0.16, { step: 0.5 }), at(-X + i * 2, H / 2 + 0.08, Z));
    for (let i = 0; i < 6; i++) k.add('metal', box(3.5, 0.02, 0.05), at(-10 + i * 4, 0.165, Z - 0.2));

    // Baffles and linear light over the walkway.
    for (let i = 0; i < 58; i++) k.add('slat', box(0.05, 0.16, 2.3, { r: 0, step: 0.8, skip: 'y+' }), at(-11.6 + i * 0.405, H - 0.16, -0.5));
    for (const z of [-0.98, -0.02]) {
        k.add('glow', box(22.6, 0.022, 0.05, { r: 0, step: 2 }), at(0, H - 0.25, z));
        for (let i = 0; i < 8; i++) lamp([-9.9 + i * 2.83, H - 0.275, z], [1.41, 0, 0], [0, 0, 0.025], 13);
    }
    // Services: ducts, sprinklers, track.
    k.add('white', cyl(0.17, 0.17, 23, 24).rotateZ(PI / 2), at(0, H - 0.3, 5.0));
    for (let i = 0; i < 9; i++) k.add('metal', cyl(0.182, 0.182, 0.03, 24).rotateZ(PI / 2), at(-10.4 + i * 2.6, H - 0.3, 5.0));
    k.add('white', cyl(0.018, 0.018, 23, 8).rotateZ(PI / 2), at(0, H - 0.1, 1.35));
    for (let i = 0; i < 8; i++) k.add('metal', cyl(0.02, 0.012, 0.07, 8), at(-10 + i * 2.9, H - 0.14, 1.35));
}

function glassRooms(k, glass) {
    const front = -2.2;
    const pane = (x0, x1) => {
        const w = x1 - x0;
        glass.push({ size: [w, H - 0.45], at: [(x0 + x1) / 2, (H - 0.45) / 2 + 0.05, front], turn: 0 });
        k.add('frame', box(w, 0.05, 0.06, { step: 0.6 }), at((x0 + x1) / 2, 0.025, front));
        k.add('frame', box(w, 0.05, 0.06, { step: 0.6 }), at((x0 + x1) / 2, H - 0.4, front));
        const n = Math.max(1, Math.round(w / 1.5));
        for (let i = 0; i <= n; i++) k.add('frame', box(0.035, H - 0.42, 0.05, { step: 0.6 }), at(x0 + (w * i) / n, (H - 0.42) / 2, front));
    };
    k.add('wall', box(17, 0.4, 0.14, { step: 0.6 }), at(-2, H - 0.2, front));
    // Director, meeting (with an open door), servers.
    pane(-10.5, -4.6);
    pane(-4.4, 0.15);
    pane(1.25, 2.6);
    pane(2.8, 6.5);
    // The open door.
    k.in(at(1.25, 0, front, 0, 1.15), () => {
        glass.push({ size: [1.06, H - 0.5], at: [1.25 - 0.53 * Math.cos(1.15), (H - 0.5) / 2 + 0.03, front + 0.53 * Math.sin(1.15)], turn: 1.15 });
        k.add('frame', box(0.03, H - 0.45, 0.045), at(0, (H - 0.45) / 2, 0));
        k.add('frame', box(0.03, H - 0.45, 0.045), at(-1.06, (H - 0.45) / 2, 0));
        k.add('metal', cyl(0.012, 0.012, 0.5, 10), at(-0.98, 1.1, 0.05));
        k.add('metal', cyl(0.012, 0.012, 0.5, 10), at(-0.98, 1.1, -0.05));
    });
    k.add('dark', box(0.08, 0.13, 0.02), at(0.02, 1.15, front + 0.04));
    for (const x of [-4.5, 2.7, 6.6]) k.add('wall', box(0.14, H, 3.8, { step: 0.45 }), at(x, H / 2, -4.1));
    k.add('wall', box(0.14, H, 3.8, { step: 0.45 }), at(-10.6, H / 2, -4.1));

    // Carpet in the rooms and under the desks.
    const carpet = (x, z, w, d, mat = 'carpet') => k.add(mat, box(w, 0.016, d, { r: 0.005, step: 0.16, skip: 'y-' }), at(x, 0.008, z));
    carpet(-7.55, -4.1, 5.85, 3.7);
    carpet(-0.9, -4.1, 6.95, 3.7);
    carpet(-2.2, 3.05, 12.6, 4.5);
    carpet(7.7, 3.45, 3.7, 3.1, 'rug');

    // Recessed panels light the rooms.
    const panel = (x, z, w, d, power) => {
        k.add('glow', box(w, 0.012, d, { r: 0, step: 1 }), at(x, H - 0.006, z));
        k.add('frame', box(w + 0.05, 0.02, d + 0.05, { step: 1 }), at(x, H + 0.002, z));
        lamp([x, H - 0.02, z], [w / 2, 0, 0], [0, 0, d / 2], power);
    };
    for (const x of [-9, -6.2]) panel(x, -4.2, 1.2, 0.16, 11);
    for (const x of [-2.8, 1.0]) panel(x, -4.2, 0.16, 2.2, 8);
    panel(4.6, -3.1, 2.6, 0.1, 6);
}

function chair(k, list, x, z, turn, s = 1.02) {
    list.push({ model: 'chair', x, y: 0.016, z, turn, s });
}

function monitor(k, x, z, turn, name, w = 0.62) {
    k.in(at(x, 0.74, z, 0, turn), () => {
        k.add('metal', cyl(0.018, 0.018, 0.3, 12), at(0, 0.15, -0.09));
        k.add('metal', cyl(0.05, 0.055, 0.012, 20), at(0, 0.006, -0.09));
        k.add('metal', box(0.03, 0.03, 0.09), at(0, 0.29, -0.05));
        k.add('black', box(w, 0.36, 0.022, { r: 0.006 }), at(0, 0.32, 0));
        k.mark(`screen:${name}`, at(0, 0.32, 0.0118));
        lamp([...new Vector3(0, 0.32, 0.02).applyMatrix4(k.stack.at(-1)).toArray()], new Vector3(w / 2.2, 0, 0).transformDirection(k.stack.at(-1)).multiplyScalar(w / 2.2).toArray(), [0, 0.15, 0], 0.35);
    });
}

function keyboard(k, x, z, turn) {
    k.in(at(x, 0.74, z, 0, turn), () => {
        k.add('metal', box(0.36, 0.012, 0.12), at(0, 0.008, 0));
        for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) k.add('white', box(0.022, 0.007, 0.022, { r: 0 }), at(-0.162 + c * 0.027, 0.0175, -0.041 + r * 0.027));
        k.add('white', new SphereGeometry(0.03, 14, 8, 0, PI * 2, 0, PI / 2).scale(1, 0.62, 1.7), at(0.26, 0.0, 0.01));
        k.add('dark', box(0.2, 0.003, 0.2, { r: 0 }), at(0.27, 0.0015, 0.01));
    });
}

const mug = (k, mat, x, y, z, a = 0) => k.in(at(x, y, z, 0, a), () => {
    k.add(mat, cyl(0.04, 0.034, 0.09, 24), at(0, 0.045, 0));
    k.add('soil', disc(0.034, 0.0905, 20, 1));
    k.add(mat, new TorusGeometry(0.025, 0.006, 8, 18), at(0.046, 0.046, 0));
});

function books(k, rnd, x, y, z, width, turn = 0, tall = 0.26) {
    k.in(at(x, y, z, 0, turn), () => {
        let p = -width / 2;
        while (p < width / 2 - 0.05) {
            const w = 0.018 + rnd() * 0.034;
            const h = tall * (0.72 + rnd() * 0.28);
            const lean = rnd() < 0.07 ? 0.16 : 0;
            k.add(['book1', 'book2', 'book3', 'paper', 'blue'][Math.floor(rnd() * 5)], box(w, h, 0.15 + rnd() * 0.05, { r: 0.002, step: 1 }), at(p + w / 2 + lean * 0.1, h / 2, 0, 0, 0, -lean));
            p += w + 0.002 + (rnd() < 0.08 ? 0.09 : 0) + lean * 0.2;
        }
    });
}

function leaf(length, width, droop) {
    const position = [];
    const uv = [];
    const index = [];
    const rows = 5;
    for (let i = 0; i <= rows; i++) {
        const t = i / rows;
        const w = width * Math.sin(PI * Math.min(1, 0.08 + t * 0.92)) ** 0.75;
        const y = -droop * t * t * length;
        for (const s of [-1, 0, 1]) {
            position.push(s * w, y + Math.abs(s) * w * 0.28, t * length);
            uv.push(s * 0.5 + 0.5, t);
        }
        if (i < rows) {
            const k = i * 3;
            index.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5);
        }
    }
    return make(position, null, uv, index);
}

function plant(k, { x, z, y = 0, h, kind, seed, pot = 0.2, mat = 'white' }) {
    const rnd = random(seed);
    k.in(at(x, y, z), () => {
        k.add(mat, cyl(pot, pot * 0.8, pot * 1.7, 36), at(0, pot * 0.85, 0));
        k.add('soil', disc(pot * 0.92, pot * 1.62, 24, 2));
        const top = pot * 1.62;
        if (kind === 'fig') {
            // A few stems with large leaves turning towards the light.
            for (let s = 0; s < 4; s++) {
                const a = s * 1.7 + rnd();
                const height = h * (0.7 + rnd() * 0.3);
                const lean = 0.1 + rnd() * 0.16;
                k.add('bark', tube([[0, top, 0], [Math.cos(a) * lean * 0.4, top + height * 0.5, Math.sin(a) * lean * 0.4], [Math.cos(a) * lean, top + height, Math.sin(a) * lean]], 0.012));
                const count = Math.round(height * 13);
                for (let i = 0; i < count; i++) {
                    const t = 0.3 + (i / count) * 0.7;
                    const turn = i * 2.4 + rnd() * 0.5;
                    const size = 0.25 + rnd() * 0.14;
                    k.add('leaf', leaf(size, size * 0.36, 0.4 + rnd() * 0.4), at(Math.cos(a) * lean * t, top + height * t, Math.sin(a) * lean * t, -0.75 + t * 0.35 - rnd() * 0.3, turn, (rnd() - 0.5) * 0.4));
                }
            }
        } else if (kind === 'palm') {
            for (let i = 0; i < 15; i++) {
                const turn = i * 2.4;
                const up = 0.45 + rnd() * 0.85;
                const length = h * (0.65 + rnd() * 0.4);
                k.in(at(0, top, 0, 0, turn), () => {
                    const pts = [0, 0.33, 0.66, 1].map((t) => [0, Math.sin(up) * length * t - t * t * length * 0.33, Math.cos(up) * length * t * 0.9]);
                    k.add('leaf', tube(pts, 0.005, 8, 5));
                    for (let j = 3; j < 15; j++) {
                        const t = j / 15;
                        const py = Math.sin(up) * length * t - t * t * length * 0.33;
                        const pz = Math.cos(up) * length * t * 0.9;
                        for (const side of [-1, 1]) k.add('leaf', leaf(0.24 * Math.sin(PI * t) + 0.07, 0.014, 0.5), at(0, py, pz, 0.12, side * (1.15 - t * 0.55)));
                    }
                });
            }
        } else {
            for (let i = 0; i < 13; i++) {
                const size = h * (0.6 + rnd() * 0.45);
                k.add('leaf', leaf(size, 0.02 + pot * 0.09, 0.16), at((rnd() - 0.5) * pot, top, (rnd() - 0.5) * pot, -1.25 - rnd() * 0.3, i * 2.4));
            }
        }
    });
}

const PHONE = (k, x, z, turn) => k.add('black', box(0.074, 0.009, 0.152, { r: 0.004 }), at(x, 0.7445, z, 0, turn));

function workspace(k, list) {
    const rnd = random(77);
    // Four benches at right angles to the windows, two seats on each side.
    [-7.1, -3.5, 0.1, 3.7].forEach((x, b) => {
        k.add('oak', box(1.6, 0.032, 3.5, { r: 0.008, step: 0.12 }), at(x, 0.724, 3.05));
        for (const z of [1.42, 3.05, 4.68]) {
            k.add('white', box(1.36, 0.05, 0.05), at(x, 0.68, z));
            for (const s of [-1, 1]) {
                k.add('white', box(0.055, 0.66, 0.055), at(x + s * 0.68, 0.34, z));
                k.add('white', box(0.07, 0.03, 0.34), at(x + s * 0.68, 0.028, z));
            }
        }
        k.add('fabric', box(0.034, 0.36, 3.3, { r: 0.012, step: 0.2 }), at(x, 0.93, 3.05));
        k.add('metal', box(0.09, 0.05, 3.1, { step: 1 }), at(x, 0.62, 3.05));
        // Pendant line above each bench.
        k.add('frame', box(0.05, 0.05, 3.2, { step: 1 }), at(x, 2.42, 3.05));
        k.add('warm', box(0.036, 0.006, 3.14, { r: 0, step: 1 }), at(x, 2.393, 3.05));
        for (const z of [1.7, 4.4]) k.add('frame', cyl(0.004, 0.004, H - 2.44, 5), at(x, (H + 2.44) / 2, z));
        lamp([x, 2.38, 3.05], [0, 0, 1.57], [0.018, 0, 0], 15);

        for (const [s, z, seat] of [[-1, 2.15, 0], [-1, 3.9, 1], [1, 2.2, 2], [1, 3.95, 3]]) {
            const n = b * 4 + seat;
            const face = s < 0 ? -PI / 2 : PI / 2;
            const jig = (rnd() - 0.5) * 0.12;
            if (n % 5 === 2) {
                monitor(k, x + s * 0.24, z - 0.36, face + 0.16 * s, `${n}a`, 0.56);
                monitor(k, x + s * 0.24, z + 0.3, face - 0.16 * s, `${n}b`, 0.56);
            } else {
                monitor(k, x + s * 0.24, z + jig, face + jig, `${n}a`, 0.68);
            }
            keyboard(k, x + s * 0.55, z + jig, face);
            chair(k, list, x + s * (1.02 + rnd() * 0.16), z + (rnd() - 0.5) * 0.2, face + PI + (rnd() - 0.5) * 0.9 + PI);
            if (rnd() < 0.75) mug(k, rnd() < 0.5 ? 'ceramic' : 'navy', x + s * (0.4 + rnd() * 0.1), 0.74, z + 0.45 + rnd() * 0.1, rnd() * 6);
            if (rnd() < 0.6) {
                k.add(['navy', 'dark', 'book1'][n % 3], box(0.15, 0.014, 0.21, { r: 0.003 }), at(x + s * 0.56, 0.747, z - 0.5, 0, rnd() - 0.5));
                k.add('metal', cyl(0.004, 0.004, 0.14, 8).rotateZ(PI / 2), at(x + s * 0.56, 0.759, z - 0.5, 0, rnd() * 3));
            }
            if (rnd() < 0.5) PHONE(k, x + s * 0.64, z + 0.38, rnd() * 0.8);
            if (n % 4 === 1) plant(k, { x: x + s * 0.2, z: z - 0.68, y: 0.74, h: 0.2, kind: 'blade', seed: n + 40, pot: 0.045 });
            if (n % 6 === 0) k.in(at(x + s * 0.3, 0.74, z + 0.72, 0, face), () => {
                // Headphones on a stand
                k.add('metal', cyl(0.045, 0.05, 0.012, 20), at(0, 0.006, 0));
                k.add('metal', cyl(0.006, 0.006, 0.24, 8), at(0, 0.12, 0));
                k.add('black', new TorusGeometry(0.075, 0.009, 8, 20, PI), at(0, 0.2, 0));
                for (const e of [-1, 1]) k.add('leather', cyl(0.036, 0.036, 0.03, 18).rotateZ(PI / 2), at(e * 0.075, 0.185, 0));
            });
        }
    });
    k.mark('intake', at(-3.5 + 0.55, 0.742, 1.62));
    k.mark('schedule', at(0.1 - 0.42, 0.742, 1.6));
    // Letter tray at the intake desk, where a request arrives.
    k.in(at(-2.95, 0.74, 1.5, 0, 0.1), () => {
        k.add('oak', box(0.34, 0.012, 0.25, { r: 0.003 }), at(0, 0.008, 0));
        for (const s of [-1, 1]) k.add('oak', box(0.012, 0.055, 0.25, { r: 0.003 }), at(s * 0.164, 0.034, 0));
        k.add('oak', box(0.34, 0.055, 0.012, { r: 0.003 }), at(0, 0.034, 0.12));
    });
    // A week in wooden tiles at the scheduling desk. One place on Friday is open.
    k.in(at(0.42, 0.74, 1.62, 0, Math.PI - 0.22), () => k.in(at(0, 0.014, 0, -0.26), () => {
        k.add('walnut', box(0.56, 0.4, 0.02), at(0, 0.2, -0.012));
        k.add('oak', box(0.56, 0.026, 0.06), at(0, 0.004, 0.012));
        for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) {
            const spot = at(-0.208 + c * 0.104, 0.335 - r * 0.086, 0.007);
            if ((c === 4 && r === 2) || (c === 1 && r === 1) || (c === 3 && r === 3)) k.mark(`tile:${c}${r}`, spot);
            else k.add((c * 3 + r * 2) % 5 === 1 ? 'blue' : 'oak', box(0.088, 0.07, 0.014, { r: 0.004 }), spot);
        }
    }));
}

function meetingRoom(k, list) {
    const [cx, cz] = [-1.0, -4.15];
    k.in(at(cx, 0.016, cz), () => {
        k.add('walnut', box(3.3, 0.045, 1.2, { r: 0.016, step: 0.09 }), at(0, 0.735, 0));
        for (const s of [-1, 1]) {
            k.add('dark', box(0.07, 0.68, 0.8, { step: 0.3 }), at(s * 1.05, 0.36, 0));
            k.add('dark', box(0.34, 0.02, 0.86), at(s * 1.05, 0.01, 0));
        }
        k.add('dark', box(0.5, 0.008, 0.14), at(0.15, 0.7605, 0));
        k.add('black', cyl(0.06, 0.066, 0.03, 28), at(-0.55, 0.773, 0));
        for (const [x, z] of [[-1.2, 0.32], [-0.85, -0.36], [1.25, -0.3]]) {
            k.add('paper', box(0.21, 0.006, 0.297, { r: 0, step: 0.3 }), at(x, 0.761, z, 0, 0.2 * x));
            k.add('metal', cyl(0.004, 0.004, 0.14, 8).rotateZ(PI / 2), at(x + 0.05, 0.768, z, 0, 0.9));
        }
        mug(k, 'ceramic', -0.75, 0.758, 0.38, 1);
        mug(k, 'navy', 1.0, 0.758, 0.34, 3);
        k.mark('review', at(0.35, 0.759, 0.24));
        // Ring light above the table.
        k.add('frame', new TorusGeometry(0.62, 0.022, 10, 56).rotateX(PI / 2).scale(1.7, 1, 0.62), at(0, 1.98, 0));
        k.add('warm', new TorusGeometry(0.62, 0.012, 8, 56).rotateX(PI / 2).scale(1.7, 1, 0.62), at(0, 1.965, 0));
        for (const s of [-1, 1]) k.add('frame', cyl(0.003, 0.003, 1.4, 5), at(s * 0.9, 2.68, 0));
        lamp([cx, 1.96, cz], [1.05, 0, 0], [0, 0, 0.38], 7);
    });
    for (const x of [-2.1, -1.0, 0.1]) {
        chair(k, list, cx + 1 + x + 0.05, cz + 1.02, PI + x * 0.14 + PI);
        chair(k, list, cx + 1 + x - 0.04, cz - 1.02, x * 0.16 + PI);
    }
    // Display wall
    k.add('slat', box(2.9, 2.0, 0.05, { step: 0.4 }), at(-1.0, 1.6, -5.96));
    for (let i = 0; i < 36; i++) k.add('slat', box(0.045, 2.0, 0.03, { r: 0.004, step: 0.5 }), at(-2.4 + i * 0.08, 1.6, -5.92));
    k.add('black', box(1.9, 1.08, 0.05, { step: 0.5 }), at(-1.0, 1.62, -5.87));
    k.mark('screen:wall', at(-1.0, 1.62, -5.844));
    lamp([-1, 1.62, -5.83], [0.9, 0, 0], [0, 0.5, 0], 1.4);
    k.add('black', box(0.26, 0.05, 0.05), at(-1.0, 1.05, -5.86));
    // Whiteboard on the side wall
    k.add('metal', box(0.02, 1.16, 1.86, { step: 0.5 }), at(2.62, 1.55, -4.2));
    k.add('white', box(0.012, 1.1, 1.8, { r: 0, step: 0.3 }), at(2.605, 1.55, -4.2));
    k.mark('board', at(2.597, 1.55, -4.2, 0, -PI / 2));
    // Acoustic panels
    for (let i = 0; i < 4; i++) k.add(i === 2 ? 'blue' : 'fabric', box(0.05, 1.9, 0.72, { r: 0.012, step: 0.35 }), at(-4.41, 1.65, -5.35 + i * 0.77));
    plant(k, { x: 2.15, z: -5.5, h: 1.25, kind: 'fig', seed: 5, pot: 0.19 });
}

function directorsOffice(k, list) {
    const rnd = random(12);
    k.in(at(-7.5, 0.016, -4.3), () => {
        k.add('walnut', box(2.1, 0.05, 0.95, { r: 0.012, step: 0.12 }), at(0, 0.735, 0));
        k.add('walnut', box(0.05, 0.7, 0.85, { step: 0.3 }), at(-1.0, 0.36, 0));
        k.add('walnut', box(0.5, 0.6, 0.78, { step: 0.3 }), at(0.74, 0.4, 0));
        k.add('brass', box(1.4, 0.03, 0.02), at(-0.28, 0.6, 0.38));
        monitor(k, -0.1, -0.12, PI, 'director', 0.76);
        books(k, rnd, -0.8, 0.76, 0.26, 0.3, 0.2, 0.05);
        k.in(at(0.72, 0.76, 0.1), () => {
            k.add('brass', cyl(0.075, 0.08, 0.014, 28), at(0, 0.007, 0));
            k.add('brass', cyl(0.006, 0.006, 0.36, 8), at(0, 0.18, 0));
            k.add('ceramic', new SphereGeometry(0.15, 28, 12, 0, PI * 2, 0, PI / 2).scale(1, 0.62, 1), at(0, 0.32, 0));
            k.add('warm', disc(0.13, 0.322, 24, 1).scale(1, 1, 1));
        });
        lamp([-6.78, 1.05, -4.2], [0.1, 0, 0], [0, 0, 0.1], 1.6);
    });
    chair(k, list, -7.55, -5.15, 0.25 + PI, 1.08);
    list.push({ model: 'armchair', x: -8.3, y: 0.03, z: -2.95, turn: PI + 0.35, s: 0.9 }, { model: 'armchair', x: -6.7, y: 0.03, z: -2.95, turn: PI - 0.35, s: 0.9 });
    k.add('rug', box(3.5, 0.014, 1.7, { r: 0.005, step: 0.16, skip: 'y-' }), at(-7.5, 0.022, -3.25));
    // Shelves the full width of the back wall
    k.add('walnut', box(5.4, 2.5, 0.03, { step: 0.4 }), at(-7.55, 1.4, -5.97));
    for (let s = 0; s < 5; s++) k.add('walnut', box(5.4, 0.032, 0.3, { step: 0.3 }), at(-7.55, 0.5 + s * 0.52, -5.82));
    for (let i = 0; i < 6; i++) k.add('walnut', box(0.032, 2.12, 0.3, { step: 0.4 }), at(-10.23 + i * 1.072, 1.54, -5.82));
    k.add('walnut', box(5.4, 0.42, 0.34, { step: 0.4 }), at(-7.55, 0.26, -5.8));
    for (let s = 0; s < 4; s++) for (let c = 0; c < 5; c++) {
        const [x, y] = [-9.694 + c * 1.072, 0.517 + s * 0.52];
        const kind = (s * 5 + c * 3) % 7;
        if (kind < 4) books(k, rnd, x + (rnd() - 0.5) * 0.2, y, -5.83, 0.55 + rnd() * 0.35, 0, 0.34);
        else if (kind === 4) plant(k, { x, z: -5.82, y, h: 0.3, kind: 'blade', seed: s * 9 + c, pot: 0.07, mat: 'ceramic' });
        else if (kind === 5) k.add('ceramic', new SphereGeometry(0.12, 28, 18).scale(1, 1.2, 1), at(x, y + 0.14, -5.82));
        else k.add('art', box(0.3, 0.36, 0.02), at(x, y + 0.19, -5.86, -0.1));
        k.add('warm', box(0.98, 0.006, 0.012, { r: 0, step: 1 }), at(x, y + 0.482, -5.7));
    }
    for (let s = 0; s < 4; s++) lamp([-7.55, 0.99 + s * 0.52, -5.7], [2.6, 0, 0], [0, 0, 0.01], 2.2);
}

function servers(k) {
    for (let r = 0; r < 5; r++) {
        k.in(at(3.25 + r * 0.66, 0, -5.3), () => {
            k.add('rack', box(0.62, 2.2, 0.95, { r: 0.008, step: 0.4 }), at(0, 1.1, 0));
            k.add('black', box(0.52, 2.06, 0.02, { step: 0.5 }), at(0, 1.11, 0.476));
            for (let u = 0; u < 15; u++) {
                k.add(u % 4 === 3 ? 'black' : 'rack', box(0.49, 0.108, 0.02, { r: 0.004 }), at(0, 0.2 + u * 0.13, 0.49));
                k.mark(`unit:${r}:${u}`, at(0, 0.2 + u * 0.13, 0.5015));
            }
        });
    }
    k.add('metal', box(3.4, 0.05, 0.4, { step: 0.6 }), at(4.6, 2.55, -5.2));
    for (let i = 0; i < 9; i++) k.add(i % 3 ? 'black' : 'blue', tube([[3 + i * 0.38, 2.2, -5.4], [3.05 + i * 0.38, 2.4, -5.35], [3.3 + i * 0.36, 2.58, -5.25 + (i % 3) * 0.08], [4.2 + i * 0.2, 2.6, -5.25 + (i % 3) * 0.08]], 0.012, 12, 6));
}

function lounge(k, list) {
    list.push({ model: 'armchair', x: 6.75, y: 0.016, z: 2.6, turn: 0.5, s: 0.92 }, { model: 'armchair', x: 8.75, y: 0.016, z: 2.65, turn: -0.5, s: 0.92 }, { model: 'armchair', x: 7.75, y: 0.016, z: 4.75, turn: PI, s: 0.92 });
    list.push({ model: 'coffeetable', x: 7.75, y: 0.016, z: 3.6, turn: 0, s: 0.4 }, { model: 'floorlamp', x: 5.95, y: 0.016, z: 4.6, turn: 0, s: 1.66 });
    lamp([5.95, 1.42, 4.6], [0.16, 0, 0], [0, 0, 0.16], 3.4);
    k.add('book1', box(0.2, 0.02, 0.27, { r: 0.003 }), at(7.5, 0.427, 3.62, 0, 0.3));
    k.add('navy', box(0.19, 0.018, 0.26, { r: 0.003 }), at(7.51, 0.446, 3.61, 0, 0.12));
    mug(k, 'ceramic', 8.0, 0.417, 3.52, 2);
    k.mark('steam', at(8.0, 0.52, 3.52));
    plant(k, { x: 9.6, z: 5.2, h: 1.9, kind: 'palm', seed: 31, pot: 0.27, mat: 'dark' });
    plant(k, { x: 5.5, z: 5.35, h: 1.5, kind: 'fig', seed: 32, pot: 0.23 });
}

function reception(k, list) {
    const SX = 11.94;
    // Timber wall with the logo.
    k.add('dark', box(0.04, H, 7.2, { step: 0.5 }), at(SX, H / 2, -0.6));
    for (let i = 0; i < 80; i++) k.add('slat', box(0.035, H - 0.1, 0.048, { r: 0.004, step: 0.5 }), at(SX - 0.035, H / 2, -4.15 + i * 0.09));
    const sign = (d, depth, mat, scale, x, y, z) => {
        const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`);
        for (const path of paths) for (const shape of SVGLoader.createShapes(path)) {
            const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 5 });
            k.add(mat, g.scale(scale, -scale, 1).translate(-1604 * scale, 0, 0), at(x, y, z, 0, -PI / 2));
        }
    };
    const s = 0.00066;
    sign(MARK, 0.05, 'sign', s, SX - 0.2, 2.98, -0.55);
    sign(WORD, 0.05, 'sign', s, SX - 0.2, 1.62, -0.55);
    // Light behind the sign
    for (const [y, w] of [[2.25, 0.75], [1.5, 0.9]]) lamp([SX - 0.12, y, -0.55], [0, 0, w], [0, 0.32, 0], 3.2);

    // Counter: stone front, oak top, a line of light at the foot.
    k.in(at(9.4, 0, -0.55), () => {
        k.add('stone', box(0.7, 1.02, 3.6, { r: 0.014, step: 0.16 }), at(0, 0.56, 0));
        k.add('oak', box(0.86, 0.045, 3.72, { r: 0.01, step: 0.14 }), at(-0.02, 1.09, 0));
        k.add('dark', box(0.6, 0.06, 3.5), at(0.02, 0.03, 0));
        k.add('warm', box(0.012, 0.012, 3.46, { r: 0, step: 1 }), at(-0.33, 0.045, 0));
        k.add('book1', box(0.2, 0.02, 0.28), at(-0.16, 1.123, 1.1, 0, 0.3));
        k.add('ceramic', cyl(0.05, 0.08, 0.24, 28), at(-0.1, 1.23, -1.3));
        for (let i = 0; i < 7; i++) k.add('leaf', leaf(0.3 + (i % 3) * 0.05, 0.04, 0.5), at(-0.1, 1.34, -1.3, -1.05, i * 0.9));
    });
    lamp([9.02, 0.05, -0.55], [0, 0, 1.73], [0.03, 0, 0], 2.2);
    monitor(k, 9.62, -0.1, PI / 2, 'reception', 0.5);
    // Pendants
    for (const z of [-1.7, -0.55, 0.6]) {
        k.in(at(9.3, 2.2, z), () => {
            k.add('dark', cyl(0.05, 0.19, 0.24, 36, true), at(0, 0.12, 0));
            k.add('brass', cyl(0.052, 0.052, 0.05, 20), at(0, 0.26, 0));
            k.add('warm', new SphereGeometry(0.062, 20, 12), at(0, 0.06, 0));
            k.add('frame', cyl(0.004, 0.004, H - 2.48, 5), at(0, (H - 2.2) / 2 + 0.14, 0));
        });
        lamp([9.3, 2.21, z], [0.11, 0, 0], [0, 0, 0.11], 4.2);
    }
    plant(k, { x: 11.2, z: 3.6, h: 1.8, kind: 'fig', seed: 61, pot: 0.27, mat: 'dark' });
    plant(k, { x: 11.2, z: -4.9, h: 1.8, kind: 'palm', seed: 63, pot: 0.27 });
    chair(k, list, 10.35, -0.5, PI / 2 + 0.3);
}

function walkway(k, list) {
    // Low planter between the desks and the walkway.
    for (const [x, w] of [[-9.55, 1.9], [5.35, 0.9]]) {
        k.add('white', box(w, 0.42, 0.34, { r: 0.012, step: 0.25 }), at(x, 0.21, 1.15));
        for (let i = 0; i < w * 5; i++) plant(k, { x: x - w / 2 + 0.12 + i * 0.2, z: 1.15, y: 0.3, h: 0.42, kind: 'blade', seed: 90 + i + Math.round(x), pot: 0.07, mat: 'white' });
    }
    // Coffee point and printer by the left wall, art on the wall
    list.push({ model: 'cart', x: -11.35, y: 0, z: 0.1, turn: PI / 2, s: 0.86 });
    k.add('white', box(0.5, 0.72, 1.5, { step: 0.3 }), at(-11.7, 0.36, 2.6));
    k.add('oak', box(0.54, 0.03, 1.56, { step: 0.2 }), at(-11.7, 0.735, 2.6));
    list.push({ model: 'printer', x: -11.68, y: 0.75, z: 2.9, turn: PI / 2, s: 0.5 });
    plant(k, { x: -11.3, z: 5.1, h: 1.7, kind: 'fig', seed: 71, pot: 0.25 });
}

const turn = () => new Promise((next) => { setTimeout(next); });
export async function build() {
    const k = new Kit();
    const list = [];
    const glass = [];
    LAMPS.length = 0;
    // Room by room, with a pause after each, so the page stays responsive meanwhile.
    for (const room of [() => shell(k), () => glassRooms(k, glass), () => workspace(k, list), () => meetingRoom(k, list), () => directorsOffice(k, list), () => servers(k), () => lounge(k, list), () => reception(k, list), () => walkway(k, list)]) {
        room();
        await turn();
    }
    return { parts: k.parts, spots: k.spots, list, glass, lamps: LAMPS.slice() };
}
