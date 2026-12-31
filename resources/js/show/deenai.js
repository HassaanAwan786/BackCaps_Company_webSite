// DeenAI: a question is asked, an answer comes from the shelves, and a scholar looks at it.
import { Group, SphereGeometry, TorusGeometry } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, bubble, drum, person, pipe, tick } from './kit.js';
import { follow, mix, part, path, pause, pop } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const GREEN = 0x1c5a43;
const GOLD = 0xd9a94c;
const WOOD = 0x8a5a36;
export const colour = 0x174a3a;
export const light = { sky: 0xfff8ea, floor: 0x2f6f58, fill: 1.2, sun: 0xffe6bd, power: 2.5, room: 0.42, from: [-9, 15, 12], reach: 15 };

function lantern(p, x, y, z) {
    p.add('matt', GOLD, drum(0.012, 0.012, 2.4, 6), at(x, y + 1.6, z)).add('gloss', GOLD, drum(0.05, 0.3, 0.28, 8), at(x, y + 0.42, z)).add('lit', 0xffe2a0, drum(0.22, 0.22, 0.5, 8), at(x, y, z)).add('gloss', GOLD, drum(0.3, 0.2, 0.12, 8), at(x, y - 0.3, z));
    for (let i = 0; i < 8; i++) p.add('gloss', GOLD, block(0.03, 0.54, 0.03, 0, 1), at(x + Math.cos(i * PI / 4) * 0.25, y, z + Math.sin(i * PI / 4) * 0.25));
}
function library() {
    const p = new Parts();
    const rnd = random(9);
    p.add('matt', 0x256650, drum(7, 7, 0.24, 96), at(0, 0.12, 0)).add('matt', 0xb8493a, drum(3.9, 3.9, 0.03, 80), at(0, 0.26, 0.8)).add('matt', 0xe9d3a2, new TorusGeometry(3.6, 0.05, 8, 90).rotateX(PI / 2), at(0, 0.27, 0.8));
    // Shelves of books on both sides of an arch
    for (const s of [-1, 1]) {
        const x = s * 3.9;
        p.add('matt', WOOD, block(3.5, 5.4, 0.16, 0.03), at(x, 2.9, -3.5));
        for (const d of [-1, 1]) p.add('matt', WOOD, block(0.16, 5.4, 0.95, 0.03), at(x + d * 1.75, 2.9, -3.1));
        for (let r = 0; r < 5; r++) {
            p.add('matt', WOOD, block(3.5, 0.12, 0.95, 0.02), at(x, 0.35 + r * 1.3, -3.1));
            if (r === 4) continue;
            for (let b = x - 1.55; b < x + 1.5;) { const [w, h] = [0.14 + rnd() * 0.13, 0.7 + rnd() * 0.3]; p.add('matt', [0xf0e4c8, GOLD, 0x2f8f6c, 0xb8493a, 0x35507a, 0x6b3f5e][Math.floor(rnd() * 6)], block(w, h, 0.6, 0.02), at(b + w / 2, 0.42 + r * 1.3 + h / 2, -3.0)); b += w + 0.02; }
        }
    }
    // The arch, with a lattice of eight-pointed stars
    p.add('matt', 0xf0e4c8, block(0.5, 4.2, 0.4, 0.05), at(-1.7, 2.3, -3.5)).add('matt', 0xf0e4c8, block(0.5, 4.2, 0.4, 0.05), at(1.7, 2.3, -3.5));
    p.add('matt', 0xf0e4c8, new TorusGeometry(1.7, 0.24, 12, 48, PI), at(0, 4.4, -3.5)).add('lit', 0xffe9b8, drum(1.6, 1.6, 0.04, 60).rotateX(PI / 2), at(0, 4.4, -3.75)).add('lit', 0xffe9b8, block(3.2, 4.2, 0.04, 0, 1), at(0, 2.3, -3.75));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) for (const t of [0, PI / 4]) for (const e of [0, 1, 2, 3]) { const a = t + e * PI / 2; p.add('matt', GREEN, block(0.5, 0.05, 0.06, 0, 1), at(-1.14 + i * 0.76 + Math.cos(a) * 0.25, 0.75 + j * 0.76 + Math.sin(a) * 0.25, -3.6, 0, 0, a + PI / 2)); }
    lantern(p, -2.2, 5.2, -0.8); lantern(p, 2.4, 5.5, -1.2);
    // A low table
    p.add('matt', WOOD, block(3, 0.16, 1.5, 0.06), at(0, 1.05, 0.9));
    for (const x of [-1.3, 1.3]) for (const z of [0.35, 1.45]) p.add('matt', WOOD, drum(0.07, 0.05, 0.78, 12), at(x, 0.64, z));
    p.add('gloss', GOLD, drum(0.13, 0.1, 0.24, 24), at(1.15, 1.26, 1.2));
    return p;
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour), library().build());
    const f = footing(15.6, 15.6, 0.4);
    f.position.y = 0.02;
    scene.add(f);
    await pause();
    const asker = person({ shirt: 0xf0e4c8, legs: 0x35507a, skin: 0xb97a54 });
    asker.scale.setScalar(1.5);
    asker.position.set(-3.1, 0.27, 1.4);
    asker.rotation.y = 0.9;
    const scholar = person({ shirt: 0xffffff, legs: 0xd8d2c4, skin: 0x9a6242, hat: 0xffffff });
    scholar.scale.setScalar(1.5);
    scholar.rotation.y = -0.9;
    scene.add(asker, scholar);
    const ask = bubble(1.5, 1.1, 0xffffff, 1);
    ask.add('gloss', GREEN, pipe([[-0.2, 0.18, 0.13], [-0.1, 0.36, 0.13], [0.13, 0.36, 0.13], [0.2, 0.16, 0.13], [0, 0, 0.13], [0, -0.12, 0.13]], 0.05, 36, 10)).add('gloss', GREEN, new SphereGeometry(0.07, 16, 12), at(0, -0.31, 0.13));
    const question = ask.build();
    scene.add(question);
    // The open book it all rests on
    const book = new Group();
    const half = (s) => { const g = new Group(); g.add(new Parts().add('matt', GREEN, block(0.98, 0.05, 1.3, 0.02), at(s * 0.49, 0, 0)).add('matt', 0xfffaf0, block(0.92, 0.1, 1.2, 0.03), at(s * 0.47, 0.07, 0)).build()); return g; };
    const [left, right] = [half(-1), half(1)];
    const lines = new Parts();
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) lines.add('matt', 0xc7bda6, block(i === 5 ? 0.4 : 0.68, 0.006, 0.05, 0, 1), at(s * 0.47, 0.125, -0.42 + i * 0.17));
    const print = lines.build();
    const leaf = new Group();
    leaf.add(new Parts().add('matt', 0xfffaf0, block(0.9, 0.012, 1.18, 0, 1), at(0.45, 0, 0)).build());
    leaf.position.y = 0.13;
    book.add(left, right, print, leaf);
    book.position.set(0, 1.18, 0.95);
    book.rotation.x = 0.12;
    scene.add(book);
    await pause();
    // Three books come down to stand behind the answer
    const sources = [[GOLD, -4.2, 3.6], [0xb8493a, 3.4, 4.9], [0x35507a, 4.4, 2.4]].map(([tone, x, y], i) => { const g = new Parts().add('matt', tone, block(0.26, 1.0, 0.72, 0.04)).add('matt', 0xfffaf0, block(0.18, 0.94, 0.7, 0.01), at(0, 0, 0.03)).build(); g.userData = { from: [x, y, -2.6], to: [-0.95 + i * 0.95, 2.35, 0.5] }; scene.add(g); return g; });
    const answer = new Group();
    const card = bubble(3.2, 1.6, 0xfffaf0, -1);
    for (let i = 0; i < 4; i++) card.add('matt', i ? 0x9fb5a8 : GREEN, block([1.3, 2.4, 2.2, 1.5][i], 0.11, 0.05, 0.02), at(-1.25 + [1.3, 2.4, 2.2, 1.5][i] / 2, 0.45 - i * 0.29, 0.13));
    answer.add(card.build());
    const seal = tick(0x1fa35a, 0.44).build();
    seal.position.set(1.4, -0.72, 0.25);
    answer.add(seal);
    scene.add(answer);

    const stops = path([
        [0, [-0.3, 2.7, 0], [-3.4, 1.8, 13.4]], [0.3, [-0.8, 2.7, 0.4], [1.6, 1.2, 10.8]], [0.44, [0, 2.4, 0.4], [1, 2.6, 9.8]], [0.62, [0, 2.6, 0.4], [-1.4, 2.2, 10]],
        [0.76, [0.4, 2.9, 0.4], [-2, 1.4, 11.4]], [1, [0.3, 2.9, 0], [1.8, 1.4, 12.6]],
    ], wide ? 1 : 1.75);
    return (q, time) => {
        follow(camera, view, stops, q, wide);
        question.position.set(-2.8, 4.25 + Math.sin(time * 1.4) * 0.05, 1.3);
        question.scale.setScalar(Math.max(0.0001, pop((q - 0.05) / 0.06) * (1 - part(q, 0.66, 0.7))));
        asker.userData.arms[1].rotation.x = -0.7 + Math.sin(time * 2) * 0.2 * (q < 0.35 ? 1 : 0.3);
        const open = part(q, 0.2, 0.3);
        left.rotation.z = -(1 - open) * PI * 0.98;
        left.position.y = (1 - open) * 0.2;
        print.visible = leaf.visible = open > 0.95;
        leaf.rotation.z = part((q * 9) % 1, 0.1, 0.9) * PI * (q > 0.3 && q < 0.62 ? 1 : 0);
        sources.forEach((g, i) => {
            const t = part(q, 0.36 + i * 0.045, 0.48 + i * 0.045);
            const away = part(q, 0.66, 0.74);
            const { from, to } = g.userData;
            g.position.set(mix(from[0], to[0], t), mix(from[1], to[1], t) + Math.sin(t * PI) * 0.7 + Math.sin(time * 1.5 + i) * 0.04 * t, mix(from[2], to[2], t));
            g.rotation.set(0, t * PI * 2 + 0.25, 0);
            g.scale.setScalar(Math.max(0.0001, Math.min(1, t * 6 + 0.0001) * (1 - away)));
        });
        const say = pop((q - 0.62) / 0.07);
        answer.scale.setScalar(say);
        answer.position.set(0.3, 3.95 + Math.sin(time * 1.3) * 0.04, 0.9);
        const come = part(q, 0.7, 0.81);
        scholar.position.set(mix(8, 3.1, come), 0.27, mix(2.4, 1.3, come));
        const step = come > 0 && come < 1 ? Math.sin(q * 280) * 0.45 : 0;
        scholar.userData.legs.forEach((l, i) => { l.rotation.x = i ? step : -step; });
        scholar.userData.arms[1].rotation.x = -1.5 * part(q, 0.82, 0.87) + Math.sin(time * 1.6) * 0.06;
        seal.scale.setScalar(pop((q - 0.88) / 0.05));
    };
}
