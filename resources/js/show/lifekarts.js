// LifeKarts: a prescription is read, a person confirms what was matched, and it goes in a bag.
import { Group, SphereGeometry, TorusGeometry } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, capsule, drum, person, pipe, tick } from './kit.js';
import { mix, part, pause, pop, track } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const TEAL = 0x0f8f8a;
const CORAL = 0xff7a66;
export const colour = 0xbfe6e0;
export const light = { sky: 0xffffff, floor: 0xa7d8d1, fill: 1.15, sun: 0xfff0db, power: 2.4, room: 0.45, from: [-9, 15, 12], reach: 14 };

const bottle = (tone, cap = 0xffffff) => new Parts().add('gloss', tone, drum(0.24, 0.24, 0.62, 32), at(0, 0.31, 0)).add('gloss', cap, drum(0.2, 0.2, 0.18, 28), at(0, 0.71, 0)).add('matt', 0xffffff, drum(0.245, 0.245, 0.28, 32), at(0, 0.3, 0)).add('matt', tone, block(0.16, 0.05, 0.03, 0.01, 1), at(0, 0.3, 0.24)).add('matt', tone, block(0.05, 0.16, 0.03, 0.01, 1), at(0, 0.3, 0.24));
const box = (tone) => new Parts().add('matt', 0xffffff, block(0.62, 0.7, 0.32, 0.02), at(0, 0.35, 0)).add('matt', tone, block(0.63, 0.24, 0.33, 0.02), at(0, 0.16, 0)).add('gloss', tone, drum(0.09, 0.09, 0.02, 24).rotateX(PI / 2), at(0.14, 0.48, 0.165));
const tube = (tone) => new Parts().add('gloss', tone, capsule(0.13, 0.5), at(0, 0.42, 0)).add('gloss', 0xffffff, drum(0.13, 0.15, 0.14, 24), at(0, 0.08, 0)).add('matt', 0xffffff, drum(0.133, 0.133, 0.2, 24), at(0, 0.44, 0));

function shop() {
    const p = new Parts();
    const rnd = random(5);
    p.add('matt', 0xd8f0ec, block(17, 7.6, 0.3, 0.04), at(0, 3.8, -3.6)).add('matt', 0xe8f6f3, block(17, 0.1, 9, 0.02), at(0, 0.05, 0.8));
    // Shelves full of things in the shop's colours
    for (let row = 0; row < 3; row++) {
        const y = 2.2 + row * 1.35;
        p.add('matt', 0xffffff, block(12, 0.12, 0.95, 0.03), at(0, y, -2.95));
        for (let x = -5.6; x < 5.7;) {
            const tone = [TEAL, CORAL, 0xffc145, 0x4a86e8, 0x6fc3b8][Math.floor(rnd() * 5)];
            const kind = Math.floor(rnd() * 3);
            const m = at(x, y + 0.06, -2.9, 0, (rnd() - 0.5) * 0.3);
            for (const [look, g] of [bottle, box, tube][kind](tone).geometries()) { const c = g.attributes.color.array; p.add(look, 0xffffff, g, m); const last = p.bins[look].at(-1); last.attributes.color.array.set(c); }
            x += [0.62, 0.78, 0.46][kind];
        }
    }
    for (const x of [-6.05, 6.05]) p.add('matt', 0xffffff, block(0.14, 5.4, 0.95, 0.03), at(x, 2.9, -2.95));
    // The green cross over the shelves
    p.add('lit', 0x2cc79a, block(0.42, 1.2, 0.12, 0.04), at(-7.2, 5.4, -3.35)).add('lit', 0x2cc79a, block(1.2, 0.42, 0.12, 0.04), at(-7.2, 5.4, -3.35));
    // Counter
    p.add('matt', TEAL, block(9.4, 1.16, 1.7, 0.08), at(0, 0.68, 0.6)).add('matt', 0xffffff, block(9.8, 0.14, 2, 0.05), at(0, 1.32, 0.6));
    for (let i = 0; i < 21; i++) p.add('matt', 0x0c7f7a, block(0.1, 0.96, 0.05, 0.02, 1), at(-4.4 + i * 0.44, 0.66, 1.47));
    p.add('matt', 0xffffff, drum(0.36, 0.26, 0.56, 28), at(5.9, 0.38, 1.2));
    for (let i = 0; i < 14; i++) p.add('leafy', i % 2 ? 0x2f9e76 : 0x4fbf8f, new SphereGeometry(0.5, 16, 8).scale(1.15, 0.12, 0.34), at(5.9 + Math.cos(i * 2.4) * 0.28, 0.95 + (i % 5) * 0.27, 1.2 + Math.sin(i * 2.4) * 0.28, 0, -i * 2.4, 0.8));
    return p;
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour), shop().build());
    await pause();
    const f = footing(12, 4.6, 0.35);
    f.position.set(0, 0.11, 0.7);
    scene.add(f);
    // The prescription, held up like a sign, with a frame that finds each line
    const sheet = new Parts().add('matt', 0xffffff, block(1.7, 2.3, 0.05, 0.02)).add('matt', TEAL, block(0.12, 0.4, 0.02, 0.01, 1), at(-0.55, 0.8, 0.035)).add('matt', TEAL, block(0.4, 0.12, 0.02, 0.01, 1), at(-0.55, 0.8, 0.035));
    for (const [i, w] of [0.75, 1.1, 0.95, 1.15].entries()) sheet.add('matt', i ? 0x9db4b8 : 0x4c6a70, block(w, i ? 0.08 : 0.1, 0.02, 0.01, 1), at(i ? -0.62 + w / 2 : 0.3, i ? 0.62 - i * 0.45 : 0.8, 0.035));
    sheet.add('gloss', 0x2b4c8c, pipe([[0.1, -0.95, 0.04], [0.25, -0.8, 0.04], [0.35, -0.98, 0.04], [0.5, -0.82, 0.04], [0.68, -0.92, 0.04]], 0.018, 24, 6));
    const script = sheet.build();
    scene.add(script);
    const frame = new Parts();
    for (const x of [-1, 1]) for (const y of [-1, 1]) frame.add('gloss', CORAL, block(0.26, 0.06, 0.06, 0.02), at(x * 0.67, y * 0.2, 0)).add('gloss', CORAL, block(0.06, 0.2, 0.06, 0.02), at(x * 0.77, y * 0.13, 0));
    const finder = frame.build();
    scene.add(finder);
    await pause();

    const goods = [bottle(CORAL).build(), box(0x4a86e8).build(), tube(0xffc145).build()];
    const marks = goods.map((g) => { g.scale.setScalar(1.45); scene.add(g); const m = tick(0x1fa35a, 0.3).build(); scene.add(m); return m; });
    const bag = new Group();
    const paper = new Parts().add('matt', 0xffffff, block(1.7, 1.5, 0.08, 0.02), at(0, 0.75, 0.5)).add('matt', 0xf0f7f5, block(1.7, 1.5, 0.08, 0.02), at(0, 0.75, -0.5));
    for (const s of [-1, 1]) paper.add('matt', 0xe3efec, block(0.08, 1.5, 1, 0.02), at(s * 0.82, 0.75, 0)).add('matt', TEAL, pipe([[-0.34, 1.45, 0], [-0.3, 2, 0], [0.3, 2, 0], [0.34, 1.45, 0]], 0.035, 24, 8), at(0, 0, s * 0.48));
    paper.add('gloss', TEAL, block(0.2, 0.62, 0.04, 0.02), at(0, 0.75, 0.55)).add('gloss', TEAL, block(0.62, 0.2, 0.04, 0.02), at(0, 0.75, 0.55));
    bag.add(paper.build());
    scene.add(bag);
    const chemist = person({ shirt: 0xffffff, legs: 0x2a4a55, skin: 0xb97a54 });
    chemist.scale.setScalar(1.5);
    chemist.position.set(1.4, 0.1, -1.25);
    scene.add(chemist);
    const phone = new Parts().add('gloss', 0x12343a, block(0.9, 1.7, 0.1, 0.05)).add('lit', 0xe2fffa, block(0.78, 1.52, 0.02, 0.01), at(0, 0, 0.055)).build();
    scene.add(phone);

    const k = wide ? 1 : 1.7;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([-1.6, 2.7, 0.6], [-3, 1.7, 12]), [-1.6, 2.7, 0.6], 32],
        [0.28, from([-1.8, 2.7, 0.6], [1, 0.8, 9.6]), [-1.8, 2.7, 0.6], 32],
        [0.42, from([0.4, 2.4, 0.4], [-1.4, 1.4, 10.4]), [0.4, 2.4, 0.4], 32],
        [0.64, from([0.6, 2.4, 0.4], [1.6, 1.4, 10]), [0.6, 2.4, 0.4], 32],
        [1, from([0.8, 2.7, 0], [-1.4, 1.8, 12.4]), [0.8, 2.7, 0], 32],
    ];
    const rest = [[-0.6, 1.4, 0.95], [0.75, 1.4, 0.95], [1.95, 1.4, 0.95]];
    const home = [[-2.4, 3.6, -2.6], [0.6, 4.95, -2.6], [3.4, 3.6, -2.6]];
    const lines = [0.17, -0.28, -0.73];
    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        view.centre = wide ? [0.67, 0.52] : [0.5, 0.42];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 6;
        view.far = away + 40;
        const up = part(q, 0, 0.06);
        const aside = part(q, 0.36, 0.46);
        script.position.set(mix(-2.6, -3.1, aside), mix(1.6, 2.72, up) + Math.sin(time * 1.3) * 0.03, 1);
        script.rotation.set(-0.08, 0.18, 0);
        const line = Math.min(2, Math.max(0, (q - 0.1) / 0.075));
        const i = Math.floor(line);
        const slide = mix(lines[i], lines[Math.min(2, i + 1)], part(line - i, 0.55, 1));
        finder.position.copy(script.position).add({ x: 0.02, y: slide, z: 0.14 });
        finder.rotation.copy(script.rotation);
        finder.scale.setScalar(pop((q - 0.06) / 0.04) * (1 - part(q, 0.34, 0.38)) + 0.0001);
        phone.position.set(-4.5, 2.6 + Math.sin(time * 1.1) * 0.05, 1.6);
        phone.rotation.set(0, 0.75, 0);
        phone.scale.setScalar(pop((q - 0.01) / 0.05));
        goods.forEach((g, n) => {
            const go = part(q, 0.13 + n * 0.075, 0.25 + n * 0.075);
            const pack = part(q, 0.68 + n * 0.05, 0.78 + n * 0.05);
            const [a, b] = [home[n], rest[n]];
            g.position.set(mix(mix(a[0], b[0], go), 3.5, pack), mix(mix(a[1], b[1], go), 1.75, pack) + Math.sin(go * PI) * 0.5 + Math.sin(pack * PI) * 1.9, mix(mix(a[2], b[2], go), 0.7, pack));
            g.rotation.y = go * PI * 2;
            g.scale.setScalar(1.45 * (1 - pack * 0.35));
            g.visible = pack < 0.99;
            marks[n].position.set(b[0] + 0.32, 2.75 + Math.sin(time * 1.6 + n) * 0.04, 1.1);
            marks[n].scale.setScalar(Math.max(0.0001, pop((q - 0.45 - n * 0.05) / 0.04) * (1 - part(q, 0.66, 0.7))));
        });
        chemist.userData.arms[0].rotation.x = -1 - Math.max(0, Math.sin(q * 60)) * 0.4 * part(q, 0.38, 0.42);
        chemist.userData.arms[1].rotation.x = -0.75 + Math.sin(time * 1.6) * 0.08;
        chemist.rotation.y = mix(-0.5, 0.3, part(q, 0.4, 0.7));
        bag.position.set(3.5, 1.39 + Math.sin(part(q, 0.9, 0.97) * PI) * 0.35, 0.75);
        bag.scale.setScalar(pop((q - 0.6) / 0.05));
        bag.rotation.y = -0.2;
    };
}
