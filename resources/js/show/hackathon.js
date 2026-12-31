// Hackathon Score Determiner: judges use one guide, their marks lock, the order works itself out.
import { Group, TorusGeometry } from 'three';
import { at } from '../hq/shapes.js';
import { Parts, block, drum, person } from './kit.js';
import { follow, mix, part, path, pause, pop } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const INK = 0x1b2348;
const VIOLET = 0x6d5df0;
const GREEN = 0x2fae78;
const MEDALS = [0xffc145, 0xc9d2df, 0xd98a4a];
export const colour = 0xcde0e5;
export const light = { sky: 0xffffff, floor: 0xb7d3da, fill: 1.15, sun: 0xffefd8, power: 2.4, room: 0.45, from: [-9, 16, 12], reach: 16 };
const JUDGES = [[-2.7, 0xe0704f, 0xb97a54], [0, 0x2f8f83, 0xd9a077], [2.7, 0x4a86e8, 0x8a5638]];
const X = 14; // the ranking stands here

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour));
    const p = new Parts();
    p.add('matt', 0xe6f1f3, drum(5.6, 5.6, 0.24, 96), at(0, 0.12, 0)).add('matt', 0xe6f1f3, drum(5.8, 5.8, 0.24, 96), at(X, 0.12, 0));
    p.add('matt', 0xffffff, block(8.4, 0.14, 1.5, 0.05), at(0, 1.35, 0.7)).add('matt', INK, block(8.1, 1.05, 0.16, 0.04), at(0, 0.78, 1.3));
    for (const x of [-3.9, 3.9]) p.add('matt', INK, block(0.16, 1.05, 1.2, 0.03), at(x, 0.78, 0.7));
    // The guide on the wall behind them: the same rows for everyone
    p.add('matt', 0xffffff, block(8.6, 3.6, 0.18, 0.1), at(0, 4.1, -2.4));
    for (let r = 0; r < 4; r++) {
        p.add('gloss', [0x4a86e8, GREEN, 0xffb23e, VIOLET][r], block(0.34, 0.5, 0.1, 0.05), at(-3.7, 5.3 - r * 0.8, -2.28));
        for (let c = 0; c < 5; c++) p.add('matt', 0xdfe8ee, block(1.2, 0.5, 0.06, 0.05), at(-2.6 + c * 1.42, 5.3 - r * 0.8, -2.28));
    }
    for (const x of [-3.6, 3.6]) p.add('matt', 0x8fa8b3, drum(0.06, 0.06, 2.3, 12), at(x, 1.3, -2.4));
    scene.add(p.build());
    for (const x of [0, X]) { const f = footing(12.6, 12.6, 0.35); f.position.set(x, 0.02, 0); scene.add(f); }
    await pause();
    const crew = JUDGES.map(([x, shirt, skin]) => { const g = person({ shirt, legs: INK, skin }); g.scale.setScalar(1.35); g.position.set(x, 0.24, -0.5); scene.add(g); return g; });
    // One mark, held up: four of five steps, five of five, four of five
    const marks = JUDGES.map(([x], i) => {
        const g = new Group();
        g.add(new Parts().add('matt', 0xffffff, block(1.7, 0.62, 0.12, 0.06)).build());
        const steps = Array.from({ length: 5 }, (_, n) => { const on = n < [4, 5, 4][i]; const s = new Parts().add('gloss', on ? GREEN : 0xd6e0e6, block(0.25, 0.36, 0.1, 0.05), at(-0.62 + n * 0.31, 0, 0.09)).build(); g.add(s); return s; });
        g.userData.steps = steps;
        g.position.set(x, 1.8, 1.15);
        g.rotation.x = -0.25;
        scene.add(g);
        return g;
    });
    const locks = JUDGES.map(([x]) => {
        const g = new Group();
        const bow = new Parts().add('gloss', 0xc4ccd8, new TorusGeometry(0.23, 0.065, 12, 30, PI), at(0, 0.24, 0)).add('gloss', 0xc4ccd8, drum(0.065, 0.065, 0.2, 14), at(-0.23, 0.15, 0)).add('gloss', 0xc4ccd8, drum(0.065, 0.065, 0.2, 14), at(0.23, 0.15, 0)).build();
        g.add(new Parts().add('gloss', VIOLET, block(0.74, 0.58, 0.28, 0.1, 4), at(0, -0.2, 0)).add('gloss', 0xffffff, drum(0.075, 0.075, 0.3, 20).rotateX(PI / 2), at(0, -0.17, 0)).add('gloss', 0xffffff, block(0.07, 0.2, 0.3, 0.02), at(0, -0.28, 0)).build(), bow);
        g.userData.bow = bow;
        g.position.set(x, 3, 1.4);
        scene.add(g);
        return g;
    });
    await pause();

    // Teams as columns. They grow, then trade places until the order is right.
    const final = [3.1, 4.3, 2.0, 3.7, 2.5];
    const order = [1, 3, 0, 4, 2]; // team in each place
    const tones = [0x4a86e8, 0xff8a5c, 0x8fb6c2, 0x2f8f83, 0xa7bcc6];
    const slot = (n) => X - 3.3 + n * 1.65;
    const teams = final.map((h, i) => {
        const g = new Group();
        const bar = new Parts().add('gloss', tones[i], block(1.2, 1, 1.2, 0.05).translate(0, 0.5, 0)).build();
        const flag = person({ shirt: tones[i], legs: INK, skin: [0xb97a54, 0xd9a077, 0x8a5638, 0xc98b62, 0xe0b08a][i] });
        flag.scale.setScalar(0.72);
        g.add(bar, flag);
        g.userData = { bar, flag, h };
        scene.add(g);
        return g;
    });
    const medals = MEDALS.map((tone) => { const g = new Parts().add('gloss', tone, drum(0.32, 0.32, 0.1, 40).rotateX(PI / 2)).add('gloss', 0xffffff, new TorusGeometry(0.22, 0.02, 8, 36), at(0, 0, 0.06)).build(); scene.add(g); return g; });
    const cup = new Parts();
    cup.add('gloss', 0xffc145, drum(0.42, 0.2, 0.6, 40), at(0, 0.85, 0)).add('gloss', 0xffc145, drum(0.06, 0.06, 0.4, 16), at(0, 0.4, 0)).add('gloss', INK, block(0.5, 0.22, 0.5, 0.04), at(0, 0.11, 0));
    for (const s of [-1, 1]) cup.add('gloss', 0xffc145, new TorusGeometry(0.2, 0.04, 10, 28), at(s * 0.44, 0.9, 0));
    const trophy = cup.build();
    scene.add(trophy);

    const stops = path([
        [0, [0, 2.6, 0], [-3.6, 2, 15]], [0.3, [0, 2.4, 0.4], [1.4, 1.2, 11.6]], [0.42, [0, 2.4, 0.6], [2.2, 1.3, 10.6]], [0.6, [0, 2.4, 0.6], [-1.6, 1.3, 10.4]],
        [0.74, [X, 2.9, 0], [-3, 2, 14]], [1, [X, 3.0, 0], [2.2, 1.6, 13.4]],
    ], wide ? 1 : 1.75);
    return (q, time) => {
        follow(camera, view, stops, q, wide);
        marks.forEach((g, i) => {
            g.scale.setScalar(pop((q - 0.05 - i * 0.03) / 0.05));
            g.userData.steps.forEach((s, n) => s.scale.setScalar(pop((q - 0.1 - i * 0.03 - n * 0.025) / 0.03)));
        });
        crew.forEach((g, i) => { g.userData.arms[1].rotation.x = -1.0 - Math.max(0, Math.sin(time * 3 + i * 2)) * 0.25 * (q < 0.36 ? 1 : 0); g.userData.arms[0].rotation.x = -0.8; g.rotation.y = Math.sin(time * 0.7 + i * 2) * 0.12; });
        locks.forEach((g, i) => {
            const down = part(q, 0.38 + i * 0.05, 0.45 + i * 0.05);
            g.scale.setScalar(pop((q - 0.36 - i * 0.05) / 0.05) * 1.15);
            g.position.y = mix(4, 2.72, down);
            const shut = part(q, 0.46 + i * 0.05, 0.49 + i * 0.05);
            g.userData.bow.position.y = (1 - shut) * 0.2;
            g.userData.bow.rotation.y = (1 - shut) * 0.5;
        });
        teams.forEach((g, i) => {
            const { bar, flag, h } = g.userData;
            const grow = part(q, 0.68 + i * 0.012, 0.79 + i * 0.012);
            const move = part(q, 0.81, 0.89);
            const to = order.indexOf(i);
            g.position.set(mix(slot(i), slot(to), move), 0.24, Math.sin(move * PI) * (to > i ? 1.2 : to < i ? -1.2 : 0));
            bar.scale.y = Math.max(0.05, grow * h);
            flag.position.y = Math.max(0.05, grow * h);
            const won = to < 3 && q > 0.93;
            flag.userData.arms.forEach((a, s) => { a.rotation.z = won ? (s ? 2.6 : -2.6) + Math.sin(time * 7 + i) * 0.2 : s ? 0.12 : -0.12; });
        });
        medals.forEach((g, n) => { g.position.set(slot(n), final[order[n]] - 0.3, 0.7); g.scale.setScalar(pop((q - 0.9 - n * 0.015) / 0.04)); });
        trophy.position.set(slot(0), final[order[0]] + 1.85 + Math.sin(time * 1.6) * 0.05, 0);
        trophy.rotation.y = time * 0.7;
        trophy.scale.setScalar(pop((q - 0.93) / 0.05));
    };
}
