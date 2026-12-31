// SellNest: something you no longer use gets a photo, a price and a new home.
import { Group, SphereGeometry, TorusGeometry } from 'three';
import { at } from '../hq/shapes.js';
import { Parts, block, drum, person, pipe, side, tick } from './kit.js';
import { mix, part, pause, pop, track } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const WOOD = 0xb9793f;
const INK = 0x3a1f16;
const RED = 0xe4573d;
export const colour = 0xffd9bf;
export const light = { sky: 0xfffaf4, floor: 0xffc9a4, fill: 1.2, sun: 0xffefd6, power: 2.5, room: 0.45, from: [-9, 15, 11], reach: 15 };

function armchair() {
    const p = new Parts();
    const tone = 0x2f8f83;
    p.add('matt', tone, block(1.7, 0.42, 1.5, 0.14, 4), at(0, 0.62, 0)).add('matt', 0x37a294, block(1.24, 0.26, 1.24, 0.1, 4), at(0, 0.92, 0.08));
    p.add('matt', tone, block(1.7, 1.45, 0.4, 0.16, 4), at(0, 1.25, -0.62, -0.12));
    for (const s of [-1, 1]) p.add('matt', tone, block(0.36, 0.74, 1.45, 0.14, 4), at(s * 0.82, 0.98, 0.02));
    for (const x of [-0.68, 0.68]) for (const z of [-0.55, 0.55]) p.add('matt', WOOD, drum(0.06, 0.04, 0.42, 12), at(x, 0.21, z));
    p.add('matt', 0xffc145, block(0.66, 0.56, 0.22, 0.1, 4), at(0.22, 1.24, -0.2, -0.3, 0.1, 0.12));
    return p;
}
function lamp() {
    const p = new Parts();
    p.add('gloss', INK, drum(0.4, 0.44, 0.08, 36), at(0, 0.04, 0)).add('gloss', INK, drum(0.035, 0.035, 2.5, 12), at(0, 1.3, 0));
    p.add('matt', 0xfff1d6, drum(0.36, 0.62, 0.72, 40), at(0, 2.75, 0)).add('lit', 0xffe7ae, drum(0.57, 0.6, 0.02, 40), at(0, 2.4, 0));
    return p;
}
function guitar() {
    const p = new Parts();
    p.add('gloss', 0xd9822b, drum(0.52, 0.52, 0.2, 48).rotateX(PI / 2), at(0, 0.55, 0)).add('gloss', 0xd9822b, drum(0.4, 0.4, 0.2, 48).rotateX(PI / 2), at(0, 1.18, 0)).add('gloss', 0xd9822b, block(0.56, 0.5, 0.2, 0.04), at(0, 0.86, 0));
    p.add('gloss', INK, drum(0.17, 0.17, 0.02, 32).rotateX(PI / 2), at(0, 0.98, 0.105)).add('matt', INK, block(0.36, 0.08, 0.04, 0.02), at(0, 0.46, 0.115));
    p.add('matt', WOOD, block(0.15, 1.5, 0.09, 0.02), at(0, 2.2, 0.05)).add('matt', INK, block(0.24, 0.4, 0.09, 0.03), at(0, 3.1, 0.03));
    for (let i = 0; i < 4; i++) p.add('gloss', 0xfff7e8, block(0.008, 2.6, 0.008, 0, 1), at(-0.045 + i * 0.03, 1.75, 0.128));
    return p;
}
function camera3() {
    const p = new Parts();
    p.add('gloss', INK, block(1.1, 0.72, 0.42, 0.1, 4), at(0, 0.36, 0)).add('gloss', 0xf4e6d8, block(1.12, 0.2, 0.44, 0.05), at(0, 0.62, 0)).add('gloss', INK, block(0.36, 0.2, 0.3, 0.05), at(0, 0.8, 0));
    p.add('gloss', 0x2b2b30, drum(0.29, 0.31, 0.34, 40).rotateX(PI / 2), at(0, 0.35, 0.34)).add('gloss', 0x5d8fd8, new SphereGeometry(0.23, 30, 18).scale(1, 1, 0.3), at(0, 0.35, 0.5)).add('gloss', RED, drum(0.07, 0.07, 0.05, 20), at(0.38, 0.75, 0));
    return p;
}

function market() {
    const p = new Parts();
    p.add('matt', 0xffe6d3, drum(6.4, 6.4, 0.24, 96), at(0, 0.12, 0));
    // A stall with a striped roof behind the seller's things
    p.add('matt', 0xffcaa6, block(9.2, 4.3, 0.2, 0.05), at(0, 2.4, -2.9));
    for (const x of [-4.7, 4.7]) p.add('matt', WOOD, drum(0.09, 0.09, 5, 14), at(x, 2.6, -0.9));
    for (let i = 0; i < 13; i++) {
        p.add('matt', i % 2 ? 0xffffff : RED, block(0.77, 0.08, 2.9, 0.02), at(-4.62 + i * 0.77, 5.05, -1.6, 0.3));
        p.add('matt', i % 2 ? 0xffffff : RED, drum(0.385, 0.385, 0.08, 28).rotateX(PI / 2), at(-4.62 + i * 0.77, 4.62, -0.2));
    }
    // Shelf with the smaller finds
    p.add('matt', WOOD, block(3.3, 0.12, 0.8, 0.03), at(2.7, 2.5, -2.4)).add('matt', WOOD, block(3.3, 0.12, 0.8, 0.03), at(2.7, 3.55, -2.4));
    [[1.5, 0x4a86e8, 0.8], [2.1, 0xffc145, 0.62], [2.5, 0x2f8f83, 0.72], [2.95, 0xffffff, 0.66]].forEach(([x, tone, h]) => p.add('matt', tone, block(0.34, h, 0.56, 0.03), at(x, 2.56 + h / 2, -2.35)));
    p.add('gloss', 0xffffff, drum(0.26, 0.17, 0.62, 32), at(3.75, 2.87, -2.35)).add('gloss', 0x4a86e8, new TorusGeometry(0.27, 0.05, 12, 36).rotateX(PI / 2), at(3.75, 3.16, -2.35));
    p.add('gloss', RED, drum(0.32, 0.32, 0.42, 32), at(1.7, 3.82, -2.35)).add('gloss', 0xffffff, drum(0.2, 0.32, 0.12, 32), at(1.7, 4.08, -2.35)).add('matt', 0xffc145, block(0.7, 0.42, 0.5, 0.05), at(3.1, 3.82, -2.35));
    // A rug under it all
    p.add('matt', 0xd9826a, block(6.6, 0.03, 3.4, 0.01, 1), at(-0.4, 0.26, 1)).add('matt', 0xf3b79d, block(6.1, 0.032, 2.9, 0.01, 1), at(-0.4, 0.262, 1));
    return p;
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour), market().build());
    await pause();
    const under = footing(14, 13, 0.35);
    scene.add(under);
    const things = [[armchair(), 0.1, 1.0, -0.35, 1.15], [lamp(), -2.5, -0.4, 0, 1.15], [guitar(), 2.1, 0.1, -0.3, 1.0], [camera3(), 2.9, 1.7, -0.5, 1]].map(([parts, x, z, turn, s]) => {
        const g = new Group();
        g.add(parts.build());
        g.position.set(x, 0.28, z);
        g.rotation.y = turn;
        g.scale.setScalar(s);
        const f = footing(1.6, 1.4, 0.3);
        f.position.y = 0.01;
        g.add(f);
        scene.add(g);
        return g;
    });
    const chair = things[0];
    await pause();
    // A viewfinder that settles round the chair, a flash, and the photo it makes
    const brackets = new Parts();
    for (const x of [-1, 1]) for (const y of [-1, 1]) brackets.add('gloss', 0xffffff, block(0.62, 0.1, 0.1, 0.04), at(x * 1.35, y * 1.36, 0)).add('gloss', 0xffffff, block(0.1, 0.62, 0.1, 0.04), at(x * 1.61, y * 1.1, 0));
    const finder = brackets.build();
    const flash = new Parts().add('lit', 0xffffff, new SphereGeometry(1, 28, 18)).build();
    scene.add(finder, flash);
    const print = new Group();
    const card = new Parts().add('matt', 0xffffff, block(2.3, 2.7, 0.08, 0.03)).add('matt', 0xffcaa6, block(2.0, 1.95, 0.03, 0.01), at(0, 0.2, 0.05));
    print.add(card.build());
    const small = armchair().build();
    small.scale.set(0.72, 0.72, 0.16);
    small.position.set(0, -0.58, 0.14);
    print.add(small);
    scene.add(print);
    const tag = new Group();
    tag.add(new Parts().add('gloss', 0xffc145, side([[-0.75, -0.36, 0.08], [0.5, -0.36, 0.06], [0.88, 0, 0.06], [0.5, 0.36, 0.06], [-0.75, 0.36, 0.08]], 0.12, { bevel: 0.03 })).add('gloss', INK, drum(0.08, 0.08, 0.14, 20).rotateX(PI / 2), at(0.56, 0, 0)).add('gloss', INK, block(0.66, 0.1, 0.05, 0.02), at(-0.22, 0.1, 0.06)).add('gloss', INK, block(0.42, 0.08, 0.05, 0.02), at(-0.34, -0.12, 0.06)).build());
    scene.add(tag);
    const string = new Parts().add('matt', INK, pipe([[0, 0, 0], [0.2, 0.32, 0], [0.62, 0.42, 0]], 0.014, 16, 6), at(0.56, 0, 0)).build();
    tag.add(string);
    const buyer = person({ shirt: 0x4a86e8, legs: INK, skin: 0x9a6242, bag: 0xffc145 });
    buyer.scale.setScalar(1.35);
    const seller = person({ shirt: RED, legs: 0x3a4a6b, skin: 0xd9a077 });
    seller.scale.setScalar(1.35);
    seller.position.set(-3.7, 0.24, 1.3);
    seller.rotation.y = 0.9;
    const done = tick(0x1fa35a, 0.5).build();
    scene.add(buyer, seller, done);

    const k = wide ? 1 : 1.7;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([0, 2.3, 0], [-3.4, 2, 14.5]), [0, 2.3, 0], 32],
        [0.28, from([0, 1.7, 0.8], [0.4, 1, 10.6]), [0, 1.7, 0.8], 32],
        [0.5, from([0.6, 2.1, 0.6], [2.4, 1.2, 11]), [0.6, 2.1, 0.6], 32],
        [0.66, from([0.4, 2.0, 0.6], [1.2, 1.2, 11.4]), [0.4, 2.0, 0.6], 32],
        [1, from([0.4, 2.3, 0], [-2.6, 2.2, 14.6]), [0.4, 2.3, 0], 32],
    ];
    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        view.centre = wide ? [0.67, 0.52] : [0.5, 0.42];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 6;
        view.far = away + 40;
        const aim = part(q, 0.08, 0.2);
        const off = part(q, 0.3, 0.34);
        finder.position.set(mix(1.6, 0.1, aim), mix(3, 1.65, aim), 2.3);
        finder.rotation.z = (1 - aim) * 0.2;
        finder.scale.setScalar(Math.max(0.0001, pop((q - 0.05) / 0.04) * mix(1.3, 1, aim) * (1 - off)));
        const glow = part(q, 0.24, 0.255) - part(q, 0.255, 0.3);
        flash.scale.setScalar(Math.max(0.0001, glow * 0.5));
        flash.position.set(0.1, 3.4, 2.6);
        // The photo floats up; the price hangs itself on it.
        const out = part(q, 0.28, 0.4);
        const gone = part(q, 0.68, 0.74);
        print.position.set(mix(0.1, 2.5, out), mix(1.8, 3.1, out) + Math.sin(time * 1.3) * 0.04, mix(2.2, 2, out));
        print.rotation.set(0, -0.22 + (1 - out) * 0.6, (1 - out) * -0.3 + 0.05);
        print.scale.setScalar(Math.max(0.0001, pop((q - 0.27) / 0.08) * (1 - gone)));
        const price = part(q, 0.44, 0.54);
        const sold = part(q, 0.68, 0.74);
        tag.position.set(mix(mix(5, 1.75, price), -0.85, sold), mix(mix(4.6, 1.75, price), 1.55, sold), mix(2.5, 2.3, sold));
        tag.rotation.z = -0.25 + Math.sin(time * 2) * 0.05 + (1 - price) * 1.4;
        tag.scale.setScalar(Math.max(0.0001, pop((q - 0.42) / 0.05) * 0.95 * (1 - part(q, 0.84, 0.88))));
        // Someone comes for the chair, and it leaves with them.
        const come = part(q, 0.66, 0.8);
        const leave = part(q, 0.88, 1);
        buyer.position.set(mix(9, 2.15, come) + leave * 1.1, 0.26, mix(3, 2.3, come));
        buyer.rotation.y = mix(-PI / 2, -0.9, come);
        const step = (come > 0 && come < 1) || (leave > 0 && leave < 1) ? Math.sin(q * 260) * 0.5 : 0;
        buyer.userData.legs.forEach((l, i) => { l.rotation.x = i ? step : -step; });
        buyer.userData.arms[1].rotation.x = -1.1 * part(q, 0.8, 0.85);
        chair.position.x = 0.1 + leave * 1.0;
        chair.position.y = 0.28 + Math.sin(leave * PI) * 0.2;
        done.position.set(0.2, 3.5 + Math.sin(time * 1.6) * 0.05, 1.4);
        done.scale.setScalar(pop((q - 0.83) / 0.05));
        done.rotation.y = Math.sin(time * 1.1) * 0.3;
        seller.userData.arms[1].rotation.x = q < 0.34 ? -1.35 : -0.3;
        seller.userData.arms[0].rotation.x = q < 0.34 ? -1.35 : 0;
        seller.userData.arms[1].rotation.z = q > 0.8 ? 2.5 + Math.sin(time * 6) * 0.25 : 0.12;
    };
}
