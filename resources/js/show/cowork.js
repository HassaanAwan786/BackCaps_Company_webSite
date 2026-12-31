// Krixsen Cowork: an office floor seen from above. A free room is found, booked, and used.
import { Group, Mesh, MeshPhysicalMaterial, SphereGeometry } from 'three';
import { at } from '../hq/shapes.js';
import { Parts, block, drum, person } from './kit.js';
import { mix, part, pause, pop, track } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const INK = 0x20304a;
const WOOD = 0xc4935f;
const FREE = 0x2fbf86;
const TAKEN = 0xf0705a;
const GOLD = 0xffc145;
export const colour = 0xf1dfc4;
export const light = { sky: 0xffffff, floor: 0xe9d2b0, fill: 1.15, sun: 0xffeed4, power: 2.5, room: 0.42, from: [-11, 20, 12], reach: 17 };
const ROOMS = [[-5.4, 0x4a86e8], [-1.8, 0x2f8f83], [1.8, 0xff8a5c], [5.4, 0x8f6be0]];
const MINE = 2;

function plant(p, x, z, s = 1) {
    p.add('matt', 0xffffff, drum(0.26 * s, 0.19 * s, 0.44 * s, 24), at(x, 0.26 + 0.22 * s, z));
    for (let i = 0; i < 11; i++) p.add('leafy', i % 2 ? 0x3f9a5a : 0x5cb87a, new SphereGeometry(0.36 * s, 14, 8).scale(1.15, 0.12, 0.34), at(x + Math.cos(i * 2.4) * 0.22 * s, 0.26 + (0.6 + (i % 4) * 0.2) * s, z + Math.sin(i * 2.4) * 0.22 * s, 0, -i * 2.4, 0.75));
}
function chair(p, x, z, tone, turn = 0) {
    const m = at(x, 0.26, z, 0, turn);
    const put = (c, g, ...a) => p.add('matt', c, g, m.clone().multiply(at(...a)));
    put(tone, block(0.48, 0.1, 0.46, 0.04), 0, 0.5, 0);
    put(tone, block(0.46, 0.5, 0.08, 0.03), 0, 0.8, -0.22, -0.1);
    put(INK, drum(0.035, 0.035, 0.46, 10), 0, 0.25, 0);
    put(INK, drum(0.2, 0.22, 0.04, 20), 0, 0.03, 0);
}
function floor() {
    const p = new Parts();
    p.add('matt', 0xffffff, block(15.6, 0.24, 10.4, 0.06), at(0, 0.12, 0.6));
    for (let i = 0; i < 26; i++) p.add('matt', i % 2 ? 0xe3c49b : 0xdcb98c, block(0.585, 0.02, 10, 0, 1), at(-7.31 + i * 0.585, 0.25, 0.6));
    for (const [x, tone] of ROOMS) {
        p.add('matt', 0xffffff, block(3.5, 2.5, 0.14, 0.03), at(x, 1.5, -4.2)).add('matt', tone, block(3.3, 0.03, 3.2, 0.01, 1), at(x, 0.27, -2.45));
        p.add('matt', WOOD, block(1.9, 0.1, 0.95, 0.05), at(x, 1.02, -2.7)).add('matt', INK, drum(0.07, 0.07, 0.72, 14), at(x, 0.64, -2.7)).add('matt', INK, drum(0.42, 0.46, 0.05, 28), at(x, 0.29, -2.7));
        for (const s of [-1, 1]) { chair(p, x + s * 0.48, -3.45, tone); chair(p, x + s * 0.48, -1.95, tone, PI); }
        p.add('gloss', INK, block(1.5, 0.86, 0.07, 0.03), at(x, 1.9, -4.09)).add('lit', 0xdcebff, block(1.4, 0.76, 0.02, 0.01), at(x, 1.9, -4.045));
    }
    for (let i = 0; i < 5; i++) p.add('matt', 0xffffff, block(0.12, 2.5, 3.4, 0.03), at(-7.2 + i * 3.6, 1.5, -2.5));
    // The open part: a long table, sofas, a coffee bar
    p.add('matt', WOOD, block(4.6, 0.12, 1.3, 0.05), at(-3.6, 1.02, 3.1));
    for (const x of [-5.5, -1.7]) p.add('matt', INK, block(0.1, 0.76, 1.1, 0.03), at(x, 0.62, 3.1));
    for (let i = 0; i < 4; i++) { chair(p, -5.2 + i * 1.08, 2.15, i % 2 ? GOLD : 0x4a86e8); chair(p, -5.2 + i * 1.08, 4.05, i % 2 ? 0x4a86e8 : GOLD, PI); }
    for (const x of [-4.7, -2.6]) p.add('gloss', 0xaab4c2, block(0.62, 0.03, 0.42, 0.012), at(x, 1.1, 3.25)).add('gloss', 0xaab4c2, block(0.62, 0.42, 0.03, 0.012), at(x, 1.3, 3.02, -0.25));
    p.add('matt', 0x2f8f83, block(2.7, 0.4, 0.95, 0.12, 4), at(4.6, 0.55, 4.4)).add('matt', 0x2f8f83, block(2.7, 0.75, 0.28, 0.12, 4), at(4.6, 0.9, 4.85)).add('matt', 0x2f8f83, block(0.28, 0.65, 0.95, 0.1, 4), at(3.3, 0.68, 4.4)).add('matt', 0x2f8f83, block(0.28, 0.65, 0.95, 0.1, 4), at(5.9, 0.68, 4.4));
    p.add('matt', WOOD, drum(0.55, 0.55, 0.08, 36), at(4.6, 0.68, 3.1)).add('matt', INK, drum(0.05, 0.05, 0.4, 12), at(4.6, 0.46, 3.1)).add('gloss', 0xffffff, drum(0.1, 0.08, 0.16, 20), at(4.75, 0.8, 3.1));
    plant(p, 7.1, 5.1, 1.4); plant(p, -7.1, 5.1, 1.3); plant(p, 7.1, 0.5, 1.1); plant(p, -7.1, 0.5, 1.1); plant(p, 1.4, 4.7, 1);
    return p;
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour), floor().build());
    const under = footing(19, 14, 0.4);
    under.position.set(0, 0.02, 0.6);
    scene.add(under);
    await pause();
    const glass = new MeshPhysicalMaterial({ color: 0xdff1ff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false });
    for (const [x] of ROOMS) for (const s of [-1, 1]) { const g = new Mesh(block(1.15, 2.3, 0.05, 0.01, 1), glass); g.position.set(x + s * 1.12, 1.4, -0.85); scene.add(g); }
    // A lamp over every door, and a week of hours over the building
    const lamps = ROOMS.map(([x]) => [FREE, TAKEN].map((tone) => { const g = new Parts().add('gloss', 0xffffff, block(1.05, 0.3, 0.16, 0.06), at(0, 0, 0)).add('lit', tone, block(0.86, 0.16, 0.04, 0.02), at(0, 0, 0.08)).build(); g.position.set(x, 2.72, -0.85); scene.add(g); return g; }));
    const board = new Group();
    const back = new Parts().add('matt', 0xffffff, block(7.4, 3.3, 0.16, 0.08));
    for (let r = 0; r < 4; r++) back.add('gloss', ROOMS[r][1], drum(0.17, 0.17, 0.06, 28).rotateX(PI / 2), at(-3.3, 1.1 - r * 0.73, 0.09));
    board.add(back.build());
    const busy = [[1, 1, 0, 0, 1, 1, 0], [0, 1, 1, 0, 0, 1, 1], [1, 0, 1, 1, 0, 0, 1], [0, 0, 1, 1, 1, 0, 0]];
    const cell = (r, c) => [-2.6 + c * 0.88, 1.1 - r * 0.73];
    const slots = busy.flatMap((row, r) => row.map((full, c) => { const g = new Parts().add('gloss', full ? 0xd8dfeb : 0xbfead6, block(0.76, 0.54, 0.08, 0.06)).build(); g.position.set(...cell(r, c), 0.1); board.add(g); return g; }));
    const chosen = new Parts().add('gloss', FREE, block(1.64, 0.6, 0.12, 0.07)).build();
    board.add(chosen);
    const sign = new Group();
    sign.add(new Parts().add('gloss', 0xffffff, block(0.09, 0.2, 0.05, 0.02), at(-0.09, -0.04, 0.09, 0, 0, PI / 4)).add('gloss', 0xffffff, block(0.09, 0.4, 0.05, 0.02), at(0.06, 0.02, 0.09, 0, 0, -PI / 4)).build());
    chosen.add(sign);
    board.position.set(0, 5.2, -2.6);
    scene.add(board);
    await pause();
    const looksLike = [{ shirt: GOLD, legs: INK, skin: 0xb97a54 }, { shirt: 0xffffff, legs: 0x4a5a7a, skin: 0xd9a077, hair: 0x6b3a20 }, { shirt: 0x4a86e8, legs: INK, skin: 0x8a5638 }];
    const team = looksLike.map((l) => { const g = person(l); scene.add(g); return g; });
    // Others who are already at work
    const others = [[-5.9, -3.4, 0, 0xe4573d], [-4.9, -1.95, PI, 0x3a4a6b], [5.9, -3.4, 0, 0x2f8f83], [-4.7, 4.15, PI, 0x8f6be0]].map(([x, z, turn, shirt]) => { const g = person({ shirt, legs: INK, skin: 0xc98b62 }); g.position.set(x, 0.12, z); g.rotation.y = turn; g.userData.legs.forEach((l) => { l.rotation.x = -PI / 2.1; }); scene.add(g); return g; });

    const k = wide ? 1 : 1.7;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([0, 2.2, 0], [-9, 10, 18]), [0, 2.2, 0], 32],
        [0.24, from([0, 4.0, -1.4], [-3, 3.4, 16.5]), [0, 4.0, -1.4], 32],
        [0.5, from([0.4, 4.3, -1.6], [2, 2.8, 14.5]), [0.4, 4.3, -1.6], 32],
        [0.68, from([1.7, 1.9, -0.6], [2, 5, 13]), [1.7, 1.9, -0.6], 32],
        [1, from([1.2, 1.8, -0.8], [-2.4, 6.2, 13.6]), [1.2, 1.8, -0.8], 32],
    ];
    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        view.centre = wide ? [0.67, 0.52] : [0.5, 0.42];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 9;
        view.far = away + 50;
        slots.forEach((g, i) => g.scale.setScalar(pop((q - 0.06 - i * 0.006) / 0.05)));
        board.scale.setScalar(Math.max(0.0001, pop((q - 0.02) / 0.06) * (1 - part(q, 0.6, 0.66))));
        board.position.y = 5.2 + Math.sin(time * 1.1) * 0.05;
        // Try one room, move on, settle on two free hours in the third.
        const hop = part(q, 0.36, 0.44);
        const a = cell(1, 3);
        const b = cell(MINE, 4);
        chosen.position.set(mix(a[0], b[0], hop) + 0.44, mix(a[1], b[1], hop), 0.2 + Math.sin(hop * PI) * 0.3);
        chosen.scale.setScalar(pop((q - 0.28) / 0.05));
        sign.scale.setScalar(pop((q - 0.47) / 0.04) * 1.2);
        const booked = q > 0.5;
        lamps.forEach(([free, taken], i) => { const full = i === 0 || i === 3 || (i === MINE && booked); free.visible = !full; taken.visible = full; });
        team.forEach((g, i) => {
            const t = part(q, 0.55 + i * 0.045, 0.8 + i * 0.045) * 2;
            const [sx, sz] = [ROOMS[MINE][0] + [-0.48, 0.48, -0.48][i], [-3.4, -3.4, -1.95][i]];
            const door = [ROOMS[MINE][0], -0.6];
            const start = [2.4 + i * 0.8, 6.4];
            const n = Math.min(1, t);
            const m = Math.max(0, t - 1);
            g.position.set(mix(mix(start[0], door[0], n), sx, m), 0.26, mix(mix(start[1], door[1], n), sz, m));
            const sat = part(t, 1.94, 2);
            const step = t > 0 && t < 1.94 ? Math.sin(q * 230 + i) * 0.5 : 0;
            g.position.y = mix(0.26, 0.12, sat);
            g.rotation.y = mix(PI, i === 2 ? PI : 0, sat);
            g.userData.legs.forEach((l, s) => { l.rotation.x = mix(s ? step : -step, -PI / 2.1, sat); });
            g.userData.arms.forEach((l, s) => { l.rotation.x = mix(s ? -step : step, -0.8 + Math.sin(time * 1.5 + i + s) * 0.12, sat); });
            g.visible = q > 0.54;
        });
        others.forEach((g, i) => g.userData.arms.forEach((l, s) => { l.rotation.x = -0.9 + Math.sin(time * 2 + i * 2 + s) * 0.1; }));
    };
}
