// Delicacia: a table to look over, a pizza to build, three ways to have it, a ride across town.
import { Group, InstancedMesh, LatheGeometry, Object3D, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, burger, drum, looks, pipe, pizza, scooter, shake } from './kit.js';
import { clamp, mix, part, pause, track } from './stage.js';
import { footing, ground, street, tarmac } from './town.js';

const PI = Math.PI;
export const colour = 0xffcf6b;
export const light = { sky: 0xfffaf0, floor: 0xffc75a, fill: 1.35, sun: 0xfff3df, power: 2.5, room: 0.5, from: [-8, 15, 6], reach: 12 };
const lathe = (points, n = 56) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), n);
const plate = (p, x, z, r = 1, tone = 0xffffff) => p.add('gloss', tone, lathe([[0, 0], [r * 0.62, 0], [r * 0.7, 0.03], [r, 0.12], [r, 0.145], [r * 0.7, 0.06], [0, 0.05]]), at(x, 0, z));

function tomato(p, x, y, z, r) {
    p.add('gloss', 0xdc3422, new SphereGeometry(r, 28, 18).scale(1, 0.84, 1), at(x, y + r * 0.82, z));
    for (let i = 0; i < 5; i++) p.add('matt', 0x4a8a35, block(r * 0.6, 0.015, r * 0.17, 0.007, 1), at(x + Math.cos(i * 1.257) * r * 0.26, y + r * 1.64, z + Math.sin(i * 1.257) * r * 0.26, 0, -i * 1.257, -0.25));
}

function table() {
    const p = new Parts();
    const rnd = random(12);
    // A checked cloth
    for (let i = 0; i < 16; i++) for (let j = 0; j < 14; j++) p.add('matt', (i + j) % 2 ? 0xfffaf0 : i % 2 ? 0xf2a18e : 0xe8705c, new PlaneGeometry(0.42, 0.42).rotateX(-PI / 2), at(0, 0.012, 0, 0, 0.32).multiply(at(-3.15 + i * 0.42, 0, -2.75 + j * 0.42)));
    // Round board under the pizza
    p.add('matt', (x, y, z) => (Math.abs(Math.sin(z * 7 + Math.sin(x * 1.3) * 0.5)) > 0.93 ? 0x5e3620 : 0x7a4a2c), drum(1.98, 1.98, 0.13, 72), at(0, 0.065, 0));
    p.add('matt', 0x7a4a2c, block(1.0, 0.13, 0.5, 0.06), at(2.3, 0.065, 0.0));
    // Tomatoes on the vine, cheese, oil, bowls of toppings, a cloth
    [[-2.5, 0.6, 0.3], [-2.95, 0.05, 0.27], [-2.35, -0.05, 0.25], [-2.8, 1.12, 0.24]].forEach(([x, z, r]) => tomato(p, x, 0, z, r));
    const bowl = [[0, 0], [0.26, 0], [0.32, 0.04], [0.5, 0.3], [0.52, 0.33], [0.48, 0.33], [0.3, 0.09], [0, 0.07]];
    [[1.65, -1.95, 0xffffff, 0x1d1b26], [2.75, -1.45, 0xe8543f, 0x4c9a40], [0.45, -2.45, 0x2f8f83, 0xf0e2cc]].forEach(([x, z, tone, fill]) => {
        p.add('gloss', tone, lathe(bowl), at(x, 0, z));
        for (let i = 0; i < 24; i++) { const a = rnd() * 6.3; const q = Math.sqrt(rnd()) * 0.34; p.add('gloss', fill, new SphereGeometry(0.085, 10, 8), at(x + Math.cos(a) * q, 0.24 + (0.34 - q) * 0.3, z + Math.sin(a) * q)); }
    });
    p.add('gloss', 0x7f9a2c, lathe([[0, 0], [0.2, 0], [0.22, 0.04], [0.22, 0.72], [0.17, 0.88], [0.075, 1.02], [0.07, 1.28], [0, 1.28]]), at(-1.9, 0, -1.95));
    p.add('matt', 0xc99a62, drum(0.075, 0.065, 0.16, 16), at(-1.9, 1.35, -1.95));
    p.add('matt', 0xfff4dc, drum(0.226, 0.226, 0.32, 36), at(-1.9, 0.4, -1.95));
    p.add('matt', 0xd59a5e, drum(0.15, 0.15, 1.7, 24).rotateZ(PI / 2), at(-0.7, 0.15, 2.65, 0, 0.35));
    for (const s of [-1, 1]) p.add('matt', 0xb67840, drum(0.06, 0.06, 0.34, 14).rotateZ(PI / 2), at(-0.7 + s * 0.95, 0.15, 2.65 - s * 0.35, 0, 0.35));
    // A wedge of cheese
    p.add('matt', 0xffd457, drum(0.62, 0.62, 0.36, 3), at(1.55, 0.18, 2.35, 0, 0.5));
    // Basil in a pot
    p.add('matt', 0xd0673c, drum(0.42, 0.32, 0.6, 32), at(-3.35, 0.3, -1.35));
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.3; const q = rnd() * 0.5; p.add('leafy', i % 3 ? 0x4c9a40 : 0x6fb344, new SphereGeometry(0.17, 12, 8).scale(1.2, 0.18, 0.7), at(-3.35 + Math.cos(a) * q, 0.68 + rnd() * 0.6 - q * 0.3, -1.35 + Math.sin(a) * q, rnd() - 0.5, -a, 0.4)); }
    return p;
}

function menu() {
    const p = new Parts();
    // Dishes around the pizza, for the first look over the table
    plate(p, 4.3, 0.6, 1.05);
    plate(p, 4.1, -2.3, 0.8, 0xe8543f);
    plate(p, 1.9, -4.3, 1.1, 0x2f8f83);
    const rnd = random(31);
    // Chips beside the burger, pasta on the green plate
    for (let i = 0; i < 26; i++) p.add('matt', i % 3 ? 0xf6b93f : 0xe9a02c, block(0.075, 0.075, 0.62, 0.02, 1), at(5.25 + rnd() * 0.5, 0.14 + rnd() * 0.3, 1.2 + rnd() * 0.5, rnd() * 0.5, rnd() * 3));
    for (let i = 0; i < 16; i++) p.add('gloss', i % 2 ? 0xf6d27a : 0xf0c25c, new TorusGeometry(0.2 + rnd() * 0.3, 0.04, 8, 40), at(1.9 + (rnd() - 0.5) * 0.4, 0.2 + i * 0.022, -4.3 + (rnd() - 0.5) * 0.4, PI / 2 + (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.6));
    for (let i = 0; i < 4; i++) p.add('gloss', 0xc5341f, new SphereGeometry(0.16, 18, 12), at(1.9 + Math.cos(i * 1.7) * 0.26, 0.6, -4.3 + Math.sin(i * 1.7) * 0.26));
    return p;
}

/** Three stands: a box for delivery, a set place at the table, a bag to carry out. */
function ways() {
    const p = new Parts();
    const stand = (x, tone) => p.add('matt', tone, drum(1.5, 1.5, 0.3, 64), at(x, 0.15, 0));
    stand(-3.6, 0xfff1cf); stand(0, 0xffffff); stand(3.6, 0xfff1cf);
    // Delivery: boxes
    for (let i = 0; i < 3; i++) {
        p.add('matt', 0xf4e3c6, block(1.75, 0.22, 1.75, 0.02), at(-3.6, 0.42 + i * 0.235, 0, 0, i * 0.12 - 0.1));
        p.add('matt', 0xe8543f, block(1.76, 0.05, 1.76, 0.02), at(-3.6, 0.5 + i * 0.235, 0, 0, i * 0.12 - 0.1));
    }
    p.add('gloss', 0xe8543f, drum(0.42, 0.42, 0.012, 40), at(-3.6, 1.0, 0));
    p.add('gloss', 0xffffff, drum(0.3, 0.3, 0.016, 40), at(-3.6, 1.0, 0));
    // Dine-in: plate, knife, fork, glass, flower
    p.add('gloss', 0xffffff, lathe([[0, 0], [0.5, 0], [0.58, 0.03], [0.82, 0.1], [0.82, 0.12], [0.58, 0.05], [0, 0.04]]), at(0, 0.3, 0.1));
    p.add('gloss', 0xe8543f, lathe([[0, 0], [0.34, 0], [0.4, 0.03], [0.56, 0.08], [0.56, 0.1], [0, 0.05]]), at(0, 0.36, 0.1));
    for (const s of [-1, 1]) {
        p.add('gloss', 0xc7cfd9, block(0.07, 0.025, 0.78, 0.01), at(s * 1.0, 0.32, 0.3));
        p.add('gloss', 0xc7cfd9, block(s < 0 ? 0.17 : 0.1, 0.025, 0.36, 0.01), at(s * 1.0, 0.32, -0.26));
    }
    p.add('gloss', 0x2f8f83, lathe([[0, 0], [0.16, 0], [0.2, 0.3], [0.1, 0.55], [0.1, 0.62], [0, 0.62]], 32), at(0.5, 0.3, -0.92));
    p.add('matt', 0x4c9a40, pipe([[0.5, 0.9, -0.92], [0.48, 1.3, -0.92], [0.54, 1.62, -0.88]], 0.015, 10, 6));
    for (let i = 0; i < 7; i++) p.add('matt', 0xffffff, new SphereGeometry(0.09, 12, 8).scale(1, 0.4, 0.7), at(0.54 + Math.cos(i * 0.9) * 0.13, 1.66, -0.88 + Math.sin(i * 0.9) * 0.13, 0, -i * 0.9));
    p.add('matt', 0xffc531, new SphereGeometry(0.07, 14, 10), at(0.54, 1.68, -0.88));
    // The café around them: a tiled counter wall, a shelf of jars, lamps
    p.add('matt', 0xf2a18e, block(19, 7.4, 0.3, 0.04), at(0, 3.7, -4.6));
    for (let i = 0; i < 46; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) p.add('gloss', 0xfff3dc, new PlaneGeometry(0.4, 0.4), at(-9.25 + i * 0.41, 0.25 + j * 0.41, -4.44));
    p.add('matt', 0xffffff, block(19.1, 0.14, 0.42, 0.03), at(0, 2.18, -4.4));
    for (const [x, w] of [[-3.6, 4.4], [3.6, 4.4]]) {
        p.add('matt', 0x7a4a2c, block(w, 0.12, 0.8, 0.02), at(x, 3.5, -4.1));
        for (let i = 0; i < 8; i++) p.add('gloss', [0xe8543f, 0x2f8f83, 0xfff3dc, 0xffc531][(i * 3 + (x > 0 ? 1 : 0)) % 4], i % 3 ? drum(0.17, 0.17, 0.5 + (i % 2) * 0.2, 24) : drum(0.12, 0.2, 0.62, 24), at(x - w / 2 + 0.35 + i * 0.53, 3.86 + (i % 3 ? (i % 2) * 0.1 - 0.02 : 0.01), -4.1));
    }
    for (const x of [-3.6, 0, 3.6]) {
        p.add('matt', 0x7a4a2c, drum(0.02, 0.02, 3, 6), at(x, 6.3, -1.4));
        p.add('gloss', 0x2f8f83, lathe([[0, 0.52], [0.14, 0.5], [0.3, 0.3], [0.62, 0.02], [0.6, 0], [0.28, 0.27], [0, 0.44]], 40), at(x, 4.4, -1.4));
        p.add('lit', 0xfff6dc, new SphereGeometry(0.16, 18, 12), at(x, 4.55, -1.4));
    }
    // Takeaway: a paper bag and a cup
    p.add('matt', 0xc99a62, block(1.05, 1.45, 0.68, 0.02), at(3.4, 1.02, 0, 0, 0.25));
    p.add('matt', 0xb58450, block(1.0, 0.03, 0.62, 0.01), at(3.4, 1.745, 0, 0, 0.25));
    p.add('gloss', 0xe8543f, drum(0.3, 0.3, 0.02, 40).rotateX(PI / 2), at(3.4 + Math.sin(0.25) * 0.345, 1.05, Math.cos(0.25) * 0.345, 0, 0.25));
    for (const s of [-1, 1]) p.add('matt', 0x9a6c3c, pipe([[-0.24, 0, 0], [-0.2, 0.3, 0], [0.2, 0.3, 0], [0.24, 0, 0]], 0.022, 20, 7), at(3.4 + s * 0.05, 1.74, s * 0.25, 0, 0.25));
    p.add('gloss', 0xffffff, drum(0.26, 0.2, 0.72, 32), at(4.35, 0.66, 0.5));
    p.add('gloss', 0xe8543f, drum(0.28, 0.28, 0.07, 32), at(4.35, 1.05, 0.5));
    return p;
}

export async function build({ scene, camera, view, wide }) {
    const T = 40; // the three ways
    const S = 90; // the street
    scene.add(ground(0xffd072));
    const near = new Group();
    scene.add(near);
    near.add(table().build());
    await pause();
    near.add(menu().build());
    await pause();
    [[4.4, 4.4, 0.35], [2.6, 2.6, 0.3]].forEach(([a, b, s], i) => { const f = footing(a, b, s); f.position.set(i ? 4.3 : 0, 0.004, i ? 0.6 : 0); near.add(f); });
    const pie = pizza();
    await pause();
    const dish = new Group();
    dish.add(pie.base.build());
    dish.position.y = 0.13;
    near.add(dish);
    const bun = burger().build();
    bun.position.set(4.3, 0.07, 0.6);
    const glass = shake().build();
    glass.position.set(4.1, 0.06, -2.3);
    near.add(bun, glass);
    await pause();

    // Toppings: each kind is one draw, each piece has its own fall.
    const pieces = [];
    pie.toppings.forEach((t, kind) => {
        const meshes = t.parts.geometries().map(([look, g]) => {
            const m = new InstancedMesh(g, looks[look], t.places.length);
            m.castShadow = m.receiveShadow = true;
            m.frustumCulled = false;
            dish.add(m);
            return m;
        });
        t.places.forEach(([x, z, r], i) => pieces.push({ meshes, i, x, z, r, high: t.high, start: 0.27 + kind * 0.045 + (i / t.places.length) * 0.05 }));
    });
    const hand = new Object3D();
    let last = -1;
    const drop = (p) => {
        if (Math.abs(p - last) < 0.0002) return;
        last = p;
        for (const { meshes, i, x, z, r, high, start } of pieces) {
            const t = clamp((p - start) / 0.055);
            const fall = 1 - t * t;
            hand.position.set(x * (1 + fall * 0.35), high + fall * (3.4 + r), z * (1 + fall * 0.35));
            hand.rotation.set(fall * (r * 9 - 3) + (r - 0.5) * 0.1, r * 6.28, fall * (4 - r * 7));
            // On the first visit the finished pizza is there; it empties and is built again.
            const whole = 1 - part(p, 0.18, 0.25);
            if (whole > 0) { hand.position.set(x, high, z); hand.rotation.set((r - 0.5) * 0.1, r * 6.28, 0); }
            hand.scale.setScalar(whole > 0 ? Math.max(0.0001, whole) : t > 0 ? 1 : 0.0001);
            hand.updateMatrix();
            for (const m of meshes) { m.setMatrixAt(i, hand.matrix); m.instanceMatrix.needsUpdate = true; }
        }
    };

    await pause();
    const choices = ways().build();
    choices.position.x = T;
    scene.add(choices);
    for (const x of [-3.6, 0, 3.6]) { const f = footing(4, 4, 0.28); f.position.set(T + x, 0.004, 0); scene.add(f); }

    await pause();
    const palette = { walls: [0xfff0cf, 0xf7b98f, 0xffe0a1, 0xf4977a], edge: 0xffffff, frame: 0xffffff, glass: 0x8a5a3a, glow: 0xfff6dc, door: 0x9c3b2c, accents: [0xe8543f, 0x2f8f83], path: 0xffe6b0, paint: 0xfff6e2, post: 0x6b4631, leaf: 0x86b257, trunk: 0x7a5238 };
    const town = await street(palette, { seed: 23, period: 48 });
    await pause();
    const way = tarmac(0x8b6a4c);
    const outside = new Group();
    outside.add(town, way);
    scene.add(outside);
    const rider = scooter({ body: 0xffffff, crate: 0xe8543f });
    rider.scale.setScalar(1.5);
    const shade = footing(3.4, 1.4, 0.45);
    scene.add(rider, shade);

    const k = wide ? 1 : 1.5;
    const at0 = (x, y, z) => [x * k, y * k, z * k];
    const table3 = [
        [0, [4.4, 7.6 * k, 10.4 * k], [2.0, 0.2, -0.8], 32],
        [0.16, [2.8, 7.4 * k, 9.2 * k], [1.5, 0.2, -0.6], 32],
        [0.28, at0(-1.4, 5.6, 6.9), [0, 0.5, 0], 32],
        [0.5, at0(1.8, 5.0, 6.6), [0, 0.3, 0], 32],
    ];
    const choose = [[0.5, [T - 3.4, 5.6 * k, 20 * k], [T - 0.2, 1.1, 0], 31], [0.75, [T + 2.4, 5.0 * k, 18.5 * k], [T + 0.3, 1.1, 0], 31]];
    const track4 = [[0.75, [S + 4.5, 2.2, 8 * k], [S, 1.3, 0], 34], [1, [S - 3.2, 3.2, 9.8 * k], [S + 0.3, 1.5, -0.5], 34]];
    let gone = 0;

    return (p, time, dt) => {
        const where = p < 0.51 ? 0 : p < 0.76 ? 1 : 2;
        near.visible = where === 0;
        choices.visible = where === 1;
        outside.visible = rider.visible = shade.visible = where === 2;
        // Hidden places are far apart, so the cut happens while the camera drops through the colour.
        view.aim.copy(track(camera, [table3, choose, track4][where], p));
        const cut = Math.max(1 - Math.abs(p - 0.51) / 0.022, 1 - Math.abs(p - 0.76) / 0.022, 0);
        view.near = where === 2 ? 15 * k : where ? 26 * k : 18 * k;
        view.far = where === 2 ? 46 * k : where ? 60 * k : 44 * k;
        if (cut > 0) { view.near = mix(view.near, -2, cut); view.far = mix(view.far, 1, cut); }
        view.centre = wide ? [where === 1 ? 0.56 : 0.6, where === 2 ? 0.6 : 0.52] : [0.42, 0.4];
        if (where === 0) {
            dish.rotation.y = -0.4 + p * 3.4 + time * 0.05;
            drop(p);
        }
        if (where === 2) {
            gone += 6.5 * dt;
            town.userData.roll(S, gone);
            way.position.x = S;
            rider.position.set(S + Math.sin(time * 0.6) * 0.3, Math.sin(time * 8) * 0.008, 0.2);
            rider.rotation.x = Math.sin(time * 1.1) * 0.03;
            shade.position.set(rider.position.x, 0.03, 0.2);
            rider.userData.wheels.forEach((w) => { w.rotation.z = -gone / (rider.userData.radius * 1.5); });
        }
    };
}
