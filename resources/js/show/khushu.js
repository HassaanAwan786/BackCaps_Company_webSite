// Khushu: a day passes over a mosque and five lamps mark its prayers; a compass finds the way;
// the phone goes quiet.
import { Color, Group, SphereGeometry, TorusGeometry, LatheGeometry, Vector2 } from 'three';
import { at, random } from '../hq/shapes.js';
import { Parts, block, drum, pipe, side } from './kit.js';
import { follow, mix, part, path, pause, pop } from './stage.js';
import { footing, ground } from './town.js';

const PI = Math.PI;
const GREEN = 0x2c7a55;
const GOLD = 0xe0ab45;
const STONE = 0xfaf5ea;
export const colour = 0xd7e6d6;
export const light = { sky: 0xffffff, floor: 0xb8d1b8, fill: 1.1, sun: 0xffeccb, power: 2.4, room: 0.42, from: [-10, 15, 11], reach: 16 };
const [C, D] = [14, 26]; // the compass, the phone
const lathe = (points, n = 56) => new LatheGeometry(points.map((v) => new Vector2(...v)), n);
const dome = (r) => lathe([[r * 0.94, 0], [r * 1.06, r * 0.28], [r, r * 0.62], [r * 0.74, r * 0.98], [r * 0.36, r * 1.24], [r * 0.06, r * 1.46], [0, r * 1.5]]);

function mosque() {
    const p = new Parts();
    const rnd = random(6);
    p.add('matt', 0xc4dbc2, drum(6.4, 6.4, 0.24, 96), at(0, 0.12, 0)).add('matt', 0xefe9da, block(8.4, 0.3, 5.2, 0.05), at(0, 0.36, -0.6)).add('matt', 0xefe9da, block(4.2, 0.16, 2.4, 0.04), at(0, 0.3, 2.6));
    p.add('matt', STONE, block(6.2, 2.7, 3.8, 0.06), at(0, 1.85, -1)).add('matt', 0xe9dfca, block(6.4, 0.22, 4, 0.05), at(0, 3.25, -1));
    p.add('matt', STONE, drum(1.65, 1.65, 0.6, 48), at(0, 3.6, -1)).add('gloss', GREEN, dome(1.6), at(0, 3.88, -1));
    p.add('gloss', GOLD, drum(0.03, 0.03, 0.7, 10), at(0, 6.55, -1)).add('gloss', GOLD, new TorusGeometry(0.2, 0.045, 10, 30, PI * 1.5), at(0, 7.05, -1, 0, 0, PI * 0.75));
    for (const x of [-2.5, 2.5]) p.add('gloss', GREEN, dome(0.55), at(x, 3.34, 0.2));
    for (const s of [-1, 1]) {
        const x = s * 4;
        p.add('matt', STONE, drum(0.42, 0.5, 5.2, 28), at(x, 2.9, -0.2)).add('matt', 0xe9dfca, drum(0.72, 0.5, 0.3, 28), at(x, 5.5, -0.2)).add('matt', STONE, drum(0.34, 0.34, 1.0, 28), at(x, 6.1, -0.2)).add('gloss', GREEN, dome(0.42), at(x, 6.6, -0.2)).add('gloss', GOLD, drum(0.02, 0.02, 0.4, 8), at(x, 7.35, -0.2));
        p.add('lit', 0xffe2a0, drum(0.35, 0.35, 0.3, 28), at(x, 6.12, -0.2));
    }
    // Doorway and windows, all with pointed arches
    const arch = (w, h) => side([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h * 0.62, 0.02], [w * 0.36, h * 0.84, 0.14], [0, h, 0.02], [-w * 0.36, h * 0.84, 0.14], [-w / 2, h * 0.62, 0.02]], 0.12, { bevel: 0.01 });
    p.add('matt', GREEN, arch(1.9, 2.5), at(0, 0.5, 0.92)).add('lit', 0xffe2a0, arch(1.35, 2.05), at(0, 0.5, 0.97));
    for (const x of [-2.4, -1.55, 1.55, 2.4]) p.add('matt', GREEN, arch(0.62, 1.5), at(x, 1.0, 0.92)).add('lit', 0xffe2a0, arch(0.42, 1.2), at(x, 1.1, 0.97));
    for (const [x, z, s] of [[-5.3, 1.8, 1], [5.3, 1.9, 1.1], [-4.7, -3, 1.2], [4.9, -3.1, 1]]) { p.add('matt', 0x7a5a3a, drum(0.07, 0.1, 0.7, 10), at(x, 0.5, z)); for (let i = 0; i < 5; i++) p.add('matt', i % 2 ? 0x5f9f6c : 0x4c8a5a, new SphereGeometry(0.42 * s - i * 0.05, 18, 12).scale(1, 1.3, 1), at(x + (rnd() - 0.5) * 0.1, 1.0 + i * 0.42 * s, z)); }
    return p;
}

export async function build({ scene, camera, view, wide }) {
    const floor = ground(0xc9dcc8);
    scene.add(floor, mosque().build());
    await pause();
    const f = footing(14.4, 14.4, 0.32);
    f.position.y = 0.02;
    scene.add(f);
    const sun = new Parts().add('lit', 0xffc145, new SphereGeometry(0.62, 32, 22)).build();
    const moon = new Parts().add('lit', 0xfff3cf, new TorusGeometry(0.42, 0.16, 14, 40, PI * 1.25)).build();
    scene.add(sun, moon);
    // Five lamps on a rail in front, one for each prayer
    const rail = new Parts().add('matt', 0x7a5a3a, block(6.6, 0.12, 0.16, 0.04), at(0, 1.05, 4.4));
    for (const x of [-3.1, 3.1]) rail.add('matt', 0x7a5a3a, drum(0.06, 0.08, 0.95, 12), at(x, 0.52, 4.4));
    scene.add(rail.build());
    const lamps = Array.from({ length: 5 }, (_, i) => {
        const g = new Group();
        g.add(new Parts().add('gloss', GOLD, drum(0.26, 0.3, 0.12, 8), at(0, 0.06, 0)).add('gloss', GOLD, drum(0.04, 0.3, 0.26, 8), at(0, 0.82, 0)).add('matt', 0xf4efe2, drum(0.22, 0.22, 0.56, 8), at(0, 0.4, 0)).build());
        const on = new Parts().add('lit', 0xffb53a, drum(0.235, 0.235, 0.54, 8), at(0, 0.4, 0)).build();
        g.add(on);
        g.userData.on = on;
        g.position.set(-2.5 + i * 1.25, 1.12, 4.4);
        scene.add(g);
        return g;
    });
    await pause();

    const dial = new Parts();
    dial.add('matt', 0xc4dbc2, drum(4.6, 4.6, 0.24, 96), at(C, 0.12, 0)).add('gloss', GREEN, drum(2.7, 2.7, 0.3, 80).rotateX(PI / 2), at(C, 3.4, -0.4)).add('gloss', STONE, drum(2.35, 2.35, 0.34, 80).rotateX(PI / 2), at(C, 3.4, -0.38)).add('gloss', GOLD, new TorusGeometry(2.7, 0.12, 14, 90), at(C, 3.4, -0.26));
    for (let i = 0; i < 36; i++) dial.add('matt', i % 9 ? 0xb9c9b9 : GREEN, block(i % 9 ? 0.04 : 0.1, i % 9 ? 0.2 : 0.42, 0.05, 0.01, 1), at(C + Math.sin(i * PI / 18) * 2.03, 3.4 + Math.cos(i * PI / 18) * 2.03, -0.18, 0, 0, -i * PI / 18));
    dial.add('matt', GREEN, block(0.7, 0.6, 0.8, 0.06), at(C, 0.5, -0.4));
    scene.add(dial.build());
    const needle = new Parts().add('gloss', GOLD, side([[-0.2, 0, 0.02], [0.2, 0, 0.02], [0, 1.6, 0.02]], 0.1, { bevel: 0.02 })).add('gloss', 0x9db5a5, side([[0, -1.2, 0.02], [0.2, 0, 0.02], [-0.2, 0, 0.02]], 0.1, { bevel: 0.02 })).add('gloss', GREEN, drum(0.2, 0.2, 0.18, 32).rotateX(PI / 2)).build();
    needle.position.set(C, 3.4, -0.05);
    // The direction it is looking for, as a small cube on the rim
    const way = -2.2;
    const goal = new Parts().add('matt', 0x23262b, block(0.5, 0.56, 0.5, 0.03)).add('gloss', GOLD, block(0.52, 0.08, 0.52, 0.01), at(0, 0.13, 0)).build();
    goal.position.set(C - Math.sin(way) * 2.7, 3.4 + Math.cos(way) * 2.7, 0.1);
    scene.add(needle, goal);
    await pause();

    const phone = new Group();
    phone.add(new Parts().add('gloss', 0x16382b, block(1.9, 3.7, 0.2, 0.16, 4)).add('matt', 0xeaf3ea, block(1.72, 3.5, 0.03, 0.02), at(0, 0, 0.1)).build());
    const rows = Array.from({ length: 5 }, (_, i) => { const y = 1.15 - i * 0.58; const g = new Parts().add('matt', 0xffffff, block(1.5, 0.46, 0.04, 0.04), at(0, y, 0.13)).add('matt', GREEN, block(0.5, 0.09, 0.03, 0.01), at(-0.42, y, 0.16)).add('gloss', 0xb9c9b9, block(0.46, 0.24, 0.05, 0.1, 3), at(0.44, y, 0.16)).build(); phone.add(g); const lit = new Parts().add('gloss', GREEN, block(0.47, 0.25, 0.06, 0.1, 3), at(0.44, y, 0.165)).build(); const knob = new Parts().add('gloss', 0xffffff, drum(0.095, 0.095, 0.05, 24).rotateX(PI / 2)).build(); knob.position.set(0.33, y, 0.21); phone.add(lit, knob); return { lit, knob }; });
    phone.position.set(D, 2.7, 0);
    const bell = new Group();
    bell.add(new Parts().add('gloss', GOLD, lathe([[0, 0], [0.62, 0], [0.66, 0.08], [0.48, 0.3], [0.42, 0.75], [0.28, 1.0], [0, 1.08]])).add('gloss', GOLD, new SphereGeometry(0.15, 20, 14), at(0, -0.08, 0)).add('gloss', GOLD, new SphereGeometry(0.1, 16, 12), at(0, 1.12, 0)).build());
    const strike = new Parts().add('gloss', GREEN, block(0.14, 1.9, 0.14, 0.05), at(0, 0.5, 0.62, 0, 0, 0.75)).build();
    bell.add(strike);
    const waves = [0, 1].flatMap((n) => [-1, 1].map((s) => { const g = new Parts().add('gloss', 0xffffff, new TorusGeometry(0.85 + n * 0.3, 0.045, 8, 24, 0.9)).build(); g.position.y = 0.5; g.rotation.z = s > 0 ? -0.45 : PI - 0.45; bell.add(g); return g; }));
    bell.position.set(D + 2.5, 2.7, 0.2);
    scene.add(phone, bell, new Parts().add('matt', 0xc4dbc2, drum(4.8, 4.8, 0.24, 96), at(D + 0.7, 0.12, 0)).build());

    const day = [[0, 0xe9d3c4], [0.12, 0xd7e6d6], [0.2, 0xe6dfc0], [0.27, 0xe9b489], [0.34, 0x2f4a63], [0.44, 0x2f4a63], [0.52, 0xd7e6d6], [1, 0xd7e6d6]].map(([t, c]) => [t, new Color(c)]);
    const stops = path([
        [0, [0, 3.0, 0], [-3.8, 1.4, 17.5]], [0.3, [0, 3.0, 0.4], [2, 1, 15.6]], [0.36, [0.4, 3.0, 0.4], [2.2, 1, 15.6]], [0.48, [C, 3.0, 0], [-2.4, 0.9, 12.4]], [0.64, [C, 3.0, 0], [2, 0.8, 11.8]],
        [0.78, [D + 0.8, 2.6, 0], [-2.2, 0.8, 11.4]], [1, [D + 0.8, 2.6, 0], [1.8, 0.8, 10.8]],
    ], wide ? 1 : 1.75);
    const sky = new Color();
    return (q, time) => {
        follow(camera, view, stops, q, wide, 10, 50);
        let i = 0;
        while (i < day.length - 2 && q > day[i + 1][0]) i++;
        sky.copy(day[i][1]).lerp(day[i + 1][1], part(q, day[i][0], day[i + 1][0]));
        scene.background.copy(sky);
        scene.fog.color.copy(sky);
        floor.material.color.copy(sky).multiplyScalar(0.92);
        // Dawn to dusk behind the domes, then the moon
        const t = Math.min(1, q / 0.29);
        const a = PI * (1 - t);
        sun.position.set(Math.cos(a) * 7.4, 0.2 + Math.sin(a) * 7.7, -5);
        sun.visible = q < 0.3;
        moon.position.set(2.7, mix(1, 6.6, part(q, 0.27, 0.35)), -5);
        moon.rotation.z = 0.5;
        moon.visible = q > 0.27 && q < 0.45;
        lamps.forEach((g, n) => { const lit = q > [0.02, 0.13, 0.2, 0.27, 0.33][n]; g.userData.on.visible = lit; g.scale.setScalar(1 + Math.max(0, 0.16 - Math.abs(q - [0.02, 0.13, 0.2, 0.27, 0.33][n] - 0.012) * 10)); });
        const seek = part(q, 0.44, 0.6);
        needle.rotation.z = mix(1.6, way, seek) + Math.sin(q * 90) * 0.35 * (1 - seek) + Math.sin(time * 1.4) * 0.015;
        goal.scale.setScalar(pop((q - 0.59) / 0.05) * 1.1);
        goal.rotation.y = 0.5;
        rows.forEach(({ lit, knob }, n) => { const on = part(q, 0.76 + n * 0.022, 0.79 + n * 0.022); lit.visible = on > 0.5; knob.position.x = mix(0.33, 0.55, on); });
        const quiet = part(q, 0.88, 0.92);
        bell.rotation.z = Math.sin(time * 16) * 0.16 * (1 - quiet);
        waves.forEach((g, n) => { g.scale.setScalar(Math.max(0.0001, (1 - quiet) * (0.9 + Math.sin(time * 9 + n) * 0.1))); });
        strike.scale.y = Math.max(0.0001, pop((q - 0.88) / 0.05));
        phone.rotation.y = 0.28 + Math.sin(time * 0.8) * 0.05;
    };
}
