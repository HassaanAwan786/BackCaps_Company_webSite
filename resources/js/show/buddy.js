// Spoken Buddy: a learner says something, a friendly listener hears it, the sounds come back
// marked, and someone else joins in. A drawing of the idea; it doesn't show the app.
import { CatmullRomCurve3, Group, InstancedMesh, Object3D, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, bubble, capsule, drum, looks, person, pipe, tick } from './kit.js';
import { mix, part, pause, pop, track } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const VIOLET = 0x7c5cf0;
const DEEP = 0x2b1c6b;
const AMBER = 0xffb23e;
const MINT = 0x35c98a;
export const colour = 0x5a3fc0;
export const light = { sky: 0xf4efff, floor: 0x6d50d6, fill: 1.2, sun: 0xffe9d2, power: 2.5, room: 0.45, from: [-10, 17, 13], reach: 20 };

/** The listener: a round head with two lit eyes, big ears and no legs. */
function listener() {
    const g = new Group();
    const body = new Parts();
    body.add('gloss', 0xffffff, new SphereGeometry(0.72, 40, 28).scale(1, 0.86, 0.9), at(0, 0.72, 0));
    body.add('gloss', AMBER, new TorusGeometry(0.6, 0.07, 12, 48).rotateX(PI / 2), at(0, 1.13, 0));
    body.add('gloss', VIOLET, drum(0.2, 0.2, 0.06, 32).rotateX(PI / 2), at(0, 0.72, 0.64));
    g.add(body.build());
    const head = new Parts();
    head.add('gloss', 0xffffff, block(1.7, 1.24, 1.2, 0.4, 6));
    head.add('gloss', DEEP, block(1.36, 0.8, 0.14, 0.05, 4), at(0, 0, 0.56));
    for (const s of [-1, 1]) {
        head.add('gloss', AMBER, drum(0.3, 0.3, 0.2, 36).rotateZ(PI / 2), at(s * 0.92, 0, 0));
        head.add('gloss', 0xffffff, drum(0.17, 0.17, 0.24, 28).rotateZ(PI / 2), at(s * 0.94, 0, 0));
    }
    head.add('lit', 0xa9f5d3, pipe([[-0.17, -0.14, 0], [0, -0.22, 0], [0.17, -0.14, 0]], 0.03, 14, 8), at(0, -0.02, 0.65));
    head.add('gloss', AMBER, pipe([[-0.92, 0.2, 0], [-0.7, 0.72, 0], [0, 0.86, 0], [0.7, 0.72, 0], [0.92, 0.2, 0]], 0.06, 36, 10));
    const top = head.build();
    const eyes = [-1, 1].map((s) => { const e = new Parts().add('lit', 0xa9f5d3, new SphereGeometry(0.11, 20, 14).scale(1, 1.25, 0.4)).build(); e.position.set(s * 0.32, 0.12, 0.64); top.add(e); return e; });
    top.position.y = 1.9;
    g.add(top);
    g.userData = { top, eyes };
    return g;
}

function room() {
    const p = new Parts();
    const rnd = random(8);
    // Three round floors, one for each part of a session
    for (const [x, z, r, tone] of [[0, 0, 5.2, 0x7559dc], [12.5, -1, 4.3, 0x6d50d6], [24.5, 0, 5.4, 0x7559dc]]) {
        p.add('matt', tone, drum(r, r, 0.3, 96), at(x, 0.15, z)).add('matt', 0x8b70ec, drum(r - 0.35, r - 0.35, 0.02, 96), at(x, 0.31, z));
    }
    // A microphone on a stand, lamp, books, plants
    p.add('gloss', DEEP, drum(0.42, 0.46, 0.08, 36), at(-1.35, 0.36, 0.55)).add('gloss', 0xd9d2f7, drum(0.03, 0.03, 1.5, 12), at(-1.35, 1.1, 0.55));
    p.add('gloss', DEEP, capsule(0.15, 0.2), at(-1.35, 1.95, 0.55, 0, 0, 0.35)).add('gloss', AMBER, new TorusGeometry(0.16, 0.025, 10, 30).rotateX(PI / 2), at(-1.35, 1.9, 0.55, 0, 0, 0.35));
    [[0xffffff, 1.2], [AMBER, 1.05], [0xff7d6b, 1.12], [MINT, 0.95]].forEach(([tone, w], i) => p.add('matt', tone, block(w, 0.17, 0.8, 0.03), at(-3.4, 0.41 + i * 0.18, -1.5, 0, 0.3 - i * 0.17)));
    for (const [x, z, s] of [[3.6, -2.4, 1.3], [-2.6, -3.4, 1.1], [9.6, -3.2, 1.2], [28.4, -2.4, 1.4], [21, -2.9, 1.1]]) {
        p.add('matt', 0xffffff, drum(0.34 * s, 0.25 * s, 0.56 * s, 28), at(x, 0.31 + 0.28 * s, z));
        for (let i = 0; i < 13; i++) p.add('leafy', i % 2 ? 0x2fae86 : 0x53c79c, new SphereGeometry(0.42 * s, 16, 8).scale(1.15, 0.12, 0.36), at(x + Math.cos(i * 2.4) * 0.26 * s, 0.31 + (0.75 + (i % 5) * 0.2) * s, z + Math.sin(i * 2.4) * 0.26 * s, 0, -i * 2.4, 0.75));
    }
    // Soft hills of sound behind everything
    for (let i = 0; i < 58; i++) { const h = 1.2 + Math.abs(Math.sin(i * 0.42) * 3.1 + Math.sin(i * 0.17) * 1.8) + rnd() * 0.7; p.add('matt', i % 3 ? 0x6448cc : 0x6d50d6, capsule(0.3, h), at(-13 + i * 0.92, h / 2 + 0.1, -8.5)); }
    // Steps up to a flag, for the days someone came back
    for (let i = 0; i < 5; i++) p.add('matt', [0xffffff, 0xe6dffe, 0xffffff, 0xe6dffe, AMBER][i], block(0.92, 0.34 * (i + 1), 1.3, 0.05), at(21.7 + i * 0.92, 0.31 + 0.17 * (i + 1), -2.6));
    p.add('gloss', 0xffffff, drum(0.035, 0.035, 1.9, 12), at(25.4, 2.95, -2.6));
    return p;
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(0x5a3fc0));
    scene.add(room().build());
    await pause();
    for (const [x, z, r] of [[0, 0, 11.6], [12.5, -1, 9.8], [24.5, 0, 12]]) { const f = footing(r, r, 0.4); f.position.set(x, 0.02, z); scene.add(f); }

    const learner = person({ shirt: AMBER, legs: DEEP, skin: 0xb97a54 });
    learner.position.set(-2.5, 0.32, 0.4);
    learner.scale.setScalar(1.22);
    learner.rotation.y = PI / 2 - 0.35;
    const buddy = listener();
    buddy.position.set(2.5, 0.32, 0);
    buddy.rotation.y = -0.45;
    scene.add(learner, buddy);
    await pause();

    // The voice: beads that ride a curve from the microphone to the listener
    const N = 34;
    const voice = new InstancedMesh(capsule(0.055, 0.3), looks.gloss.clone(), N);
    voice.material.vertexColors = false;
    voice.material.color.set(0xffffff);
    voice.frustumCulled = false;
    scene.add(voice);
    const way = new CatmullRomCurve3([[-1.15, 2.15, 0.55], [-0.2, 2.75, 0.7], [0.8, 2.75, 0.6], [1.55, 2.3, 0.3]].map((v) => new Vector3(...v)));
    const said = bubble(1.5, 0.8, 0xffffff, 1).add('gloss', VIOLET, block(0.9, 0.1, 0.05, 0.02), at(0, 0.14, 0.12)).add('gloss', 0xc9bdf8, block(0.62, 0.1, 0.05, 0.02), at(-0.14, -0.1, 0.12)).build();
    said.position.set(-2.7, 3.95, 0.4);
    const heard = bubble(1.3, 0.8, AMBER, -1).add('lit', 0xffffff, drum(0.08, 0.08, 0.05, 20).rotateX(PI / 2), at(-0.3, 0, 0.12)).add('lit', 0xffffff, drum(0.08, 0.08, 0.05, 20).rotateX(PI / 2), at(0, 0, 0.12)).add('lit', 0xffffff, drum(0.08, 0.08, 0.05, 20).rotateX(PI / 2), at(0.3, 0, 0.12)).build();
    heard.position.set(2.6, 4.05, 0);
    scene.add(said, heard);
    await pause();

    // The same sentence as eight sounds: how it was said, and how it should be
    const heights = [1.1, 1.9, 1.4, 2.5, 1.7, 2.2, 1.2, 1.8];
    const weak = [2, 5];
    const sounds = heights.map((h, i) => {
        const g = new Group();
        const tube = (tone, r, look = 'gloss') => new Parts().add(look, tone, capsule(r, 1).translate(0, 0.5, 0)).build();
        const rail = tube(0x8b70ec, 0.25, 'matt');
        rail.position.z = -0.24;
        rail.scale.y = h;
        const good = tube(MINT, 0.21);
        const poor = tube(0xff7d6b, 0.212);
        g.add(rail, good, poor);
        g.position.set(9.95 + i * 0.73, 0.72, -0.6);
        g.userData = { good, poor, h };
        scene.add(g);
        return g;
    });
    const mark = tick(MINT, 0.5).build();
    mark.position.set(15.4, 4.3, -0.3);
    scene.add(mark);
    await pause();

    // Two people, two bubbles
    const pair = [[22.5, 0.75, VIOLET, 0xd9a077, 1], [26.4, 0.75, 0xff7d6b, 0x8a5638, -1]].map(([x, z, shirt, skin, s]) => {
        const who = person({ shirt: s > 0 ? AMBER : shirt, legs: DEEP, skin: s > 0 ? 0xb97a54 : skin, hair: s > 0 ? 0x2a1d18 : 0x151015 });
        who.scale.setScalar(1.22);
        who.position.set(x, 0.32, z);
        who.rotation.y = s * (PI / 2 - 0.4);
        const words = bubble(1.7, 0.85, s > 0 ? 0xffffff : AMBER, s).add('gloss', s > 0 ? VIOLET : 0xffffff, block(1.1, 0.1, 0.05, 0.02), at(0, 0.14, 0.12)).add('gloss', s > 0 ? 0xc9bdf8 : 0xffe3b5, block(0.7, 0.1, 0.05, 0.02), at(-0.2, -0.1, 0.12)).build();
        scene.add(who, words);
        return { who, words, s, x };
    });
    const flag = new Parts().add('gloss', 0xff7d6b, block(0.9, 0.52, 0.05, 0.02), at(0.48, 0, 0)).build();
    flag.position.set(25.43, 3.6, -2.6);
    scene.add(flag);

    const k = wide ? 1 : 2.15;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([0, 2.1, 0], [-3.4, 1.9, 14.5]), [0, 2.1, 0], 32],
        [0.3, from([0.2, 2.2, 0], [2.2, 1.0, 12.6]), [0.2, 2.2, 0], 32],
        [0.42, from([12.5, 2.3, -0.6], [-3.2, 1.2, 12.4]), [12.5, 2.3, -0.6], 32],
        [0.63, from([12.6, 2.3, -0.6], [2.2, 1.6, 12]), [12.6, 2.3, -0.6], 32],
        [0.76, from([24.5, 2.4, 0], [-2.6, 1.7, 14.5]), [24.5, 2.4, 0], 32],
        [1, from([24.5, 2.4, -0.3], [2.6, 1.6, 13.6]), [24.5, 2.4, -0.3], 32],
    ];
    const spot = new Object3D();

    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        view.centre = wide ? [0.67, 0.52] : [0.5, 0.42];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 6;
        view.far = away + 40;

        const talking = part(q, 0.02, 0.06) * (1 - part(q, 0.32, 0.38));
        for (let i = 0; i < N; i++) {
            const t = (i + 0.5) / N;
            way.getPointAt(t, spot.position);
            const loud = 0.25 + Math.abs(Math.sin(t * 11 - time * 5) * Math.sin(t * 4.3 + time * 2.1)) * 2.1 * Math.sin(t * PI);
            spot.scale.set(1, Math.max(0.05, loud), 1).multiplyScalar(Math.max(0.0001, talking * (0.55 + Math.sin(t * PI) * 0.5)));
            spot.updateMatrix();
            voice.setMatrixAt(i, spot.matrix);
        }
        voice.instanceMatrix.needsUpdate = true;
        said.scale.setScalar(pop((q - 0.03) / 0.06));
        heard.scale.setScalar(pop((q - 0.17) / 0.06));
        said.position.y = 3.95 + Math.sin(time * 1.5) * 0.05;
        heard.position.y = 4.05 + Math.sin(time * 1.5 + 1.4) * 0.05;
        learner.userData.arms[1].rotation.x = -0.9 + Math.sin(time * 2.6) * 0.22;
        buddy.userData.top.rotation.set(Math.sin(time * 2.2) * 0.06, Math.sin(time * 0.8) * 0.12, Math.sin(time * 1.1) * 0.07);
        const blink = Math.sin(time * 1.3) > 0.985 ? 0.12 : 1;
        buddy.userData.eyes.forEach((e) => { e.scale.y = blink; });

        // Each sound fills up; two are off, and are said again.
        sounds.forEach((g, i) => {
            const { good, poor, h } = g.userData;
            const fill = part(q, 0.36 + i * 0.012, 0.42 + i * 0.012);
            const again = part(q, 0.53 + (i === 5 ? 0.035 : 0), 0.58 + (i === 5 ? 0.035 : 0));
            const off = weak.includes(i);
            const now = off ? mix(h * 0.5, h, again) : h;
            const bad = off && again < 0.6;
            for (const m of [good, poor]) m.scale.set(1, Math.max(0.0001, fill * now), 1);
            good.visible = !bad;
            poor.visible = bad;
            g.position.z = -0.6 + (off ? Math.sin(again * PI) * 0.6 : 0);
        });
        mark.scale.setScalar(pop((q - 0.62) / 0.04));
        mark.rotation.y = Math.sin(time * 1.2) * 0.3;

        const join = part(q, 0.68, 0.8);
        pair.forEach(({ who, words, s, x }, i) => {
            const walk = s < 0 ? (1 - join) * 5 : 0;
            who.position.x = x + walk;
            const step = walk > 0.02 && walk < 4.98 ? Math.sin(q * 300) * 0.5 : 0;
            who.userData.legs.forEach((l, n) => { l.rotation.x = n ? step : -step; });
            who.userData.arms[1].rotation.x = -0.7 + Math.sin(time * 2.4 + i * 2) * 0.3;
            words.scale.setScalar(pop((q - 0.78 - i * 0.05) / 0.05));
            words.position.set(x - s * 0.1, 3.85 + Math.sin(time * 1.4 + i * 2) * 0.05, 0.6);
        });
        flag.scale.x = pop((q - 0.86) / 0.06);
        flag.rotation.y = Math.sin(time * 2.4) * 0.16;
    };
}
