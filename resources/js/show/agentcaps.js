// AgentCAPS, told with objects: desks that light up, a folder that carries only what is needed,
// a person with a stamp, and two places where the thinking can happen. It is a drawing of the
// idea. The app itself is never shown.
import { CatmullRomCurve3, Group, Mesh, MeshPhysicalMaterial, SphereGeometry, Vector3 } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, drum, person, pipe } from './kit.js';
import { mix, part, pause, track } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const WOOD = 0xd09a62;
const INK = 0x1d2a55;
const COPPER = 0xe07b3c;
const DESKS = [[-7.4, 0.6, 0x2f6df0], [-2.6, 0.6, 0x7a5af0], [2.2, 0.6, 0x12a38a]];
const REVIEW = [7.6, 1.0];
export const colour = 0xcdd7fb;
export const light = { sky: 0xffffff, floor: 0xbccaf8, fill: 1.15, sun: 0xffefd8, power: 2.4, room: 0.45, from: [-11, 19, 13], reach: 19 };

function plant(p, x, z, s = 1) {
    p.add('matt', 0xffffff, drum(0.28 * s, 0.2 * s, 0.46 * s, 24), at(x, 0.53, z));
    for (let i = 0; i < 12; i++) p.add('leafy', i % 2 ? 0x3f9a50 : 0x57b36a, new SphereGeometry(0.36 * s, 14, 8).scale(1.1, 0.12, 0.34), at(x + Math.cos(i * 1.1) * 0.25 * s, 0.9 + (i % 4) * 0.2 * s, z + Math.sin(i * 1.1) * 0.25 * s, 0, -i * 1.1, 0.7));
}

function chair(p, x, z, tone, turn = 0) {
    const m = at(x, 0.3, z, 0, turn);
    const put = (look, c, g, ...a) => p.add(look, c, g, m.clone().multiply(at(...a)));
    put('matt', tone, block(0.62, 0.13, 0.6, 0.06, 3), 0, 0.56, 0);
    put('matt', tone, block(0.6, 0.72, 0.11, 0.05, 3), 0, 1.02, 0.3, 0.1);
    put('matt', INK, drum(0.04, 0.04, 0.4, 10), 0, 0.3, 0);
    for (let i = 0; i < 5; i++) put('matt', INK, block(0.34, 0.05, 0.06, 0.02), Math.cos(i * 1.257) * 0.17, 0.08, Math.sin(i * 1.257) * 0.17, 0, -i * 1.257);
}

function desk(p, x, z, tone) {
    p.add('matt', 0xffffff, block(4.0, 0.03, 4.0, 0.01, 1), at(x, 0.315, z + 0.4)).add('matt', tone, block(3.7, 0.032, 3.7, 0.01, 1), at(x, 0.318, z + 0.4));
    p.add('matt', WOOD, block(2.7, 0.1, 1.2, 0.04), at(x, 1.1, z));
    for (const sx of [-1, 1]) p.add('matt', 0xffffff, block(0.1, 0.78, 1.0, 0.03), at(x + sx * 1.2, 0.69, z));
    p.add('matt', tone, block(2.7, 0.62, 0.08, 0.04), at(x, 1.42, z - 0.62));
    // A screen from behind the glass: only light, nothing written on it
    p.add('gloss', INK, block(1.15, 0.7, 0.06, 0.04), at(x + 0.35, 1.72, z - 0.28, -0.08)).add('gloss', INK, drum(0.04, 0.04, 0.3, 10), at(x + 0.35, 1.28, z - 0.3)).add('gloss', INK, drum(0.2, 0.2, 0.03, 24), at(x + 0.35, 1.16, z - 0.3));
    p.add('matt', 0xffffff, block(0.72, 0.03, 0.24, 0.015), at(x + 0.35, 1.165, z + 0.2));
    p.add('gloss', tone, drum(0.09, 0.08, 0.17, 20), at(x + 1.1, 1.235, z + 0.15));
    chair(p, x + 0.2, z + 1.25, INK);
}

function room(p, x, z) {
    // The private room, with its own small machines
    p.add('matt', 0xaebdf2, block(6.4, 0.06, 3.6, 0.02), at(x, 0.33, z));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.add('gloss', INK, block(0.1, 2.9, 0.1, 0.02), at(x + sx * 3.2, 1.75, z + sz * 1.8));
    for (const y of [0.36, 3.2]) { for (const sz of [-1, 1]) p.add('gloss', INK, block(6.5, 0.1, 0.1, 0.02), at(x, y, z + sz * 1.8)); for (const sx of [-1, 1]) p.add('gloss', INK, block(0.1, 0.1, 3.7, 0.02), at(x + sx * 3.2, y, z)); }
    for (let i = 0; i < 4; i++) {
        const rx = x - 2.1 + i * 1.4;
        p.add('gloss', 0x26345f, block(1.05, 2.3, 0.95, 0.05), at(rx, 1.5, z - 0.6));
        for (let k = 0; k < 6; k++) { p.add('matt', 0x3b4b7d, block(0.88, 0.26, 0.04, 0.02), at(rx, 0.66 + k * 0.34, z - 0.11)); for (let q = 0; q < 3; q++) p.add('lit', (i + k + q) % 3 ? 0x7fe0b0 : 0xffd36b, block(0.06, 0.06, 0.02, 0.01, 1), at(rx - 0.32 + q * 0.13, 0.66 + k * 0.34, z - 0.08)); }
    }
}

function robot() {
    const p = new Parts();
    p.add('gloss', 0xffffff, block(1.0, 0.5, 0.76, 0.16, 4), at(0, 0.46, 0)).add('gloss', INK, block(1.02, 0.12, 0.78, 0.05), at(0, 0.27, 0));
    p.add('gloss', 0xffffff, drum(0.05, 0.05, 0.5, 12), at(-0.36, 0.9, 0)).add('gloss', 0xffffff, block(0.9, 0.06, 0.7, 0.03), at(0.02, 0.98, 0));
    p.add('lit', 0x5fd2ff, block(0.04, 0.09, 0.4, 0.02), at(0.5, 0.5, 0));
    for (const x of [-0.3, 0.3]) for (const z of [-0.32, 0.32]) p.add('matt', 0x14181f, drum(0.15, 0.15, 0.12, 20).rotateX(PI / 2), at(x, 0.15, z));
    return p.build();
}

function folder() {
    const p = new Parts();
    p.add('matt', COPPER, block(0.72, 0.035, 0.52, 0.015), at(0, 0, 0)).add('matt', COPPER, block(0.24, 0.036, 0.1, 0.015), at(-0.2, 0, -0.28)).add('matt', 0xf09a5e, block(0.72, 0.03, 0.5, 0.015), at(0, 0.08, 0.01, 0.03));
    return p.build();
}

const sheet = (tone = 0xffffff) => {
    const p = new Parts().add('matt', tone, block(0.44, 0.02, 0.58, 0.008));
    for (let i = 0; i < 4; i++) p.add('matt', 0xb9c4ea, block(i === 3 ? 0.18 : 0.3, 0.004, 0.04, 0, 1), at(i === 3 ? -0.06 : 0, 0.012, -0.18 + i * 0.11));
    return p.build();
};

export async function build({ scene, camera, view, wide }) {
    scene.add(ground(0xd3dcfb));
    const p = new Parts();
    p.add('matt', 0xffffff, block(23, 0.3, 13.6, 0.14, 3), at(0.3, 0.15, -1.2)).add('matt', 0xe6ebfd, block(22.4, 0.02, 13, 0.01, 1), at(0.3, 0.305, -1.2));
    DESKS.forEach(([x, z, tone]) => desk(p, x, z, tone));
    await pause();
    room(p, -5, -5);
    [[-10.4, -2.4], [-0.6, -3.8], [10.9, -2.6], [10.9, 4.2], [-10.4, 4.4]].forEach(([x, z], i) => plant(p, x, z, i % 2 ? 1.25 : 1));
    // The table where a person decides
    const [rx, rz] = REVIEW;
    p.add('matt', 0xffe2bd, drum(2.9, 2.9, 0.03, 56), at(rx, 0.325, rz)).add('matt', WOOD, drum(1.35, 1.35, 0.11, 48), at(rx, 1.12, rz)).add('matt', 0xffffff, drum(0.13, 0.55, 0.78, 24), at(rx, 0.7, rz));
    p.add('gloss', 0xc4ccd6, drum(0.03, 0.03, 0.02, 8), at(rx, 1.18, rz));
    chair(p, rx + 2.0, rz + 0.3, COPPER, PI / 2);
    // A small library, a window wall and a bench, so that it is a place
    const rnd = random(8);
    p.add('matt', WOOD, block(4.2, 2.6, 0.5, 0.04), at(5.8, 1.6, -7.2));
    for (let s = 0; s < 3; s++) { p.add('matt', 0x8a5d38, block(3.9, 0.7, 0.1, 0.02), at(5.8, 0.78 + s * 0.82, -6.97)); for (let i = 0; i < 19; i++) if (rnd() > 0.14) { const h = 0.38 + rnd() * 0.24; p.add('matt', [0x2f6df0, COPPER, 0xffffff, 0x12a38a, 0x7a5af0, 0xffd36b][Math.floor(rnd() * 6)], block(0.13, h, 0.3, 0.015, 1), at(4.02 + i * 0.198, 0.45 + s * 0.82 + h / 2, -6.86)); } }
    scene.add(p.build());
    const under = footing(27, 17, 0.32);
    under.position.set(0.3, 0.02, -1.2);
    scene.add(under);
    await pause();

    const glass = new Mesh(block(6.4, 2.8, 0.05, 0.01, 1), new MeshPhysicalMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.24, roughness: 0.05, clearcoat: 1 }));
    glass.position.set(-5, 1.76, -3.2);
    scene.add(glass);

    // One lamp above every desk; bright means at work
    const lamps = DESKS.map(([x, z, tone]) => {
        const g = new Group();
        g.add(new Parts().add('gloss', tone, drum(0.12, 0.5, 0.4, 32), at(0, 0.2, 0)).add('matt', INK, drum(0.015, 0.015, 3, 6), at(0, 1.9, 0)).build());
        const bulb = new Parts().add('lit', 0xfff0b8, new SphereGeometry(0.21, 20, 14)).build();
        const beam = new Mesh(drum(0.42, 1.7, 2.3, 40), new Parts().add('lit', 0xffffff, drum(0.1, 0.1, 0.1, 8)).build().children[0].material.clone());
        Object.assign(beam.material, { transparent: true, opacity: 0, depthWrite: false, vertexColors: false });
        beam.material.color.set(0xfff2c4);
        beam.position.y = -1.2;
        const glow = new Parts().add('lit', 0xffffff, block(1.02, 0.57, 0.02, 0.02)).build();
        glow.position.set(0.35, 1.73 - 3.5, 0.02 - 0.26);
        glow.rotation.x = -0.08;
        g.add(bulb, beam, glow);
        g.position.set(x, 3.5, z + 0.1);
        scene.add(g);
        return { bulb, beam, glow };
    });
    await pause();

    const papers = Array.from({ length: 5 }, (_, i) => { const g = sheet(i > 2 ? 0xffe2bd : 0xffffff); scene.add(g); return g; });
    const file = folder();
    const bot = robot();
    const shade = footing(1.6, 1.3, 0.45);
    scene.add(file, bot, shade);
    const boss = person({ shirt: 0xffffff, legs: INK, skin: 0xb97f58 });
    boss.position.set(rx + 0.3, 0.32, rz - 1.75);
    scene.add(boss);
    const stamp = new Parts().add('matt', WOOD, new SphereGeometry(0.13, 18, 12), at(0, 0.36, 0)).add('matt', WOOD, drum(0.055, 0.08, 0.26, 16), at(0, 0.2, 0)).add('gloss', 0x16863a, drum(0.18, 0.18, 0.09, 28), at(0, 0.045, 0)).build();
    const seal = new Parts().add('gloss', 0x16a34a, drum(0.19, 0.19, 0.02, 36)).add('gloss', 0xffffff, block(0.045, 0.014, 0.13, 0.005, 1), at(-0.055, 0.012, 0.03, 0, 0.75)).add('gloss', 0xffffff, block(0.045, 0.014, 0.24, 0.005, 1), at(0.04, 0.012, 0, 0, -0.65)).build();
    scene.add(stamp, seal);
    // A gate on the way out: shut until the stamp comes down
    const gate = new Group();
    const posts = new Parts().add('gloss', INK, drum(0.12, 0.14, 1.2, 20), at(0, 0.6, 0)).build();
    const arm = new Group();
    const bar = new Parts();
    for (let i = 0; i < 6; i++) bar.add('gloss', i % 2 ? 0xffffff : COPPER, block(0.36, 0.13, 0.1, 0.02), at(0.24 + i * 0.36, 0, 0));
    arm.add(bar.build());
    arm.position.y = 1.08;
    gate.add(posts, arm);
    gate.position.set(9.4, 0.3, 4.2);
    gate.rotation.y = 0.35;
    scene.add(gate);
    await pause();

    // Somewhere else to think: a cloud, joined by a string of lights
    const cloud = new Parts();
    [[0, 0, 1.35], [1.5, -0.15, 1.05], [-1.5, -0.2, 1.0], [0.75, 0.75, 1.0], [-0.7, 0.6, 0.9], [2.5, -0.45, 0.65], [-2.4, -0.45, 0.6]].forEach(([x, y, r]) => cloud.add('matt', 0xffffff, new SphereGeometry(r, 30, 20), at(x, y, 0)));
    const sky = cloud.build();
    scene.add(sky);
    const home = new Vector3(3.2, 6.6, -6.4);
    const line = new CatmullRomCurve3([new Vector3(-2.6, 3.2, -5), new Vector3(-1.4, 5.4, -5.3), new Vector3(0.6, 6.5, -6), new Vector3(1.6, 6.5, -6.3)]);
    scene.add(new Parts().add('gloss', INK, pipe(line.getPoints(6).map((v) => v.toArray()), 0.03, 40, 8)).build());
    const sparks = Array.from({ length: 6 }, () => { const g = new Parts().add('lit', COPPER, new SphereGeometry(0.11, 14, 10)).build(); scene.add(g); return g; });

    const k = wide ? 1 : 1.7;
    const from = (t, far) => t.map((v, i) => v + far[i] * k);
    const stops = [
        [0, from([0.2, 1.4, -0.6], [-9, 17, 27]), [0.2, 1.4, -0.6], 30],
        [0.2, from([-1.6, 1.4, -0.2], [-4, 11, 21]), [-1.6, 1.4, -0.2], 30],
        [0.32, from([-4.9, 1.3, 0.8], [-2.2, 5.2, 11.5]), [-4.9, 1.3, 0.8], 30],
        [0.46, from([-1.6, 1.3, 1.0], [1.4, 5.0, 12]), [-1.6, 1.3, 1.0], 30],
        [0.58, from([7.6, 1.3, 0.6], [-3.4, 4.2, 10.5]), [7.6, 1.3, 0.6], 30],
        [0.72, from([7.8, 1.3, 1.0], [-1.0, 4.6, 11.5]), [7.8, 1.3, 1.0], 30],
        [0.86, from([-1.6, 3.7, -5.2], [3.4, 4.4, 20]), [-1.6, 3.7, -5.2], 31],
        [1, from([-1.2, 3.2, -4.0], [-3, 9.5, 24.5]), [-1.2, 3.2, -4.0], 31],
    ];
    const top = 1.17;
    const lane = 3.15;

    return (q, time) => {
        view.aim.copy(track(camera, stops, q));
        view.centre = wide ? [0.67, 0.53] : [0.5, 0.42];
        const away = camera.position.distanceTo(view.aim);
        view.near = away + 12;
        view.far = away + 60;

        const busy = [
            part(q, 0.03, 0.07) * (1 - part(q, 0.42, 0.46) * 0.85),
            Math.max(part(q, 0.09, 0.13) * (1 - part(q, 0.2, 0.25)), part(q, 0.44, 0.48)),
            Math.max(part(q, 0.15, 0.19) * (1 - part(q, 0.23, 0.28)), part(q, 0.76, 0.8)),
        ];
        lamps.forEach(({ bulb, beam, glow }, i) => {
            const on = busy[i];
            bulb.scale.setScalar(0.45 + on * 0.55 + on * Math.sin(time * 3 + i) * 0.03);
            beam.material.opacity = on * 0.34;
            glow.visible = on > 0.05;
            glow.scale.set(1, Math.max(0.02, on), 1);
        });

        // Five sheets lie on the first desk. Two go into the folder; the others stay.
        const [ax, az] = DESKS[0];
        const [bx, bz] = DESKS[1];
        const pack = part(q, 0.28, 0.33);
        const lift = part(q, 0.33, 0.36);
        const drive = part(q, 0.36, 0.43);
        const land = part(q, 0.43, 0.46);
        const again = part(q, 0.48, 0.5);
        const onward = part(q, 0.5, 0.58);
        const arrive = part(q, 0.58, 0.61);
        const bay = [[ax - 0.7, lane], [bx - 0.7, lane], [rx - 0.9, lane + 0.1]];
        const x = q < 0.47 ? mix(bay[0][0], bay[1][0], drive) : mix(bay[1][0], bay[2][0], onward);
        bot.position.set(x, 0.31 + Math.sin(time * 5) * 0.004, lane);
        shade.position.set(x, 0.335, lane);
        const tray = [x + 0.02, 1.34, lane];
        const place = (a, b, t, hop) => file.position.set(mix(a[0], b[0], t), mix(a[1], b[1], t) + Math.sin(t * PI) * hop, mix(a[2], b[2], t));
        const [d0, d1, d2] = [[ax - 0.72, top, az + 0.2], [bx - 0.72, top, bz + 0.2], [rx - 0.25, 1.2, rz + 0.35]];
        if (q < 0.36) place(d0, tray, lift, 0.7);
        else if (q < 0.43) place(tray, tray, 0, 0);
        else if (q < 0.48) place(tray, d1, land, 0.7);
        else if (q < 0.5) place(d1, tray, again, 0.7);
        else if (q < 0.58) place(tray, tray, 0, 0);
        else place(tray, d2, arrive, 0.6);
        papers.forEach((g, i) => {
            if (i < 2) {
                const t = part(pack, i * 0.35, 0.65 + i * 0.35);
                g.position.set(mix(ax - 1.05 + i * 0.1, file.position.x, t), mix(top + 0.02 + i * 0.022, file.position.y + 0.045, t) + Math.sin(t * PI) * 0.5, mix(az - 0.32, file.position.z, t));
                g.rotation.y = mix(0.1, PI / 2, t);
                g.scale.setScalar(mix(1, 0.8, t));
            } else {
                g.position.set(ax - 0.32 + (i - 2) * 0.03, top + 0.01 + (i - 2) * 0.022, az - 0.28);
                g.rotation.y = -0.12 + i * 0.05;
            }
        });

        // The person reads, then the stamp comes down.
        const press = part(q, 0.655, 0.68);
        const up = part(q, 0.69, 0.72);
        const [sx, sz] = [d2[0] + 0.12, d2[2] - 0.02];
        const rest = [rx + 0.7, 1.18, rz - 0.3];
        const near = part(q, 0.625, 0.655) * (1 - part(q, 0.7, 0.74));
        stamp.position.set(mix(rest[0], sx, near), mix(rest[1], 1.95, near) - (press - up) * 0.64, mix(rest[2], sz, near));
        seal.position.set(sx, 1.302, sz);
        seal.scale.setScalar(press > 0.9 ? 1 : 0.0001);
        boss.rotation.y = -0.15 + Math.sin(time * 0.7) * 0.05;
        boss.rotation.x = 0.08 * part(q, 0.6, 0.63);
        boss.userData.arms[0].rotation.x = -0.9 * near - (press - up) * 0.25;
        arm.rotation.z = part(q, 0.7, 0.74) * 1.25;

        sky.position.set(home.x, home.y + Math.sin(time * 0.8) * 0.14, home.z);
        const run = part(q, 0.74, 0.8);
        sparks.forEach((g, i) => {
            const t = (time * 0.22 + i / 6) % 1;
            g.position.copy(line.getPointAt(i % 2 ? t : 1 - t));
            g.scale.setScalar(Math.max(0.0001, run));
        });
    };
}
