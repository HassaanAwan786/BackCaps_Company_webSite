// Hezzni: a Moroccan town as a living map. A route is drawn, a car meets its passenger, and
// the whole city comes into view.
import { BoxGeometry, BufferAttribute, BufferGeometry, CurvePath, DoubleSide, Group, InstancedMesh, LatheGeometry, LineCurve3, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, QuadraticBezierCurve3, Shape, ShapeGeometry, SphereGeometry, Vector2, Vector3 } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, breath, car, drum, looks, palm, person } from './kit.js';
import { mix, part, pause, track } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const GREEN = 0x189a4a;
export const colour = 0xdfe7e1;
export const light = { sky: 0xffffff, floor: 0xd8e2da, fill: 1.0, sun: 0xffeccd, power: 2.3, room: 0.36, from: [-26, 40, 27], reach: 44, deep: 130 };
const [BX, BZ] = [14, 12]; // from street to street

function arch(w, h) {
    const s = new Shape();
    s.moveTo(-w / 2, 0).lineTo(-w / 2, h - w / 2).absarc(0, h - w / 2, w / 2, PI, 0, true).lineTo(w / 2, 0);
    return new ShapeGeometry(s, 8);
}

async function town() {
    const p = new Parts();
    const rnd = random(17);
    const palms = [];
    const walls = [0xf4f1ea, 0xefdfc8, 0xe6c9a6, 0xdcaa82, 0xcf8f68];
    const door = arch(0.9, 2);
    const window = arch(0.62, 1.15);
    const small = new PlaneGeometry(0.6, 0.85);
    for (let i = -5; i < 6; i++) for (let j = -5; j < 4; j++) {
        const [cx, cz] = [(i + 0.5) * BX, (j + 0.5) * BZ];
        const square = i === -1 && j === 1;
        const garden = (i === 1 && j === -1) || (i === -4 && j === -2) || (i === 3 && j === 1);
        p.add('matt', square ? 0xf3e6d3 : garden ? 0x93c08e : 0xb9cdc0, block(BX - 4.2, 0.2, BZ - 4.2, 0.09), at(cx, 0.1, cz));
        await breath();
        if (square) continue;
        if (garden) {
            p.add('matt', 0xf3e6d3, block(BX - 4.4, 0.03, 1, 0.01, 1), at(cx, 0.21, cz)).add('matt', 0xf3e6d3, block(1, 0.03, BZ - 4.4, 0.01, 1), at(cx, 0.21, cz));
            for (let k = 0; k < 7; k++) palms.push([cx + (rnd() - 0.5) * 8, cz + (rnd() < 0.5 ? -1 : 1) * (1.4 + rnd() * 2)]);
            continue;
        }
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
            const [w, d] = [4.3 - rnd() * 0.5, 3.5 - rnd() * 0.3];
            const low = j > 0 && j < 3 && i > -5 && i < 2; // nothing tall in front of the camera
            const h = 3.4 + rnd() * (low ? 0.9 : 3.6) + (rnd() < 0.18 && !low ? 2.6 : 0);
            const [x, z] = [cx + (a - 0.5) * 4.75, cz + (b - 0.5) * 3.8];
            const wall = walls[Math.floor(rnd() * walls.length)];
            p.add('matt', wall, block(w, h, d, 0.06, 1), at(x, h / 2 + 0.2, z));
            // A low wall round the roof, a tank or a stair house on it
            p.add('matt', 0xffffff, new BoxGeometry(w + 0.12, 0.34, 0.16), at(x, h + 0.3, z + d / 2)).add('matt', 0xffffff, new BoxGeometry(w + 0.12, 0.34, 0.16), at(x, h + 0.3, z - d / 2));
            for (const s of [-1, 1]) p.add('matt', 0xffffff, new BoxGeometry(0.16, 0.34, d + 0.12), at(x + s * w / 2, h + 0.3, z));
            if (rnd() < 0.4) p.add('matt', wall, new BoxGeometry(1.3, 1, 1.2), at(x - w * 0.18, h + 0.7, z));
            else if (rnd() < 0.25) p.add('gloss', 0x2f9c63, new SphereGeometry(0.95, 20, 10, 0, PI * 2, 0, PI / 2), at(x, h + 0.2, z));
            const shut = [GREEN, 0x2b6f8f, 0x7a4a2c][Math.floor(rnd() * 3)];
            if (b) {
                p.add('matt', 0xffffff, arch(1.2, 2.25), at(x - w * 0.22, 0.2, z + d / 2 + 0.03)).add('gloss', shut, door, at(x - w * 0.22, 0.2, z + d / 2 + 0.06));
                for (let y = 0; y * 1.75 + 3.6 < h; y++) for (const q of [-0.25, 0.25]) p.add('matt', 0xffffff, window, at(x + q * w, 2.7 + y * 1.75, z + d / 2 + 0.03)).add(rnd() < 0.3 ? 'lit' : 'gloss', rnd() < 0.3 ? 0xffe2a0 : 0x4a6a72, small, at(x + q * w, 3.13 + y * 1.75, z + d / 2 + 0.06));
                if (rnd() < 0.5) p.add('matt', shut, new BoxGeometry(1.7, 0.07, 0.95), at(x + w * 0.2, 2.25, z + d / 2 + 0.42, 0.3));
            }
            for (let y = 0; y * 1.75 + 3 < h; y++) for (const s of a ? [1] : [-1]) p.add('gloss', 0x4a6a72, small, at(x + s * (w / 2 + 0.02), 2.6 + y * 1.75, z, 0, s * PI / 2));
        }
    }
    // The square: a tiled fountain, market umbrellas, benches
    const [sx, sz] = [-6.2, 22.4];
    p.add('matt', 0xffffff, drum(1.7, 1.8, 0.5, 8), at(sx, 0.4, sz)).add('gloss', 0x5fb6c4, drum(1.5, 1.5, 0.06, 32), at(sx, 0.66, sz));
    p.add('gloss', GREEN, drum(0.22, 0.32, 1.1, 12), at(sx, 0.9, sz)).add('matt', 0xffffff, new LatheGeometry([[0, 0], [0.3, 0.06], [0.75, 0.3], [0.7, 0.32], [0, 0.16]].map((v) => new Vector2(...v)), 28), at(sx, 1.4, sz));
    [[-11.6, 17.2, 0xe0704f], [-12, 21.8, GREEN]].forEach(([x, z, c]) => {
        p.add('matt', 0x7a4a2c, drum(0.05, 0.05, 2.4, 8), at(x, 1.3, z)).add('matt', c, drum(0.04, 1.5, 0.6, 8), at(x, 2.6, z)).add('matt', 0xffffff, drum(0.7, 0.7, 0.08, 24), at(x, 0.95, z));
        for (let i = 0; i < 9; i++) p.add('gloss', i % 2 ? 0xf39a2c : 0xd9482f, new SphereGeometry(0.13, 12, 8), at(x + Math.cos(i * 0.7) * 0.42, 1.1, z + Math.sin(i * 0.7) * 0.42));
    });
    palms.push([-12.6, 14.6], [-1.6, 14.7]);
    // A tall square tower with a green tiled band
    const [tx, tz] = [7, -20];
    p.add('matt', 0xe9c4a2, block(3, 15, 3, 0.08), at(tx, 7.6, tz)).add('gloss', GREEN, block(3.08, 1.1, 3.08, 0.04), at(tx, 13.4, tz)).add('matt', 0xffffff, block(3.5, 0.4, 3.5, 0.06), at(tx, 15.2, tz));
    p.add('matt', 0xe9c4a2, block(1.5, 2.6, 1.5, 0.05), at(tx, 16.6, tz)).add('gloss', 0x2f9c63, drum(0.05, 1.05, 1.3, 4).rotateY(PI / 4), at(tx, 18.5, tz));
    for (const y of [4, 7, 10]) p.add('gloss', 0x4a6a72, arch(0.8, 1.7), at(tx, y, tz + 1.53));
    // Hills far away
    for (let i = 0; i < 9; i++) p.add('matt', i % 2 ? 0xc7d6cc : 0xbccfc4, new SphereGeometry(1, 28, 14).scale(24 + rnd() * 10, 9 + rnd() * 9, 9), at(-110 + i * 27, -1, -84 - rnd() * 10));
    return { p, palms };
}

function route() {
    const path = new CurvePath();
    const points = [[-52, 12], [0, 12], [0, -12], [28, -12], [28, -34]].map(([x, z]) => new Vector3(x + (z === 12 ? 0 : 0), 0, z));
    const r = 2.6;
    let from = points[0];
    for (let i = 1; i < points.length; i++) {
        const to = points[i];
        const next = points[i + 1];
        const end = next ? to.clone().add(from.clone().sub(to).setLength(r)) : to;
        path.add(new LineCurve3(from.clone(), end.clone()));
        if (!next) break;
        const start = to.clone().add(next.clone().sub(to).setLength(r));
        path.add(new QuadraticBezierCurve3(end, to.clone(), start));
        from = start;
    }
    return path;
}

function ribbon(path, width, n = 420) {
    const position = new Float32Array((n + 1) * 6);
    const index = [];
    for (let i = 0; i <= n; i++) {
        const c = path.getPointAt(i / n);
        const t = path.getTangentAt(Math.min(0.9999, i / n));
        for (const s of [0, 1]) position.set([c.x - t.z * width * (s - 0.5), 0.07, c.z + t.x * width * (s - 0.5)], i * 6 + s * 3);
        if (i < n) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setIndex(index);
    return g;
}

function pin(tone) {
    const p = new Parts();
    p.add('gloss', tone, new LatheGeometry([[0, 0], [0.12, 0.22], [0.42, 0.85], [0.68, 1.35], [0.72, 1.7], [0.6, 2.05], [0.34, 2.28], [0, 2.36]].map((v) => new Vector2(...v)), 32));
    p.add('gloss', 0xffffff, new SphereGeometry(0.34, 20, 14).scale(1, 1, 0.5), at(0, 1.66, 0.58)).add('gloss', 0xffffff, new SphereGeometry(0.34, 20, 14).scale(1, 1, 0.5), at(0, 1.66, -0.58));
    return p.build();
}

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(0xe9efea, 420));
    const { p, palms } = await town();
    await pause();
    scene.add(p.build());
    await pause();
    scene.add(palm().repeat(palms.map(([x, z], i) => at(x, 0.15, z, 0, i * 1.3, 0, 0.85 + (i % 4) * 0.1))));
    const lines = new Parts();
    for (let i = -5; i < 7; i++) for (let k = 0; k < 26; k++) if (k % 3) lines.add('matt', 0xc3d1c7, new BoxGeometry(0.1, 0.012, 1.3), at(i * BX, 0.02, -60 + k * 4.2));
    scene.add(lines.build());
    await pause();

    const path = route();
    const length = path.getLength();
    const N = 420;
    const drawn = new Mesh(ribbon(path, 0.95, N), new MeshBasicMaterial({ color: GREEN, side: DoubleSide }));
    const under = new Mesh(ribbon(path, 1.5, N), new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide }));
    under.position.y = -0.008;
    const beads = new Parts().add('lit', 0x7cc79a, drum(0.3, 0.3, 0.04, 14)).repeat(Array.from({ length: 62 }, (_, i) => { const c = path.getPointAt((i + 0.5) / 62); return at(c.x, 0.035, c.z); }));
    drawn.frustumCulled = under.frustumCulled = false;
    scene.add(under, beads, drawn);
    await pause();

    const ride = new Group();
    const taxi = car({ body: 0xffffff, stripe: GREEN });
    ride.add(taxi, footing(5, 2.6, 0.45));
    scene.add(ride);
    const meet = 43.6 / length;
    const here = path.getPointAt(meet);
    const start = pin(GREEN);
    start.position.set(here.x + 0.6, 0.2, here.z + 2.6);
    const end = pin(0x0a1430);
    const last = path.getPointAt(1);
    const rider = person({ bag: 0x2b6f8f });
    rider.position.set(here.x + 0.9, 0.2, here.z + 2.9);
    rider.rotation.y = -0.35;
    scene.add(start, end, rider);
    await pause();

    // Everyone else on the road: one car, drawn many times, each on its own street.
    const others = car({ merged: true });
    const crowd = others.geometries().map(([look, g]) => {
        const m = new InstancedMesh(g, looks[look], 14);
        m.castShadow = true;
        m.frustumCulled = false;
        scene.add(m);
        return m;
    });
    const rnd = random(5);
    const lanes = Array.from({ length: 14 }, (_, i) => ({ along: i % 2, line: (i % 2 ? [-3, -2, -1, 1, 3, 4] : [-4, -3, -2, 0, 2, 3])[i % 6 === 0 ? 0 : Math.floor(rnd() * 6)], way: rnd() < 0.5 ? -1 : 1, speed: 3 + rnd() * 3, from: rnd() * 120 }));
    const spot = new Object3D();

    const k = wide ? 1 : 1.75;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([-13, 0, 6], [-5, 35, 25]), [-13, 0, 6], 30],
        [0.2, from([-11, 0.5, 11], [-3, 16, 16]), [-11, 0.5, 11], 31],
        [0.35, from([-7.4, 1.3, 12.6], [-2.6, 1.9, 8.6]), [-7.4, 1.3, 12.6], 33],
        [0.58, from([-6.6, 1.3, 12.6], [2.6, 2.3, 9.0]), [-6.6, 1.3, 12.6], 33],
        [0.8, from([8, 0, -9], [-6, 44, 40]), [8, 0, -9], 32],
        [1, from([14, 0, -12], [4, 47, 38]), [14, 0, -12], 32],
    ];

    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        const up = part(q, 0.62, 0.78);
        view.centre = wide ? [mix(0.58, 0.62, up), mix(0.56, 0.36, up)] : [0.42, mix(0.42, 0.3, up)];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 22;
        view.far = away + 92;

        // Drives to the passenger, waits, then takes them to the far side of town.
        const s = mix(mix(0.25, meet, part(q, 0.03, 0.36)), 0.985, part(q, 0.57, 0.97));
        const c = path.getPointAt(s);
        const t = path.getTangentAt(s);
        ride.position.set(c.x, 0.08, c.z);
        ride.rotation.y = Math.atan2(-t.z, t.x);
        taxi.position.y = Math.sin(time * 13) * 0.004;
        taxi.userData.wheels.forEach((w) => { w.rotation.z = -(s * length) / taxi.userData.radius; });
        drawn.geometry.setDrawRange(0, Math.floor(s * N) * 6);
        under.geometry.setDrawRange(0, Math.floor(s * N) * 6);

        const met = part(q, 0.52, 0.565);
        rider.visible = met < 0.98;
        rider.position.z = here.z + mix(2.9, 1.1, met);
        rider.scale.setScalar(1 - part(met, 0.6, 1) * 0.6);
        rider.userData.arms[1].rotation.z = 2.7 + Math.sin(time * 5) * 0.28;
        const big = mix(1, 2.1, up);
        start.position.y = 2.35 + Math.sin(time * 2) * 0.08;
        start.position.x = here.x + 0.9;
        start.position.z = here.z + 2.9;
        start.scale.setScalar(mix(0.42, 2.1, Math.max(up, 1 - part(q, 0.12, 0.33))));
        end.position.set(last.x, 0.4 + Math.sin(time * 2 + 1) * 0.15, last.z);
        end.scale.setScalar(big * 1.2);

        lanes.forEach((l, i) => {
            const d = (((l.from + time * l.speed) % 130) - 65) * l.way;
            if (l.along) spot.position.set(d, 0.02, l.line * BZ - l.way * -0.95);
            else spot.position.set(l.line * BX + l.way * -0.95, 0.02, d - 8);
            spot.rotation.y = l.along ? (l.way > 0 ? 0 : PI) : (l.way > 0 ? -PI / 2 : PI / 2);
            // Nobody parks in the middle of the meeting.
            const clear = Math.abs(spot.position.x - here.x) < 9 && Math.abs(spot.position.z - here.z) < 3.5;
            spot.scale.setScalar(clear ? 0.0001 : 1);
            spot.updateMatrix();
            crowd.forEach((m) => m.setMatrixAt(i, spot.matrix));
        });
        crowd.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    };
}
