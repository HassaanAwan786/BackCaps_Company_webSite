// ZK Traders: tiles leave their boxes, become a bill, and some come back. Stock follows along.
import { Group, InstancedMesh, MeshPhysicalMaterial, Object3D, LatheGeometry, Vector2 } from 'three';
import { at } from '../hq/shapes.js';
import { Parts, block, drum, person, pipe, tick } from './kit.js';
import { follow, mix, part, path, pause, pop } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const RED = 0xb5322a;
const NAVY = 0x1b2440;
const BOX = 0xd3a06a;
export const colour = 0xdcd6cd;
export const light = { sky: 0xffffff, floor: 0xcfc6ba, fill: 1.15, sun: 0xffeed4, power: 2.5, room: 0.5, from: [-10, 16, 12], reach: 17 };
const [NX, NZ, T] = [8, 5, 0.86];
const K = 13; // the counter

function carton(open) {
    const p = new Parts();
    for (const s of [-1, 1]) p.add('matt', BOX, block(1.3, 0.8, 0.05, 0.01, 1), at(0, 0.4, s * 0.5)).add('matt', BOX, block(0.05, 0.8, 1.0, 0.01, 1), at(s * 0.63, 0.4, 0));
    p.add('matt', 0xb98a55, block(1.26, 0.04, 1, 0, 1), at(0, 0.02, 0)).add('matt', RED, block(0.5, 0.3, 0.02, 0.01, 1), at(0.2, 0.42, 0.535));
    if (open) for (const s of [-1, 1]) p.add('matt', BOX, block(1.3, 0.04, 0.5, 0.01, 1), at(0, 0.9, s * 0.68, s * 0.7));
    else p.add('matt', BOX, block(1.3, 0.05, 1.05, 0.01, 1), at(0, 0.8, 0)).add('matt', 0xf1e2c8, block(1.31, 0.01, 0.16, 0, 1), at(0, 0.83, 0));
    return p;
}

function showroom() {
    const p = new Parts();
    // Sample wall with panels of tile, a basin, a tap and a solar panel
    p.add('matt', 0xf3efe9, block(12, 5.2, 0.3, 0.05), at(0, 2.6, -4.2));
    [[-4.6, 0x7d8fa8, 0xa9b7c9], [-2.5, 0xc9b9a4, 0xe2d6c6], [-0.4, 0x2f6f7a, 0x4b96a0]].forEach(([x, a, b]) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) p.add('gloss', (i + j) % 2 ? a : b, block(0.56, 0.56, 0.06, 0.02), at(x - 0.6 + i * 0.6, 1.4 + j * 0.6, -4.0)); });
    p.add('gloss', 0xffffff, new LatheGeometry([[0, 0], [0.3, 0], [0.55, 0.2], [0.68, 0.42], [0.62, 0.42], [0.45, 0.2], [0, 0.1]].map((v) => new Vector2(...v)), 48), at(2.2, 1.7, -3.5));
    p.add('gloss', 0xc4ccd8, pipe([[2.2, 2.1, -3.95], [2.2, 2.75, -3.95], [2.2, 2.85, -3.6], [2.2, 2.62, -3.5]], 0.05, 24, 10)).add('matt', 0xffffff, block(1.7, 0.12, 1.1, 0.03), at(2.2, 1.66, -3.5));
    p.add('gloss', 0xdfe7f0, drum(0.55, 0.55, 0.05, 44).rotateX(PI / 2), at(2.2, 3.8, -4.02));
    p.add('gloss', NAVY, block(1.9, 2.7, 0.1, 0.03), at(4.6, 2.5, -3.8, -0.2));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) p.add('gloss', 0x2c4c9a, block(0.41, 0.4, 0.04, 0.01, 1), at(3.93 + i * 0.446, 2.5 - 1.09 + j * 0.437, -3.74, 0, 0, 0).premultiply(at(0, 2.5, -3.8, -0.2).multiply(at(0, -2.5, 3.8))));
    p.add('matt', 0xc7bdb0, block(NX * T + 0.5, 0.12, NZ * T + 0.5, 0.04), at(0.6, 0.06, 0.9));
    // Counter with a screen that only glows
    p.add('matt', NAVY, block(5.8, 1.3, 1.5, 0.08), at(K, 0.65, 0.4)).add('matt', 0xf5efe6, block(6.1, 0.14, 1.8, 0.05), at(K, 1.36, 0.4)).add('gloss', RED, block(5.82, 0.16, 1.52, 0.04), at(K, 1.1, 0.4));
    p.add('gloss', NAVY, block(1.5, 0.95, 0.07, 0.04), at(K - 1.8, 2.25, 0.2, -0.1, 0.25)).add('gloss', NAVY, drum(0.05, 0.05, 0.4, 12), at(K - 1.8, 1.65, 0.15)).add('gloss', NAVY, drum(0.3, 0.3, 0.04, 30), at(K - 1.8, 1.45, 0.15));
    p.add('gloss', 0xe9ecf1, block(1.6, 0.5, 0.9, 0.08), at(K + 0.4, 1.68, 0.4)).add('matt', NAVY, block(1.2, 0.05, 0.1, 0.01, 1), at(K + 0.4, 1.94, 0.5));
    p.add('matt', 0xf3efe9, block(9.4, 5.2, 0.3, 0.05), at(K, 2.6, -3.4));
    for (let r = 0; r < 2; r++) { p.add('matt', 0xffffff, block(7.6, 0.12, 1.2, 0.03), at(K, 2.7 + r * 1.35, -2.7)); }
    return p;
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(colour), showroom().build());
    await pause();
    for (const [x, z, w, d] of [[0.6, 0.9, 9, 6.4], [K, 0.4, 8, 4]]) { const f = footing(w, d, 0.35); f.position.set(x, 0.015, z); scene.add(f); }
    scene.add(carton(true).repeat([[-5.0, 2.6], [-5.0, 1.1], [-5.0, -0.4]].map(([x, z], i) => at(x, 0.02, z, 0, PI / 2 + i * 0.1 - 0.1))));
    // Forty tiles: most from the boxes, three loose ones at the end
    const tiles = new InstancedMesh(block(T * 0.95, 0.07, T * 0.95, 0.02), new MeshPhysicalMaterial({ color: 0xf4f1ec, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }), NX * NZ);
    tiles.castShadow = tiles.receiveShadow = true;
    tiles.frustumCulled = false;
    const dark = new Object3D();
    const plain = tiles.material.color.clone().set(0xffffff);
    for (let i = 0; i < NX * NZ; i++) tiles.setColorAt(i, plain.clone().set((i + Math.floor(i / NX)) % 2 ? 0xffffff : 0x8fa3b8));
    scene.add(tiles);
    // Shelf stock behind the counter; the last boxes leave and one returns
    const stock = Array.from({ length: 10 }, (_, i) => { const g = carton(false).build(); g.scale.setScalar(0.92); g.userData.home = [K - 2.9 + (i % 5) * 1.45, 2.76 + Math.floor(i / 5) * 1.35, -2.7]; g.position.set(...g.userData.home); scene.add(g); return g; });
    await pause();
    // The bill, as long as it needs to be
    const bill = new Group();
    const sheet = new Parts().add('matt', 0xffffff, block(1.1, 1, 0.03, 0.005, 1).translate(0, 0.5, 0)).build();
    bill.add(sheet);
    const rows = Array.from({ length: 7 }, (_, i) => { const p = new Parts(); if (i === 0) p.add('gloss', RED, block(0.5, 0.15, 0.02, 0.01), at(-0.2, 0, 0.02)); else p.add('matt', 0x9aa4b5, block(0.5, 0.055, 0.02, 0, 1), at(-0.2, 0, 0.02)).add('matt', i === 6 ? RED : NAVY, block(0.22, i === 6 ? 0.1 : 0.055, 0.02, 0, 1), at(0.34, 0, 0.02)); const g = p.build(); bill.add(g); return g; });
    bill.position.set(K + 0.4, 1.95, 0.52);
    bill.rotation.x = -0.1;
    scene.add(bill);
    const seller = person({ shirt: RED, legs: NAVY, skin: 0xb97a54 });
    seller.scale.setScalar(1.5);
    seller.position.set(K - 0.7, 0, -1.2);
    const buyer = person({ shirt: 0x4a86e8, legs: 0x3a4256, skin: 0xd9a077 });
    buyer.scale.setScalar(1.5);
    scene.add(seller, buyer);
    const back = carton(false).build();
    const ok = tick(0x1fa35a, 0.45).build();
    scene.add(back, ok);

    const stops = path([
        [0, [-0.6, 1.4, 0], [-4, 5, 14]], [0.3, [0, 1.2, 0.2], [2.6, 4.6, 12.5]], [0.43, [K - 0.2, 2.6, 0], [-2.8, 1.5, 11.5]], [0.62, [K, 2.7, 0], [1.6, 1.2, 10.6]],
        [0.76, [K, 2.6, -0.4], [2.8, 1.8, 13]], [1, [K, 2.7, -0.8], [-1.8, 1.6, 12.6]],
    ], wide ? 1 : 1.8);
    return (q, time) => {
        follow(camera, view, stops, q, wide);
        for (let i = 0; i < NX * NZ; i++) {
            const [c, r] = [i % NX, Math.floor(i / NX)];
            const loose = i >= NX * NZ - 3;
            const start = loose ? 0.26 + (i - NX * NZ + 3) * 0.02 : 0.02 + i * 0.0055;
            const t = part(q, start, start + 0.06);
            const [x, z] = [0.6 + (c + 0.5 - NX / 2) * T, 0.9 + (r + 0.5 - NZ / 2) * T];
            const box = i % 3;
            dark.position.set(mix(loose ? 4.9 : -5, x, t), mix(loose ? 0.2 + (i % 3) * 0.09 : 0.45, 0.16, t) + Math.sin(t * PI) * 1.8, mix(loose ? 2.9 : 2.6 - box * 1.5, z, t));
            dark.rotation.set(Math.sin(t * PI) * 1.2, 0, Math.sin(t * PI) * 0.5);
            dark.scale.setScalar(loose ? 1 : Math.max(0.0001, Math.min(1, t * 8)));
            dark.updateMatrix();
            tiles.setMatrixAt(i, dark.matrix);
        }
        tiles.instanceMatrix.needsUpdate = true;
        const print = part(q, 0.42, 0.6);
        sheet.scale.y = Math.max(0.001, print * 2.3);
        rows.forEach((g, i) => { const y = print * 2.3 - 0.22 - i * 0.29; g.position.y = y; g.visible = y > 0.06; });
        seller.userData.arms.forEach((a, i) => { a.rotation.x = -1.0 + Math.sin(time * 7 + i * 2) * 0.12 * (q > 0.38 && q < 0.6 ? 1 : 0); });
        // Two boxes were sold; one comes back with its buyer.
        const come = part(q, 0.68, 0.79);
        const put = part(q, 0.8, 0.87);
        const shelf = part(q, 0.88, 0.95);
        buyer.position.set(mix(K + 9, K + 3.4, come), 0, 1.4);
        buyer.rotation.y = -PI / 2 - 0.2 * come;
        const step = come > 0 && come < 1 ? Math.sin(q * 280) * 0.5 : 0;
        buyer.userData.legs.forEach((l, i) => { l.rotation.x = i ? step : -step; });
        buyer.userData.arms.forEach((a) => { a.rotation.x = put > 0.5 ? -0.2 : -1.35; });
        const home = stock[9].userData.home;
        const [hx, hy, hz] = [buyer.position.x - 0.85, 1.3, 1.4];
        back.position.set(mix(mix(hx, K + 2.0, put), home[0], shelf), mix(mix(hy, 1.44, put), home[1], shelf) + Math.sin(put * PI) * 0.3 + Math.sin(shelf * PI) * 0.6, mix(mix(hz, 0.4, put), home[2], shelf));
        back.scale.setScalar(0.92);
        back.visible = q > 0.67;
        stock.forEach((g, i) => { const gone = i === 9 ? part(q, 0.4, 0.45) : i === 8 ? part(q, 0.43, 0.48) : 0; g.scale.setScalar(Math.max(0.0001, 0.92 * (1 - gone))); });
        ok.position.set(home[0], home[1] + 0.5, home[2] + 0.75);
        ok.scale.setScalar(pop((q - 0.94) / 0.04));
        ok.rotation.y = Math.sin(time * 1.2) * 0.3;
    };
}
