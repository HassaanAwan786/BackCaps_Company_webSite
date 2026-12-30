// Loaders: every size of vehicle on one road, a truck being filled, and the fleet from above.
import { Group } from 'three';
import { at } from '../hq/shapes.js';
import { Parts, block, carton, drum, hauler, lorry, pickup, scooter, van } from './kit.js';
import { clamp, ease, mix, part, pause, track } from './stage.js';
import { footing, ground, street, tarmac } from './town.js';

const BLUE = 0x0b4fc9;
const palette = {
    walls: [0x2b6be0, 0x3f7dea, 0x1f5dd4, 0x5b93f2], edge: 0x86b0f8, frame: 0xcfe0ff, glass: 0x0c3a94, glow: 0xffe2a0, door: 0x0a3486,
    accents: [0xffc531, 0xffffff, 0x9cc0fb], path: 0x4c86ec, paint: 0xe9f1ff, post: 0x0a3486, leaf: 0x67a0ff, trunk: 0x0a3486,
};

function goods() {
    const fridge = new Parts();
    fridge.add('gloss', 0xf2f5fa, block(0.78, 1.75, 0.74, 0.06, 3), at(0, 0.875, 0));
    fridge.add('matt', 0x9aa7b8, block(0.8, 0.014, 0.76, 0, 1), at(0, 1.14, 0));
    for (const [y, h] of [[1.38, 0.32], [0.82, 0.46]]) fridge.add('gloss', 0x6d7a8c, block(0.035, h, 0.035, 0.015), at(-0.41, y, 0.26));
    const sofa = new Parts();
    const cloth = 0xffc531;
    sofa.add('matt', cloth, block(0.9, 0.3, 1.9, 0.08, 3), at(0, 0.3, 0));
    sofa.add('matt', cloth, block(0.26, 0.76, 1.9, 0.1, 3), at(0.36, 0.52, 0));
    for (const s of [-1, 1]) {
        sofa.add('matt', cloth, block(0.9, 0.5, 0.22, 0.09, 3), at(0, 0.4, s * 0.88));
        sofa.add('matt', 0xffd765, block(0.62, 0.17, 0.76, 0.07, 3), at(-0.1, 0.52, s * 0.38));
        for (const x of [-0.36, 0.38]) sofa.add('matt', 0x3b2a1c, drum(0.03, 0.02, 0.16, 8), at(x, 0.08, s * 0.82));
    }
    const washer = new Parts();
    washer.add('gloss', 0xffffff, block(0.66, 0.84, 0.64, 0.05, 3), at(0, 0.42, 0));
    washer.add('gloss', 0xaab4c2, drum(0.24, 0.24, 0.05, 32).rotateZ(Math.PI / 2), at(-0.325, 0.4, 0));
    washer.add('gloss', 0x12233f, drum(0.185, 0.185, 0.07, 32).rotateZ(Math.PI / 2), at(-0.33, 0.4, 0));
    washer.add('matt', 0xc9d2de, block(0.02, 0.1, 0.5, 0.01, 1), at(-0.33, 0.74, 0));
    return [
        [fridge, [1.75, 0, -0.55]], [sofa, [0.35, 0, 0.0]], [washer, [1.7, 0, 0.5]], [carton(0.7, 0.55, 0.6), [-1.0, 0, -0.6]],
        [carton(0.62, 0.45, 0.62, 0xc89058), [-1.0, 0, 0.35]], [carton(0.5, 0.4, 0.5), [-0.98, 0.55, -0.6]], [carton(0.46, 0.36, 0.44, 0xe0b07c), [-1.0, 0.45, 0.35]],
    ].map(([parts, place]) => {
        const g = parts.build();
        g.userData.place = place;
        return g;
    });
}

export const colour = BLUE;
export const light = { sky: 0xdfeaff, floor: 0x2f6fe0, fill: 1.5, sun: 0xfff0d8, power: 2.7, room: 0.55 };

export async function build({ scene, camera, view, wide }) {
    const town = await street(palette, { seed: 11, period: 48 });
    scene.add(ground(0x1c5cd6), tarmac(0x0a3b9e), town);
    await pause();

    const fleet = [];
    for (const [make, x, z, foot] of [
        [() => scooter({ crate: 0xffc531 }), 0, 0.2, [2, 1]], [() => pickup({}), -5.4, 0.1, [4.8, 2.4]], [() => van({ door: 0x1a5ce0 }), -11.6, 0, [5.8, 2.8]],
        [() => lorry({ stripe: 0x1a5ce0 }), -19.6, 0, [8, 3.1]], [() => hauler({ cab: 0xffffff, body: 0xffb91f }), -31, 0, [11.8, 3.1]],
    ]) {
        const g = make();
        const all = new Group();
        g.scale.setScalar(1.06);
        const f = footing(...foot, 0.55);
        if (g.userData.back) f.position.x = (g.userData.front + g.userData.back) / 2;
        all.add(g, f);
        all.position.set(x, 0, z);
        scene.add(all);
        fleet.push({ all, g, x });
        await pause();
    }
    const load = carton(0.62, 0.5, 0.56);
    const bed = load.repeat([at(-1.7, 0.79, -0.3), at(-1.02, 0.79, -0.32), at(-1.68, 0.79, 0.36), at(-0.34, 0.79, 0.3), at(-1.35, 1.29, 0, 0, 0.3)]);
    fleet[1].g.add(bed);

    // The one being loaded waits further back, against the kerb.
    const here = -66;
    const open = lorry({ open: true, long: 5.6 });
    open.position.set(here, 0, 0.1);
    const under = footing(9.4, 3.3, 0.55);
    under.position.x = here;
    scene.add(open, under);
    const deck = open.userData.mid;
    await pause();
    const cargo = goods();
    cargo.forEach((g) => open.add(g));

    let gone = 0;
    const p0 = wide ? 1 : 1.9;
    const stops = [
        [0, [2.8, 1.5, 6.6 * p0], [0, 0.95, 0], 34],
        [0.09, [-4.2, 1.7, 7.6 * p0], [-5.2, 1.0, 0], 34],
        [0.17, [-9.8, 1.9, 8.8 * p0], [-11.6, 1.15, 0], 34],
        [0.25, [-17, 2.2, 11 * p0], [-19.8, 1.5, 0], 34],
        [0.32, [-27.4, 2.5, 14 * p0], [-31, 1.6, 0], 34],
        [0.43, [here - 13.2, 3.1, 4.4 * p0], [here - 1.4, 1.7, 0.1], 33],
        [0.62, [here - 12.6, 3.3, 6.6 * p0], [here - 0.9, 1.6, 0], 33],
        [0.76, [-24, 15, 24 * p0], [-15, 0, 0], 36],
        [1, [-15, 17.5, 25 * p0], [-13, 0, -0.5], 36],
    ];
    view.near = 24 * p0;
    view.far = 74 * p0;

    return (p, time, dt) => {
        view.aim.copy(track(camera, stops, p));
        view.centre = wide ? [mix(0.58, 0.64, part(p, 0.62, 0.78)), mix(0.6, 0.27, part(p, 0.64, 0.8))] : [0.44, mix(0.42, 0.3, part(p, 0.64, 0.8))];
        // The convoy keeps moving; it only stands still while the truck is filled.
        const speed = 7 * (1 - part(p, 0.33, 0.4) + part(p, 0.63, 0.72));
        gone += speed * dt;
        town.userData.roll(view.aim.x, gone);
        fleet.forEach(({ all, g, x }, i) => {
            all.position.x = x + Math.sin(time * 0.5 + i * 1.7) * 0.16;
            g.position.y = Math.sin(time * 9 + i * 2) * 0.006;
            g.userData.wheels.forEach((w) => { w.rotation.z = -gone / g.userData.radius; });
        });
        cargo.forEach((g, i) => {
            const t = part(p, 0.41 + i * 0.024, 0.48 + i * 0.024);
            const [x, y, z] = g.userData.place;
            g.visible = p > 0.3 && p < 0.8;
            const start = open.userData.back - 2.6 - i * 0.35;
            g.position.set(mix(start, deck + x, t), mix(0, 1.03 + y, ease(clamp(t * 1.8))) + Math.sin(t * Math.PI) * 0.3, mix((i % 3 - 1) * 1.05, z, t));
            g.rotation.y = (1 - t) * (i % 2 ? 0.7 : -0.6);
        });
    };
}
