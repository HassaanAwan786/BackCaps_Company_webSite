// Material Scanner: a crooked page on a desk is found, flattened and filed.
import { DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, drum } from './kit.js';
import { mix, part, pause, pop, track } from './stage.js';
import { ground } from './town.js';

const PI = Math.PI;
const BLUE = 0x3d6bea;
const INK = 0x1b2540;
export const colour = 0xcad8f7;
export const light = { sky: 0xffffff, floor: 0xb9caf2, fill: 1.1, sun: 0xffeeda, power: 2.5, room: 0.45, from: [-8, 14, 7], reach: 12 };
const [PW, PH] = [2.5, 3.4];

function desk() {
    const p = new Parts();
    const rnd = random(4);
    p.add('matt', (x, y, z) => (Math.abs(Math.sin(z * 5 + Math.sin(x * 0.8) * 0.7)) > 0.95 ? 0xb98a5c : 0xd0a271), block(17, 0.3, 9.5, 0.1), at(0, -0.15, 0));
    // Mug, pencils, a plant, a stack of papers waiting their turn
    p.add('gloss', 0xff8a5c, drum(0.42, 0.38, 0.86, 40), at(-4.7, 0.43, -2.1)).add('matt', 0x4a2a1a, drum(0.36, 0.36, 0.02, 40), at(-4.7, 0.862, -2.1));
    for (let i = 0; i < 9; i++) p.add('matt', i % 2 ? 0xffffff : 0xf1f4fb, block(2.1, 0.035, 2.8, 0.01, 1), at(4.7, 0.02 + i * 0.038, 1.9, 0, -0.2 + rnd() * 0.22));
    for (const [x, z, r, tone] of [[-3.3, 2.7, 0.5, 0xffc145], [-3.5, 3.05, 0.35, BLUE]]) p.add('gloss', tone, drum(0.07, 0.07, 2.1, 6).rotateZ(PI / 2), at(x, 0.07, z, 0, r)).add('matt', 0xf3d9b8, drum(0.0, 0.07, 0.2, 6).rotateZ(-PI / 2), at(x + Math.cos(r) * 1.15, 0.07, z - Math.sin(r) * 1.15, 0, r));
    p.add('matt', 0xffffff, drum(0.62, 0.46, 0.9, 32), at(-6, 0.45, 0.6));
    for (let i = 0; i < 15; i++) p.add('leafy', i % 2 ? 0x3f9a6b : 0x5fbd8a, new SphereGeometry(0.72, 16, 8).scale(1.15, 0.1, 0.34), at(-6 + Math.cos(i * 2.4) * 0.4, 1.05 + (i % 5) * 0.32, 0.6 + Math.sin(i * 2.4) * 0.4, 0, -i * 2.4, 0.7));
    return p;
}

/** The page itself bends: `rough` 1 is fresh out of a pocket, 0 is flat and clean. */
function page() {
    const g = new PlaneGeometry(PW, PH, 34, 46).rotateX(-PI / 2);
    const rest = g.attributes.position.array.slice();
    const mesh = new Mesh(g, new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: DoubleSide }));
    mesh.castShadow = mesh.receiveShadow = true;
    const height = (x, z, r) => r * (0.1 + 0.1 * Math.abs(Math.sin(x * 2.1 + z * 0.7)) + 0.07 * Math.sin(z * 2.6 - x) + 0.2 * Math.max(0, x / PW + z / PH - 0.45) ** 1.4);
    let last = -1;
    mesh.userData.set = (r) => {
        if (Math.abs(r - last) < 0.002) return;
        last = r;
        const v = g.attributes.position;
        for (let i = 0; i < v.count; i++) v.setY(i, height(rest[i * 3], rest[i * 3 + 2], r) + 0.02);
        v.needsUpdate = true;
        g.computeVertexNormals();
    };
    mesh.userData.height = height;
    return mesh;
}

export async function build({ scene, camera, view, wide }) {
    const under = ground(0xcad8f7);
    under.position.y = -3;
    scene.add(under, desk().build());
    await pause();
    const sheet = new Group();
    const paper = page();
    sheet.add(paper);
    // What is written on it, following the bends
    const lines = [[-0.55, -1.25, 1.0, 0.2, INK], [-0.1, -0.78, 1.9, 0.09, 0x8b97b5], [-0.1, -0.52, 1.9, 0.09, 0x8b97b5], [-0.4, -0.26, 1.3, 0.09, 0x8b97b5], [-0.48, 0.42, 1.0, 0.85, BLUE], [0.62, 0.15, 0.85, 0.09, 0x8b97b5], [0.62, 0.4, 0.85, 0.09, 0x8b97b5], [0.52, 0.65, 0.62, 0.09, 0x8b97b5], [0, 1.2, 2, 0.09, 0x8b97b5]].map(([x, z, w, d, tone]) => {
        const g = new PlaneGeometry(w, d, 14, 4).rotateX(-PI / 2).translate(x, 0, z);
        const m = new Mesh(g, new MeshStandardMaterial({ color: tone, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
        m.receiveShadow = true;
        m.userData.rest = g.attributes.position.array.slice();
        sheet.add(m);
        return m;
    });
    let flat = -1;
    const bend = (r) => {
        paper.userData.set(r);
        if (Math.abs(r - flat) < 0.002) return;
        flat = r;
        for (const m of lines) {
            const v = m.geometry.attributes.position;
            const a = m.userData.rest;
            for (let i = 0; i < v.count; i++) v.setY(i, paper.userData.height(a[i * 3], a[i * 3 + 2], r) + 0.034);
            v.needsUpdate = true;
            m.geometry.computeVertexNormals();
        }
    };
    scene.add(sheet);
    await pause();

    const phone = new Group();
    const shell = new Parts();
    // An empty frame, so the page is seen through it
    for (const s of [-1, 1]) shell.add('gloss', INK, block(0.16, 0.22, 5.1, 0.06), at(s * 1.62, 0, 0)).add('gloss', INK, block(3.4, 0.22, 0.34, 0.08), at(0, 0, s * 2.5));
    shell.add('gloss', 0xffffff, drum(0.13, 0.13, 0.03, 28), at(0, 0.12, 2.5));
    phone.add(shell.build());
    const pane = new Mesh(new PlaneGeometry(3.1, 4.7).rotateX(-PI / 2), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }));
    phone.add(pane);
    scene.add(phone);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => { const g = new Parts().add('lit', BLUE, block(0.5, 0.06, 0.1, 0.02), at(-x * 0.2, 0, 0)).add('lit', BLUE, block(0.1, 0.06, 0.5, 0.02), at(0, 0, -z * 0.2)).build(); g.userData = { x, z }; scene.add(g); return g; });
    const beam = new Mesh(new PlaneGeometry(PW + 0.5, 0.5).rotateX(-PI / 2), new MeshBasicMaterial({ color: 0x6f97ff, transparent: true, opacity: 0.55, depthWrite: false }));
    const edge = new Parts().add('lit', 0xffffff, block(PW + 0.5, 0.05, 0.05, 0.01, 1)).build();
    scene.add(beam, edge);
    await pause();

    // Folders in a row
    const folders = [[0xffc145, 0], [BLUE, 1], [0xff8a5c, 2]].map(([tone, i]) => {
        const back = new Parts().add('matt', tone, block(2.9, 2.2, 0.1, 0.05), at(0, 1.1, -0.22)).add('matt', tone, block(1.05, 0.35, 0.1, 0.05), at(-0.85, 2.3, -0.22));
        const front = new Parts().add('gloss', tone, block(2.9, 1.8, 0.1, 0.05), at(0, 0.9, 0)).add('matt', 0xffffff, block(1.1, 0.32, 0.03, 0.02), at(0, 0.95, 0.06)).build();
        const g = new Group();
        g.add(back.build(), front);
        for (let n = 0; n < 2; n++) g.add(new Parts().add('matt', 0xffffff, block(2.5, 2.1, 0.03, 0.01, 1), at((n - 0.5) * 0.12, 1.2 + n * 0.08, -0.14 + n * 0.05)).build());
        g.position.set(-0.6 + i * 3.2, 0, -2.9);
        g.userData.front = front;
        scene.add(g);
        return g;
    });

    const k = wide ? 1 : 1.65;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([0, 0.8, 0], [-3.4, 6.4, 9.6]), [0, 0.8, 0], 32],
        [0.3, from([0, 0.5, 0.1], [0.4, 8.4, 6.8]), [0, 0.5, 0.1], 32],
        [0.6, from([0.1, 0.5, 0], [1.6, 7.8, 7]), [0.1, 0.5, 0], 32],
        [0.8, from([1.4, 1.5, -1.4], [-1.2, 4.6, 11.4]), [1.4, 1.5, -1.4], 32],
        [1, from([1.6, 1.5, -1.6], [1.6, 3.8, 11.2]), [1.6, 1.5, -1.6], 32],
    ];
    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        view.centre = wide ? [0.67, 0.52] : [0.5, 0.42];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 8;
        view.far = away + 46;
        const come = part(q, 0.02, 0.16);
        const leave = part(q, 0.6, 0.68);
        phone.position.set(mix(4.6, 0, come) + leave * 6, mix(3.2, 1.7, come) + Math.sin(time * 1.4) * 0.03 + leave * 2, 0.1);
        phone.rotation.set(0, (1 - come) * -0.5, (1 - come) * -0.3 - leave * 0.4);
        // The corners look for the page, then lock on to it.
        const lock = part(q, 0.17, 0.28);
        const turn = mix(0.32, 0, part(q, 0.34, 0.44));
        corners.forEach((c) => {
            const { x, z } = c.userData;
            const [px, pz] = [x * PW / 2, z * PH / 2];
            const [rx, rz] = [px * Math.cos(turn) + pz * Math.sin(turn), pz * Math.cos(turn) - px * Math.sin(turn)];
            c.position.set(mix(x * 1.75, rx, lock), mix(1.2, 0.42, lock), mix(z * 2.3, rz, lock));
            c.rotation.y = turn * lock;
            c.scale.setScalar(Math.max(0.0001, pop((q - 0.13) / 0.04) * (1 - part(q, 0.58, 0.62))));
        });
        const sweep = part(q, 0.36, 0.58);
        const on = q > 0.355 && q < 0.585;
        beam.visible = edge.visible = on;
        beam.position.set(0, 0.36, mix(-PH / 2, PH / 2, sweep) - 0.25);
        edge.position.set(0, 0.38, mix(-PH / 2, PH / 2, sweep));
        bend(1 - part(q, 0.36, 0.56));
        const grey = mix(0.8, 1, part(q, 0.4, 0.58));
        paper.material.color.setRGB(grey, grey, mix(0.68, 1, part(q, 0.4, 0.58)));
        // Up, over, and into the folder in the middle.
        const lift = part(q, 0.66, 0.78);
        const file = part(q, 0.78, 0.9);
        sheet.rotation.set(lift * PI / 2, turn, 0);
        sheet.position.set(mix(0, folders[1].position.x, lift), mix(lift * 4.4, 1.35, file), mix(0, -3.0, lift));
        sheet.scale.setScalar(mix(1, 0.72, lift));
        folders.forEach((g, i) => {
            const open = i === 1 ? part(q, 0.68, 0.76) - part(q, 0.88, 0.95) : 0;
            g.userData.front.rotation.x = 0.08 + open * 0.42;
            g.position.y = Math.sin(part(q, 0.9, 0.98) * PI) * (i === 1 ? 0.25 : 0);
        });
    };
}
