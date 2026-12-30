// Logistics: a parcel leaves a house, passes through the depot and reaches another door.
import { Group, SphereGeometry } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, carton, container, drum, house, tree, van } from './kit.js';
import { clamp, mix, part, pause, track } from './stage.js';
import { footing, ground, tarmac } from './town.js';

const RED = 0xc8161d;
export const colour = 0xf7e9e6;
export const light = { sky: 0xffffff, floor: 0xf0cfc8, fill: 1.35, sun: 0xfff0dd, power: 2.3, room: 0.5 };

function garden(p, x, seed, tone) {
    // Path, hedge, letterbox
    for (let i = 0; i < 4; i++) p.add('matt', 0xffffff, block(1.1, 0.06, 0.5, 0.05), at(x - 0.62, 0.05, -4.2 + i * 0.6));
    for (const [hx, w] of [[-3.5, 3.6], [3.2, 4.8]]) p.add('matt', tone, block(w, 0.62, 0.5, 0.2, 3), at(x + hx, 0.33, -3.1));
    p.add('matt', 0x3a2a2a, block(0.07, 0.95, 0.07, 0.02), at(x - 1.6, 0.47, -2.7));
    p.add('gloss', RED, block(0.46, 0.3, 0.28, 0.1, 3), at(x - 1.6, 1.05, -2.7));
}

function depot(p, x) {
    const [W, H, D] = [17, 5.6, 8];
    const z = -7.6;
    p.add('matt', 0xf3d9d4, block(W, 0.3, D + 1.6, 0.04), at(x, 0.15, z + 0.4));
    p.add('matt', 0xe9bfb8, block(W, H, 0.25, 0.04), at(x, H / 2, z - D / 2));
    for (const s of [-1, 1]) p.add('matt', 0xe3b1a9, block(0.25, H, D, 0.04), at(x + s * W / 2, H / 2, z));
    p.add('matt', 0xffffff, block(W + 0.8, 0.34, D + 0.9, 0.06), at(x, H + 0.12, z));
    p.add('gloss', RED, block(W + 0.84, 0.9, 0.16, 0.04), at(x, H - 0.16, z + D / 2 + 0.42));
    for (let i = 0; i < 5; i++) p.add('lit', 0xfff3dc, block(0.14, 0.05, D - 2, 0.02, 1), at(x - 6.4 + i * 3.2, H - 0.16, z));
    for (let i = 0; i < 4; i++) p.add('matt', 0xffffff, block(0.22, H, 0.22, 0.04), at(x - W / 2 + 0.3 + i * (W - 0.6) / 3, H / 2, z + D / 2));
    // Racks
    const rack = 0x33424f;
    for (let i = 0; i < 6; i++) {
        const rx = x - 6.8 + i * 2.7;
        for (const s of [-1, 1]) for (const d of [-0.45, 0.45]) p.add('matt', rack, block(0.08, 4.3, 0.08, 0.01, 1), at(rx + s * 1.2, 2.3, z - 3.1 + d));
        for (const y of [0.55, 1.75, 2.95]) {
            p.add('matt', 0xf0a02c, block(2.44, 0.12, 0.07, 0.01, 1), at(rx, y, z - 2.62));
            p.add('matt', 0xe8d2bd, block(2.4, 0.05, 0.98, 0.01, 1), at(rx, y + 0.06, z - 3.1));
        }
    }
    // Conveyor
    p.add('matt', 0x27323d, block(13.5, 0.1, 0.86, 0.04), at(x, 1.12, z + 1.2));
    for (const s of [-1, 1]) p.add('gloss', 0xc4ccd6, block(13.6, 0.2, 0.06, 0.02), at(x, 1.12, z + 1.2 + s * 0.46));
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) p.add('matt', rack, block(0.07, 0.85, 0.07, 0.01, 1), at(x - 6.3 + i * 1.8, 0.7, z + 1.2 + s * 0.4));
    p.add('gloss', 0xffffff, block(1.1, 1.25, 1.35, 0.08), at(x + 1.6, 1.85, z + 1.2));
    p.add('lit', 0x5fe08a, block(0.12, 0.05, 0.03, 0.01, 1), at(x + 1.8, 2.3, z + 1.89));
}

export async function build({ scene, camera, view, wide }) {
    const [A, M, B] = [0, 29, 60];
    const road = tarmac(0x6a5659);
    const Z = 1.75; // the middle of the road
    road.position.z = Z;
    scene.add(ground(0xf3ddd8), road);
    const p = new Parts();
    for (let i = 0; i < 40; i++) p.add('matt', 0xffffff, block(1.9, 0.012, 0.13, 0, 1), at(-40 + i * 4, 0.022, Z + 0.3));
    for (const z of [Z - 3.55, Z + 3.55]) p.add('matt', 0xffffff, block(190, 0.12, 0.24, 0.03, 1), at(30, 0.06, z));
    // A pale town far behind, and a few clouds
    const rnd = random(9);
    for (let x = -46; x < 118; x += 5.2) {
        const [h, w] = [4 + rnd() * 7, 3.6 + rnd() * 1.6];
        p.add('matt', [0xf1cfc8, 0xf6dcd2, 0xe9c3bb][Math.floor(rnd() * 3)], block(w, h, 4, 0.06), at(x, h / 2, -23 - rnd() * 5));
        for (let y = 1.6; y < h - 0.8; y += 1.5) for (let i = 0; i < 3; i++) p.add('matt', 0xfff6ef, block(0.6, 0.8, 0.1, 0.02, 1), at(x + (i - 1) * 1.1, y, -20.9));
    }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) p.add('lit', 0xffffff, new SphereGeometry(1.1 + rnd(), 16, 10).scale(1.6, 0.62, 0.8), at(-26 + i * 14 + j * 1.7, 13.5 + (i % 3) * 1.6 + (j % 2) * 0.35, -31));
    await pause();
    garden(p, A, 1, 0x8fb58a);
    garden(p, B, 2, 0x8fb58a);
    depot(p, M);
    await pause();
    scene.add(p.build());
    await pause();

    const homes = [[A, 0xffffff, 0xb5443f, 0x7a1f22], [B, 0xf9d9a8, 0x34495e, 0x1f5b52], [A - 8.4, 0xf2c9bf, 0x7d4a45, 0x3b2a22], [A + 9, 0xe9d5c3, 0x5b6b7a, 0x3b2a22], [B - 9.6, 0xffffff, 0x9c4b43, 0x3b2a22], [B + 8.6, 0xf0c3b8, 0x5b6b7a, 0x7a1f22]];
    for (const [i, [x, wall, roof, door]] of homes.entries()) {
        if (i % 2) await pause();
        const g = house(wall, roof, { door, w: i < 2 ? 4.4 : 5, h: i < 2 ? 2.7 : 3.4, d: 3.4 }).build();
        g.position.set(x, 0, i < 2 ? -6.5 : -8.4);
        g.scale.setScalar(1.12);
        scene.add(g);
    }
    const spots = [[-5, -4.6], [4.6, -5], [13.5, -5.4], [17, -9], [42, -6], [46, -9.4], [55.4, -4.8], [64.6, -5], [72, -5], [-12, -5.4]];
    scene.add(tree(0x9cc295, 0x6b4a3c, 4).repeat(spots.map(([x, z], i) => at(x, 0, z, 0, i, 0))));
    [[0xc8161d, 45.5, 0], [0xf0a02c, 45.5, 2.55], [0x3d6f8e, 42.2, 0]].forEach(([c, x, y]) => { const g = container(c).build(); g.position.set(x, y, -13.6 + (x > 44 ? 0 : 1)); scene.add(g); });

    await pause();
    // Four sizes to choose from, and the one that travels.
    const sizes = [[0.34, 0.24, 0.3], [0.52, 0.38, 0.44], [0.72, 0.56, 0.6], [0.95, 0.78, 0.78]].map(([w, h, d], i) => {
        const g = carton(w, h, d, i === 2 ? 0xdcaa74 : 0xe0bb8f, i === 2 ? RED : 0xffffff).build();
        g.position.set(A + [-0.72, 0.0, 0.92, 2.1][i] * 1.02 + 0.4, 0.12, -2.35);
        g.rotation.y = [0.3, -0.2, 0.12, -0.1][i];
        scene.add(g);
        return g;
    });
    const parcel = sizes[2];
    const home = parcel.position.clone();

    // Stock on the racks and on the belt
    const stock = carton(0.62, 0.5, 0.6);
    const shelves = [];
    for (let i = 0; i < 6; i++) for (const y of [0.64, 1.84, 3.04]) for (let k = 0; k < 3; k++) if ((i * 7 + k * 3 + y * 10) % 5 > 1) shelves.push(at(M - 7.55 + i * 2.7 + k * 0.76, y, -10.7, 0, ((i + k) % 3 - 1) * 0.08));
    scene.add(stock.repeat(shelves));
    const belt = Array.from({ length: 6 }, (_, i) => {
        const g = carton(0.6 + (i % 3) * 0.08, 0.4 + (i % 2) * 0.14, 0.52, i % 2 ? 0xd3a06a : 0xe0b887, i === 3 ? RED : 0xf1e2c8).build();
        scene.add(g);
        return g;
    });

    await pause();
    const ride = new Group();
    const vehicle = van({ body: 0xffffff, door: RED, low: 0x39282a });
    vehicle.scale.setScalar(1.08);
    ride.add(vehicle, footing(6.2, 2.9, 0.42));
    scene.add(ride);

    const k = wide ? 1 : 1.9;
    const stops = [
        [0, [A - 0.6, 2.1, 6.4 * k], [A + 0.9, 1.05, -2.6], 32],
        [0.2, [A + 4.6, 2.6, 9.6 * k], [A + 3.0, 1.2, -2.0], 33],
        [0.32, [A + 9, 4.4, 14 * k], [A + 6.5, 1.2, -2], 34],
        [0.45, [M - 5, 4.2, 14.5 * k], [M - 0.4, 1.9, -5], 34],
        [0.62, [M + 4, 3.4, 12.5 * k], [M + 1, 1.8, -5], 34],
        [0.76, [B - 9, 3.8, 13.5 * k], [B - 5, 1.3, -2], 34],
        [0.88, [B - 0.6, 2.7, 10.5 * k], [B + 1.6, 1.4, -2.6], 34],
        [1, [B + 0.4, 2.2, 8.4 * k], [B + 0.5, 1.25, -3.2], 34],
    ];
    view.near = 22 * k;
    view.far = 62 * k;
    const curb = Z - 1.5;

    return (p, time) => {
        view.aim.copy(track(camera, stops, p));
        view.centre = wide ? [0.58, 0.62] : [0.42, 0.42];
        // Parks beside the house, drives, waits at the depot, drives again.
        const x = mix(mix(A + 7.6, M - 1.5, part(p, 0.24, 0.45)), B + 5.4, part(p, 0.6, 0.84));
        ride.position.set(x, 0, curb);
        vehicle.position.y = Math.sin(time * 14) * 0.004;
        vehicle.userData.wheels.forEach((w) => { w.rotation.z = -x / vehicle.userData.radius; });

        sizes.forEach((g, i) => { if (i !== 2) g.position.y = 0.12 + Math.max(0, Math.sin(clamp((p - 0.02 - i * 0.025) / 0.05) * Math.PI)) * 0.3; });
        const lift = part(p, 0.12, 0.17);
        const into = part(p, 0.17, 0.24);
        const out = part(p, 0.85, 0.94);
        if (p < 0.5) {
            parcel.visible = into < 0.98;
            parcel.position.set(mix(home.x, A + 5.0, into), 0.12 + lift * 1.0 + into * 0.2, mix(home.z, curb, into));
            parcel.rotation.y = 0.12 + lift * 0.5;
        } else {
            parcel.visible = out > 0.02;
            parcel.position.set(mix(B + 2.8, B - 0.95, out), mix(1.1, 0.2, out) + Math.sin(out * Math.PI) * 0.7, mix(curb, -3.95, out));
            parcel.rotation.y = 0.2 + (1 - out) * 1.4;
        }
        belt.forEach((g, i) => {
            const s = (time * 0.55 + i * 2.2) % 13.2;
            g.position.set(M - 6.6 + s, 1.17, -6.4);
            g.rotation.y = i % 2 ? 0.08 : -0.06;
        });
    };
}
