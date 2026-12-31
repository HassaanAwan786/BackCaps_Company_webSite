// mNaeem Fitness: a lift that is written down, a plate that adds up, an hour with the coach.
import { Group, SphereGeometry, TorusGeometry } from 'three';
import { at } from '../hq/shapes.js';
import { Parts, block, bubble, drum, person } from './kit.js';
import { follow, mix, part, path, pause, pop } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const INK = 0x1d1a24;
const HOT = 0xe8501f;
const GOLD = 0xffc145;
export const colour = 0xf0905f;
export const light = { sky: 0xfff6ee, floor: 0xe87e4c, fill: 1.15, sun: 0xfff0dc, power: 2.5, room: 0.45, from: [-9, 15, 11], reach: 16 };
const [B, C] = [12.5, 25]; // the table, the calendar
const disc = (r, tone, w = 0.16) => new Parts().add('matt', tone, drum(r, r, w, 48).rotateZ(PI / 2)).add('gloss', 0xc4ccd8, drum(r * 0.24, r * 0.24, w + 0.03, 24).rotateZ(PI / 2)).add('matt', 0x3b3644, new TorusGeometry(r * 0.72, 0.025, 8, 44).rotateY(PI / 2), at(w / 2, 0, 0)).build();

function gym() {
    const p = new Parts();
    for (const [x, r] of [[0, 5.4], [B, 4.6], [C, 5.2]]) p.add('matt', 0xf5a67c, drum(r, r, 0.24, 96), at(x, 0.12, 0));
    p.add('matt', 0x3a3340, block(6.2, 0.1, 3, 0.03), at(-0.4, 0.28, 0.4));
    // A rack with dumbbells and a bench behind
    p.add('matt', INK, block(5.6, 0.12, 0.8, 0.03), at(0, 1.05, -2.7)).add('matt', INK, block(5.6, 0.12, 0.8, 0.03), at(0, 1.95, -2.9));
    for (const x of [-2.7, 2.7]) p.add('matt', INK, block(0.14, 2.3, 0.9, 0.03), at(x, 1.35, -2.8));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const [x, y, z, s] = [-2.15 + i * 0.86, 1.34 + r * 0.9, -2.65 - r * 0.2, 0.17 + i * 0.013]; for (const d of [-1, 1]) p.add('matt', [HOT, GOLD, 0x3a3340][(i + r) % 3], drum(s, s, 0.24, 6).rotateX(PI / 2), at(x, y, z + d * 0.24)); p.add('gloss', 0xc4ccd8, drum(0.05, 0.05, 0.5, 12).rotateX(PI / 2), at(x, y, z)); }
    p.add('gloss', HOT, new SphereGeometry(0.62, 36, 24), at(3.9, 0.86, -0.9));
    // A table for the plate
    p.add('matt', 0xfff3e8, drum(3.1, 3.1, 0.16, 80), at(B, 1.5, 0)).add('matt', INK, drum(0.24, 0.34, 1.2, 28), at(B, 0.84, 0));
    return p;
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour), gym().build());
    for (const [x, r] of [[0, 12.2], [B, 10.4], [C, 11.8]]) { const f = footing(r, r, 0.35); f.position.set(x, 0.02, 0); scene.add(f); }
    await pause();
    const lifter = person({ shirt: HOT, legs: INK, skin: 0xb97a54 });
    lifter.scale.setScalar(1.6);
    lifter.position.set(-0.4, 0.33, -0.05);
    const bar = new Group();
    bar.add(new Parts().add('gloss', 0xc4ccd8, drum(0.05, 0.05, 4.7, 14).rotateZ(PI / 2)).build());
    const plates = [[1.5, 0.72, INK], [1.68, 0.72, HOT], [1.86, 0.56, GOLD]].map(([x, r, tone]) => [-1, 1].map((s) => { const g = disc(r, tone); g.userData.x = x * s; bar.add(g); return g; }));
    scene.add(lifter, bar);
    const log = [0.7, 1.05, 0.95, 1.4, 1.75, 2.15].map((h, i) => { const g = new Parts().add('gloss', i === 5 ? GOLD : 0xffffff, block(0.36, 1, 0.36, 0.05).translate(0, 0.5, 0)).build(); g.position.set(2.75 + i * 0.44, 0.24, 1.4); g.userData.h = h; scene.add(g); return g; });
    await pause();

    // The plate: greens, rice and an egg, inside a ring of three parts
    const dish = new Parts();
    dish.add('gloss', 0xffffff, drum(1.55, 1.2, 0.14, 72), at(0, 0, 0)).add('matt', 0xf4ece2, drum(1.2, 1.2, 0.02, 72), at(0, 0.075, 0));
    for (let i = 0; i < 26; i++) dish.add('leafy', i % 2 ? 0x4c9a40 : 0x74b84a, new SphereGeometry(0.26, 12, 8).scale(1.2, 0.3, 0.7), at(-0.55 + Math.cos(i * 2.4) * 0.36 * ((i % 5) / 4), 0.16 + (i % 4) * 0.06, -0.3 + Math.sin(i * 2.4) * 0.42 * ((i % 5) / 4), 0.3, i));
    for (let i = 0; i < 60; i++) dish.add('matt', 0xfffaf0, new SphereGeometry(0.075, 8, 6).scale(1.5, 0.8, 0.8), at(0.5 + Math.cos(i * 2.4) * 0.42 * Math.sqrt(i / 60), 0.14 + (1 - i / 60) * 0.26, -0.36 + Math.sin(i * 2.4) * 0.42 * Math.sqrt(i / 60), 0, i));
    for (const x of [-0.25, 0.42]) dish.add('gloss', 0xffffff, new SphereGeometry(0.32, 28, 14).scale(1, 0.4, 1.2), at(x, 0.12, 0.6)).add('gloss', 0xffb02e, new SphereGeometry(0.17, 24, 14).scale(1, 0.6, 1), at(x, 0.22, 0.6));
    const plate = dish.build();
    scene.add(plate);
    const ring = [[0.4, HOT], [0.35, GOLD], [0.25, 0x2f8f83]].map(([share, tone]) => ({ share, tone }));
    let from = 0;
    const arcs = ring.map(({ share, tone }) => { const N = Math.round(share * 60); const g = new Group(); const list = Array.from({ length: N }, (_, i) => { const a = PI / 2 - (from + (i + 0.5) / 60) * PI * 2; const s = new Parts().add('gloss', tone, block(0.2, 0.34, 0.16, 0.04), at(Math.cos(a) * 1.95, Math.sin(a) * 1.95, 0, 0, 0, a - PI / 2)).build(); g.add(s); return s; }); from += share; g.position.set(B, 4.35, -1.2); scene.add(g); return list; }).flat();
    const inside = new Parts().add('gloss', 0xffffff, drum(1.35, 1.35, 0.16, 64).rotateX(PI / 2)).add('gloss', HOT, new SphereGeometry(0.4, 24, 18).scale(0.9, 1.05, 0.4), at(0, -0.08, 0.1)).add('gloss', HOT, drum(0, 0.3, 0.62, 28), at(0, 0.44, 0.1)).add('gloss', GOLD, new SphereGeometry(0.2, 20, 14).scale(0.9, 1.3, 0.4), at(0, -0.12, 0.24)).build();
    inside.position.set(B, 4.35, -1.3);
    scene.add(inside);
    await pause();

    const board = new Parts().add('matt', 0xffffff, block(5.4, 4.0, 0.2, 0.12)).add('gloss', INK, block(5.42, 0.74, 0.24, 0.1), at(0, 1.66, 0));
    const cell = (n) => [-2.16 + (n % 7) * 0.72, 0.92 - Math.floor(n / 7) * 0.68];
    for (let n = 0; n < 28; n++) board.add('matt', [4, 9, 16, 23].includes(n) ? 0xffd9c4 : 0xf1ebe6, block(0.6, 0.56, 0.06, 0.06), at(...cell(n), 0.11));
    for (const x of [-1.6, 1.6]) board.add('gloss', 0xc4ccd8, drum(0.07, 0.07, 0.5, 14), at(x, 2.05, 0));
    const wall = board.build();
    wall.position.set(C - 0.6, 3.1, -1.6);
    const booked = new Parts().add('gloss', HOT, block(0.66, 0.62, 0.14, 0.08)).build();
    scene.add(wall, booked);
    const coach = person({ shirt: INK, legs: 0x3a3340, skin: 0x9a6242, hat: GOLD });
    coach.scale.setScalar(1.5);
    coach.position.set(C + 3.1, 0.24, 0.8);
    coach.rotation.y = -0.7;
    const guest = person({ shirt: HOT, legs: INK, skin: 0xb97a54 });
    guest.scale.setScalar(1.5);
    guest.position.set(C - 3.1, 0.24, 1.3);
    guest.rotation.y = 0.9;
    const words = [[C - 2.7, 1, 0xffffff, HOT], [C + 2.7, -1, GOLD, 0xffffff]].map(([x, way, tone, ink]) => { const g = bubble(1.6, 0.8, tone, way).add('gloss', ink, block(1.0, 0.1, 0.05, 0.02), at(0, 0.13, 0.12)).add('gloss', ink, block(0.62, 0.1, 0.05, 0.02), at(-0.18, -0.11, 0.12)).build(); g.position.set(x, 4.4, 1.2); scene.add(g); return g; });
    scene.add(coach, guest);

    const stops = path([
        [0, [0.6, 2.3, 0], [-3.6, 1.8, 14]], [0.3, [0.8, 2.2, 0.2], [2, 0.9, 11.6]], [0.43, [B, 3.4, -0.4], [-2.4, 2.6, 11.6]], [0.62, [B, 3.4, -0.4], [2.0, 2.3, 11.2]],
        [0.76, [C, 2.9, 0], [-2.4, 1.4, 13.6]], [1, [C, 2.9, 0], [2, 1.2, 13]],
    ], wide ? 1 : 1.85);
    return (q, time) => {
        follow(camera, view, stops, q, wide);
        plates.forEach((pair, n) => pair.forEach((g) => { const on = part(q, 0.02 + n * 0.025, 0.06 + n * 0.025); g.position.x = g.userData.x * (1 + (1 - on) * 0.9); g.scale.setScalar(Math.max(0.0001, on)); }));
        // Down, up, down: three times
        const work = q < 0.13 ? 0 : q > 0.34 ? 1 : 0.5 - 0.5 * Math.cos(((q - 0.13) / 0.21) * PI * 5);
        const y = mix(1.05, 2.65, work);
        bar.position.set(-0.4, y, 0.75);
        lifter.userData.arms.forEach((a, i) => { a.rotation.x = mix(-0.55, -2.0, work); a.rotation.z = i ? 0.3 : -0.3; });
        lifter.rotation.x = (1 - work) * 0.24;
        log.forEach((g, i) => { g.scale.y = Math.max(0.001, g.userData.h * pop((q - 0.12 - i * 0.035) / 0.06)); g.visible = q > 0.12; });

        plate.position.set(B, mix(3.6, 1.66, part(q, 0.36, 0.43)), 0.5);
        plate.rotation.y = -0.2 + part(q, 0.36, 0.6) * 0.5;
        arcs.forEach((g, i) => g.scale.setScalar(pop((q - 0.42 - i * 0.0026) / 0.02)));
        inside.scale.setScalar(pop((q - 0.4) / 0.05));

        const slide = part(q, 0.72, 0.8);
        const [a, b] = [cell(9), cell(11)];
        booked.position.set(C - 0.6 + mix(a[0], b[0], slide), 3.1 + mix(a[1], b[1], slide), -1.42 + Math.sin(slide * PI) * 0.4);
        booked.scale.setScalar(pop((q - 0.69) / 0.04));
        words.forEach((g, i) => { g.scale.setScalar(pop((q - 0.82 - i * 0.06) / 0.05)); g.position.y = 4.4 + Math.sin(time * 1.5 + i * 2) * 0.05; });
        coach.userData.arms[1].rotation.x = -0.8 + Math.sin(time * 2.2) * 0.25;
        guest.userData.arms[0].rotation.x = -0.4 + Math.sin(time * 1.8) * 0.15;
    };
}
