// SkyBill: things are scanned, a bill is made, and the shop can see how it is doing.
import { Group, InstancedMesh, Object3D, TorusGeometry } from 'three';
import { at } from '../hq/shapes.js';
import { Parts, block, drum, looks, person, tick } from './kit.js';
import { follow, mix, part, path, pause, pop } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const BLUE = 0x2f66f0;
const INK = 0x14224f;
const GOLD = 0xffc145;
export const colour = 0xc3d6fb;
export const light = { sky: 0xffffff, floor: 0xaec6f8, fill: 1.15, sun: 0xffefd8, power: 2.4, room: 0.45, from: [-9, 15, 12], reach: 14 };
const G = 11.5; // where the numbers stand

const goods = [
    () => new Parts().add('gloss', 0xff7d5c, drum(0.3, 0.3, 0.8, 32), at(0, 0.4, 0)).add('gloss', 0xdfe5ee, drum(0.27, 0.3, 0.06, 32), at(0, 0.83, 0)),
    () => new Parts().add('matt', GOLD, block(0.75, 1.0, 0.34, 0.04), at(0, 0.5, 0)).add('matt', 0xffffff, block(0.5, 0.36, 0.36, 0.02), at(0, 0.6, 0)),
    () => new Parts().add('gloss', 0x2f9e76, drum(0.22, 0.27, 0.72, 32), at(0, 0.36, 0)).add('gloss', 0x2f9e76, drum(0.09, 0.2, 0.26, 28), at(0, 0.84, 0)).add('gloss', 0xffffff, drum(0.1, 0.1, 0.12, 24), at(0, 1.02, 0)),
];

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour));
    const p = new Parts();
    p.add('matt', 0xdfe9fd, drum(5.4, 5.4, 0.24, 96), at(0, 0.12, 0)).add('matt', 0xdfe9fd, drum(5.2, 5.2, 0.24, 96), at(G, 0.12, 0));
    p.add('matt', 0xffffff, block(7.6, 0.16, 1.9, 0.06), at(0, 1.42, 0.6)).add('matt', BLUE, block(7.2, 1.1, 1.6, 0.08), at(0, 0.8, 0.6));
    for (let i = 0; i < 17; i++) p.add('matt', 0x2556d2, block(0.1, 0.9, 0.05, 0.02, 1), at(-3.3 + i * 0.41, 0.78, 1.42));
    // Shelves behind
    p.add('matt', 0xffffff, block(8.4, 5.2, 0.24, 0.06), at(0, 2.8, -2.9));
    const tones = [0xff7d5c, GOLD, 0x2f9e76, BLUE, 0x8f6be0];
    for (let r = 0; r < 3; r++) { p.add('matt', 0xc7d8fb, block(7.8, 0.12, 0.8, 0.03), at(0, 2.2 + r * 1.2, -2.5)); for (let i = 0; i < 11; i++) { const h = 0.5 + ((i * 7 + r * 3) % 4) * 0.12; p.add(i % 3 ? 'matt' : 'gloss', tones[(i * 3 + r) % 5], i % 3 ? block(0.46, h, 0.42, 0.03) : drum(0.21, 0.21, h, 24), at(-3.45 + i * 0.69, 2.27 + r * 1.2 + h / 2, -2.45)); } }
    scene.add(p.build());
    for (const x of [0, G]) { const f = footing(12, 12, 0.32); f.position.set(x, 0.02, 0); scene.add(f); }
    await pause();
    const items = goods.map((make) => { const g = make().build(); g.scale.setScalar(1.15); scene.add(g); return g; });
    const phone = new Group();
    phone.add(new Parts().add('gloss', INK, block(1.15, 2.2, 0.14, 0.12, 4)).add('lit', 0xeaf1ff, block(1.02, 2.04, 0.02, 0.01), at(0, 0, 0.075)).build());
    // A code made of squares, and a line that reads it
    const code = new Parts();
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if ((i * 5 + j * 3 + i * j) % 3 === 0 || (i < 2 && j < 2) || (i > 4 && j < 2) || (i < 2 && j > 4)) code.add('matt', INK, block(0.1, 0.1, 0.02, 0, 1), at(-0.33 + i * 0.11, 0.33 - j * 0.11, 0.095));
    phone.add(code.build());
    const ray = new Parts().add('lit', BLUE, block(0.96, 0.04, 0.03, 0.01, 1)).build();
    phone.add(ray);
    phone.position.set(2.5, 2.9, 1.1);
    phone.rotation.y = -0.35;
    scene.add(phone);
    const keeper = person({ shirt: BLUE, legs: INK, skin: 0xb97a54 });
    keeper.scale.setScalar(1.5);
    keeper.position.set(-0.4, 0.24, -1.1);
    scene.add(keeper);
    const paper = new Group();
    const page = new Parts().add('matt', 0xffffff, block(1.7, 2.4, 0.05, 0.03)).add('gloss', BLUE, block(1.7, 0.42, 0.06, 0.03), at(0, 0.99, 0.005)).build();
    paper.add(page);
    const lines = [0, 1, 2, 3].map((i) => { const g = new Parts().add('matt', i === 3 ? INK : 0xa4b2cf, block(0.8, i === 3 ? 0.12 : 0.08, 0.02, 0.01, 1), at(-0.32, 0, 0.035)).add('matt', i === 3 ? BLUE : 0x5c6c94, block(0.36, i === 3 ? 0.12 : 0.08, 0.02, 0.01, 1), at(0.55, 0, 0.035)).build(); g.position.y = 0.45 - i * 0.4; paper.add(g); return g; });
    const paid = tick(0x1fa35a, 0.36).build();
    paid.position.set(0.75, -1.0, 0.12);
    paper.add(paid);
    scene.add(paper);
    await pause();
    const bars = [[1.2, 0x9db9f7], [1.8, 0x7aa0f4], [1.5, 0x9db9f7], [2.5, 0x5785f2], [3.3, BLUE]].map(([h, tone], i) => { const g = new Parts().add('gloss', tone, block(0.95, 1, 0.95, 0.05).translate(0, 0.5, 0)).build(); g.position.set(G - 2.7 + i * 1.2, 0.24, -0.4); g.userData.h = h; scene.add(g); return g; });
    const coin = new Parts().add('gloss', GOLD, drum(0.36, 0.36, 0.1, 40)).add('gloss', 0xffdc8c, new TorusGeometry(0.27, 0.025, 8, 36).rotateX(PI / 2), at(0, 0.05, 0));
    const N = 24;
    const coins = coin.geometries().map(([look, g]) => { const m = new InstancedMesh(g, looks[look], N); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });
    const owner = person({ shirt: GOLD, legs: INK, skin: 0xd9a077 });
    owner.scale.setScalar(1.4);
    owner.position.set(G + 3.9, 0.24, 0.5);
    owner.rotation.y = -0.8;
    scene.add(owner);

    const stops = path([
        [0, [0.2, 2.5, 0], [-3.4, 1.7, 13]], [0.3, [0.8, 2.5, 0.4], [1.8, 1, 10.6]], [0.44, [0.3, 3.0, 0.6], [1.6, 0.8, 9.6]], [0.62, [0.2, 3.0, 0.6], [-1.6, 0.9, 9.8]],
        [0.76, [G + 0.3, 2.4, 0], [-2.8, 1.7, 13]], [1, [G + 0.3, 2.4, 0], [2, 1.4, 12.4]],
    ], wide ? 1 : 1.8);
    const spot = new Object3D();
    return (q, time) => {
        follow(camera, view, stops, q, wide);
        items.forEach((g, i) => { const t = part(q, 0.02 + i * 0.085, 0.1 + i * 0.085); g.position.set(mix(-3.1 + i * 0.9, 0.2 + i * 0.68, t), 1.5 + Math.sin(t * PI) * 1.0, mix(0.4, 1.0, t)); g.rotation.y = t * PI * 2; });
        ray.position.set(0, Math.sin(time * 4) * 0.42, 0.12);
        ray.visible = q < 0.36;
        phone.position.y = 2.9 + Math.sin(time * 1.3) * 0.05;
        keeper.userData.arms.forEach((a, i) => { a.rotation.x = -1.05 + Math.sin(time * 3 + i * 2) * 0.12; });
        const out = part(q, 0.36, 0.45);
        paper.position.set(mix(2.3, 0.1, out), mix(2.8, 3.25, out) + Math.sin(time * 1.2) * 0.04, mix(1.2, 1.9, out));
        paper.rotation.y = mix(-0.6, 0.05, out);
        paper.scale.setScalar(Math.max(0.0001, pop((q - 0.35) / 0.07) * (1 - part(q, 0.66, 0.71))));
        lines.forEach((g, i) => { g.scale.x = Math.max(0.001, part(q, 0.44 + i * 0.03, 0.48 + i * 0.03)); });
        paid.scale.setScalar(pop((q - 0.58) / 0.04));
        bars.forEach((g, i) => { g.scale.y = Math.max(0.001, g.userData.h * pop((q - 0.7 - i * 0.025) / 0.07)); });
        for (let i = 0; i < N; i++) {
            const pile = i % 3;
            const t = part(q, 0.76 + i * 0.006, 0.81 + i * 0.006);
            spot.position.set(G - 2.6 + pile * 0.95, 0.31 + Math.floor(i / 3) * 0.11 + (1 - t) * 4, 1.6 + (pile % 2) * 0.3);
            spot.scale.setScalar(Math.max(0.0001, Math.min(1, t * 5)));
            spot.updateMatrix();
            coins.forEach((m) => m.setMatrixAt(i, spot.matrix));
        }
        coins.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
        owner.userData.arms[1].rotation.z = q > 0.88 ? 2.5 + Math.sin(time * 6) * 0.2 : 0.12;
    };
}
