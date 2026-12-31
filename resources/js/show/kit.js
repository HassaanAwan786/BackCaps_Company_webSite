// A small set of things built from code: vehicles, buildings, parcels and food. No downloads.
// Colour lives in the points, so a whole truck needs only two or three draws.
import {
    BufferAttribute, BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Shape, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { at, random } from '../hq/shapes.js';

const PI = Math.PI;
export const looks = {
    gloss: new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12 }),
    matt: new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
    leafy: new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: DoubleSide }),
    lit: new MeshBasicMaterial({ vertexColors: true }),
};

const tint = new Color();
/** Gather parts, then turn them into one mesh per look. */
let since = 0;
/** Let the page breathe whenever building has taken more than a few milliseconds. */
export const breath = async () => {
    if (performance.now() - since < 7) return;
    await new Promise((next) => { setTimeout(next, 4); });
    since = performance.now();
};

export class Parts {
    constructor() { this.bins = {}; }

    add(look, colour, geometry, matrix) {
        const source = geometry.index ? geometry.toNonIndexed() : geometry;
        const g = new BufferGeometry();
        for (const name of ['position', 'normal']) g.setAttribute(name, new BufferAttribute(source.attributes[name].array.slice(), 3));
        if (matrix) g.applyMatrix4(matrix);
        const n = g.attributes.position.count;
        const c = new Float32Array(n * 3);
        if (typeof colour === 'function') {
            const p = g.attributes.position;
            for (let i = 0; i < n; i++) tint.set(colour(p.getX(i), p.getY(i), p.getZ(i))).toArray(c, i * 3);
        } else {
            tint.set(colour);
            for (let i = 0; i < n; i++) tint.toArray(c, i * 3);
        }
        g.setAttribute('color', new BufferAttribute(c, 3));
        (this.bins[look] ??= []).push(g);
        return this;
    }

    geometries() { return Object.entries(this.bins).map(([look, list]) => [look, mergeGeometries(list)]); }

    build() {
        const group = new Group();
        for (const [look, geometry] of this.geometries()) {
            const mesh = new Mesh(geometry, looks[look]);
            mesh.castShadow = look !== 'lit';
            mesh.receiveShadow = look !== 'lit';
            group.add(mesh);
        }
        return group;
    }

    /** The same thing many times, in one draw per look. */
    repeat(places) {
        const group = new Group();
        for (const [look, geometry] of this.geometries()) {
            const mesh = new InstancedMesh(geometry, looks[look], places.length);
            places.forEach((m, i) => mesh.setMatrixAt(i, m));
            mesh.castShadow = mesh.receiveShadow = look !== 'lit';
            mesh.frustumCulled = false;
            group.add(mesh);
        }
        return group;
    }
}

// Thousands of boxes make a town. One rounded box is worked out per level of detail; every
// other one only moves its eight corners apart.
const moulds = {};
export function block(w, h, d, r = 0.04, s = 2) {
    const mould = moulds[s] ??= (() => {
        const g = new RoundedBoxGeometry(1, 1, 1, s, 0.25);
        const flat = g.index ? g.toNonIndexed() : g;
        const normal = flat.attributes.normal.array;
        const corner = flat.attributes.position.array.map((v) => Math.sign(v));
        const ball = flat.attributes.position.array.map((v, i) => (v - corner[i] * 0.25) / 0.25);
        return { normal, corner, ball };
    })();
    r = Math.min(r, w / 2.05, h / 2.05, d / 2.05);
    const inner = [w / 2 - r, h / 2 - r, d / 2 - r];
    const position = new Float32Array(mould.normal.length);
    // At a corner a point sits on a small ball; its direction from the ball's centre is kept.
    for (let i = 0; i < position.length; i++) position[i] = mould.corner[i] * inner[i % 3] + mould.ball[i] * r;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setAttribute('normal', new BufferAttribute(mould.normal.slice(), 3));
    return g;
}
export const drum = (r1, r2, h, n = 28) => new CylinderGeometry(r1, r2, h, n);
const pipe = (points, r, n = 18, k = 8) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), n, r, k);

// A side view, x to the front and y up, with rounded corners, pulled out to a width.
function outline(points) {
    const shape = new Shape();
    const n = points.length;
    for (let i = 0; i < n; i++) {
        const [ax, ay] = points[(i + n - 1) % n];
        const [bx, by, r = 0.05] = points[i];
        const [cx, cy] = points[(i + 1) % n];
        const [la, lc] = [Math.hypot(ax - bx, ay - by), Math.hypot(cx - bx, cy - by)];
        const k = Math.min(r, la / 2.02, lc / 2.02);
        const from = [bx + ((ax - bx) / la) * k, by + ((ay - by) / la) * k];
        const to = [bx + ((cx - bx) / lc) * k, by + ((cy - by) / lc) * k];
        if (i) shape.lineTo(...from);
        else shape.moveTo(...from);
        shape.quadraticCurveTo(bx, by, ...to);
    }
    shape.closePath();
    return shape;
}
function side(points, width, { bevel = 0.05, holes = [] } = {}) {
    // Wheel arches are cut out of the bottom edge, which is always the first one.
    const arches = [...holes].sort((a, b) => a[0] - b[0]).flatMap(([x, , r]) => Array.from({ length: 15 }, (_, i) => [x - Math.cos((i / 14) * PI) * r, points[0][1] + Math.sin((i / 14) * PI) * r, 0]));
    const shape = outline([points[0], ...arches, ...points.slice(1)]);
    const g = new ExtrudeGeometry(shape, { depth: Math.max(0.001, width - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 });
    return g.translate(0, 0, -(width - bevel * 2) / 2);
}

const GLASS = 0x0d1624;
const TRIM = 0x1a2029;
const STEEL = 0xaab4c2;

function wheel(r, w = 0.24, hub = 0xdfe5ee) {
    const p = new Parts();
    p.add('matt', 0x14181f, new TorusGeometry(r - w * 0.34, w * 0.36, 12, 36), at(0, 0, w * 0.13));
    p.add('matt', 0x14181f, new TorusGeometry(r - w * 0.34, w * 0.36, 12, 36), at(0, 0, -w * 0.13));
    p.add('gloss', hub, drum(r * 0.62, r * 0.62, w * 0.7, 32).rotateX(PI / 2));
    p.add('matt', 0x3a434f, drum(r * 0.5, r * 0.5, w * 0.74, 32).rotateX(PI / 2));
    p.add('gloss', hub, drum(r * 0.2, r * 0.2, w * 0.92, 16).rotateX(PI / 2));
    for (let i = 0; i < 6; i++) p.add('gloss', hub, block(r * 0.13, r * 0.5, w * 0.8, 0.01, 1), at(Math.cos(i * PI / 3) * r * 0.32, Math.sin(i * PI / 3) * r * 0.32, 0, 0, 0, i * PI / 3 - PI / 2));
    return p.build();
}
function roll(group, wheels, r, w, hub) {
    group.userData.wheels = wheels.map(([x, z]) => {
        const g = wheel(r, w, hub);
        g.position.set(x, r, z);
        group.add(g);
        return g;
    });
    group.userData.radius = r;
    return group;
}
const lamps = (p, x, y, z, front = true) => {
    for (const s of [-1, 1]) {
        p.add('gloss', TRIM, block(0.09, 0.2, 0.36, 0.05), at(x - (front ? 0.02 : -0.02), y, s * z));
        p.add('lit', front ? 0xfff6dd : 0xff4a3a, block(0.08, 0.11, 0.26, 0.04), at(x + (front ? 0.015 : -0.015), y, s * z));
    }
};
const mirrors = (p, x, y, z, colour) => {
    for (const s of [-1, 1]) {
        p.add('matt', TRIM, pipe([[x, y - 0.12, s * z], [x + 0.1, y - 0.08, s * (z + 0.14)], [x + 0.12, y, s * (z + 0.2)]], 0.018, 8, 6));
        p.add('gloss', colour, block(0.09, 0.34, 0.17, 0.05), at(x + 0.12, y + 0.05, s * (z + 0.21)));
    }
};

/** A lorry with a closed body, or with an open one that can be loaded. */
export function lorry({ body = 0xf4f7fb, cab = 0xf4f7fb, stripe = 0x1a5ce0, open = false, long = 5 } = {}) {
    const p = new Parts();
    const w = 2.2;
    p.add('matt', TRIM, block(long + 2.2, 0.22, 1.0, 0.05), at(-0.2, 0.72, 0));
    // Cab
    const front = long / 2 + 1.55;
    const c = (x) => front - 1.75 + x;
    p.add('gloss', cab, side([[c(0), 0.55, 0.1], [c(1.72), 0.55, 0.16], [c(1.78), 1.3, 0.14], [c(1.42), 2.55, 0.22], [c(0), 2.62, 0.14]], w - 0.06, { bevel: 0.09, holes: [[c(1.02), 0.5, 0.62]] }));
    p.add('gloss', GLASS, side([[c(0.62), 1.52, 0.08], [c(1.52), 1.52, 0.08], [c(1.28), 2.32, 0.1], [c(0.62), 2.34, 0.08]], w - 0.025, { bevel: 0.02 }));
    const lean = Math.atan2(0.36, 1.25);
    p.add('gloss', GLASS, block(0.05, 1.02, w - 0.34, 0.09), at(c(1.635), 1.94, 0, 0, 0, lean));
    p.add('matt', TRIM, block(0.08, 0.34, w - 0.7, 0.05), at(c(1.79), 1.12, 0));
    for (let i = 0; i < 3; i++) p.add('gloss', STEEL, block(0.05, 0.025, w - 0.8, 0.01, 1), at(c(1.835), 1.02 + i * 0.1, 0));
    p.add('matt', TRIM, block(0.3, 0.3, w - 0.04, 0.09), at(c(1.75), 0.52, 0));
    p.add('gloss', cab, side([[c(0.05), 2.6, 0.02], [c(1.2), 2.6, 0.08], [c(0.05), 3.05, 0.12]], w - 0.3, { bevel: 0.07 }));
    p.add('matt', 0x39424e, block(0.012, 1.55, 0.012, 0, 1), at(c(0.5), 1.5, w / 2 - 0.02));
    p.add('gloss', STEEL, block(0.2, 0.035, 0.04, 0.012), at(c(0.68), 1.38, w / 2));
    p.add('gloss', STEEL, block(0.2, 0.035, 0.04, 0.012), at(c(0.68), 1.38, -w / 2));
    lamps(p, c(1.8), 0.86, w / 2 - 0.32);
    mirrors(p, c(1.4), 1.95, w / 2 - 0.05, TRIM);
    // Body
    const back = front - 1.95 - long;
    const mid = back + long / 2;
    const flash = (s) => side([[back + 0.12, 1.06, 0.02], [back + long * 0.46, 1.06, 0.02], [back + long * 0.72, 3.1, 0.02], [back + long * 0.46, 3.1, 0.02], [back + long * 0.24, 1.36, 0.1], [back + 0.12, 1.36, 0.02]], 0.02, { bevel: 0 }).translate(0, 0, s * (w / 2 + 0.006));
    if (stripe !== null) for (const s of [-1, 1]) p.add('gloss', stripe, flash(s));
    if (open) {
        p.add('gloss', body, block(long, 0.1, w, 0.03), at(mid, 0.96, 0));
        p.add('gloss', body, block(long, 2.3, 0.07, 0.03), at(mid, 2.1, w / 2 - 0.035));
        p.add('gloss', body, block(long, 2.3, 0.07, 0.03), at(mid, 2.1, -w / 2 + 0.035));
        p.add('gloss', body, block(long, 0.07, w, 0.03), at(mid, 3.24, 0));
        p.add('gloss', body, block(0.07, 2.3, w, 0.03), at(mid + long / 2, 2.1, 0));
        for (const s of [-1, 1]) p.add('gloss', body, block(w / 2 - 0.03, 2.2, 0.06, 0.025), at(back - 0.42, 2.1, s * (w / 2 + 0.28), 0, s * 0.62));
        p.add('matt', 0xc7d3e6, block(long - 0.1, 0.02, w - 0.16, 0, 1), at(mid, 1.02, 0));
        p.add('lit', 0xfffbea, block(long - 1, 0.02, 0.08, 0, 1), at(mid, 3.19, 0));
    } else {
        p.add('gloss', body, block(long, 2.4, w, 0.09, 3), at(mid, 2.08, 0));
        p.add('matt', 0xc3ccd9, block(0.02, 2.1, 0.02, 0, 1), at(back - 0.008, 2.05, 0));
        for (const s of [-1, 1]) p.add('gloss', STEEL, block(0.03, 1.9, 0.035, 0.01, 1), at(back - 0.02, 2.0, s * 0.18));
    }
    for (const s of [-1, 1]) p.add('matt', TRIM, block(long - 1.5, 0.4, 0.05, 0.02), at(mid + 0.35, 0.7, s * (w / 2 - 0.09)));
    lamps(p, back - 0.02, 0.8, w / 2 - 0.34, false);
    p.add('matt', TRIM, block(0.12, 0.12, w - 0.2, 0.03), at(back - 0.02, 0.62, 0));
    const g = p.build();
    g.userData = { front, back, mid };
    const z = w / 2 - 0.17;
    return roll(g, [[c(1.02), z], [c(1.02), -z], [back + 1.15, z], [back + 1.15, -z], ...(long > 5.5 ? [[back + 2.15, z], [back + 2.15, -z]] : [])], 0.5, 0.3);
}

export function van({ body = 0xf4f7fb, low = 0x222a35, door = 0x1a5ce0 } = {}) {
    const p = new Parts();
    const w = 1.95;
    const form = [[-2.45, 0.42, 0.14], [2.4, 0.42, 0.2], [2.5, 1.05, 0.24], [1.72, 1.42, 0.3], [0.98, 2.24, 0.34], [-2.3, 2.3, 0.26], [-2.48, 1.2, 0.3]];
    const arches = [[1.52, 0.42, 0.5], [-1.5, 0.42, 0.5]];
    p.add('gloss', body, side(form, w, { bevel: 0.13, holes: arches }));
    p.add('gloss', low, side([[-2.5, 0.38, 0.1], [2.46, 0.38, 0.14], [2.53, 0.92, 0.14], [-2.5, 0.92, 0.14]], w + 0.03, { bevel: 0.1, holes: arches }));
    p.add('gloss', GLASS, side([[0.42, 1.36, 0.08], [1.62, 1.36, 0.08], [0.94, 2.04, 0.12], [0.42, 2.06, 0.08]], w + 0.02, { bevel: 0.03 }));
    p.add('gloss', GLASS, block(0.05, 0.98, w - 0.38, 0.1), at(1.42, 1.79, 0, 0, 0, 0.73));
    p.add('gloss', door, block(1.25, 1.08, w + 0.035, 0.07), at(-0.55, 1.5, 0));
    p.add('gloss', STEEL, block(0.2, 0.04, w + 0.07, 0.015), at(0.0, 1.34, 0));
    lamps(p, 2.47, 1.06, w / 2 - 0.36);
    lamps(p, -2.48, 1.35, w / 2 - 0.2, false);
    mirrors(p, 1.2, 1.5, w / 2 - 0.06, low);
    p.add('matt', TRIM, block(0.07, 0.2, 0.9, 0.04), at(2.52, 0.66, 0));
    return roll(p.build(), [[1.52, w / 2 - 0.13], [1.52, -w / 2 + 0.13], [-1.5, w / 2 - 0.13], [-1.5, -w / 2 + 0.13]], 0.4, 0.24);
}

/** A city car. Merged, it is one shape that can be drawn many times. */
export function car({ body = 0xffffff, stripe = null, merged = false } = {}) {
    const p = new Parts();
    const w = 1.78;
    const holes = [[1.32, 0.34, 0.42], [-1.3, 0.34, 0.42]];
    p.add('gloss', body, side([[-2.1, 0.32, 0.12], [2.08, 0.32, 0.16], [2.16, 0.74, 0.16], [1.95, 0.9, 0.2], [1.0, 1.0, 0.2], [-1.75, 1.04, 0.2], [-2.16, 0.92, 0.16]], w, { bevel: 0.12, holes }));
    p.add('gloss', GLASS, side([[-1.72, 0.98, 0.1], [1.06, 0.96, 0.06], [0.32, 1.47, 0.22], [-1.18, 1.5, 0.24]], w - 0.2, { bevel: 0.1 }));
    p.add('gloss', body, side([[-1.24, 1.44, 0.05], [0.36, 1.42, 0.05], [0.2, 1.53, 0.08], [-1.08, 1.55, 0.08]], w - 0.26, { bevel: 0.05 }));
    for (const x of [-0.44, -1.36]) p.add('gloss', body, block(0.075, 0.52, w - 0.17, 0.02), at(x, 1.24, 0, 0, 0, x < -1 ? -0.5 : 0));
    if (stripe !== null) {
        p.add('gloss', stripe, block(2.0, 0.17, w + 0.015, 0.02), at(0.0, 0.72, 0));
        p.add('lit', stripe, block(0.2, 0.15, 0.58, 0.04), at(-0.42, 1.62, 0));
    }
    for (const x of [0.28, -0.6]) p.add('gloss', STEEL, block(0.17, 0.03, w + 0.04, 0.012), at(x, 0.88, 0));
    lamps(p, 2.1, 0.72, w / 2 - 0.3);
    lamps(p, -2.13, 0.8, w / 2 - 0.26, false);
    mirrors(p, 0.72, 0.98, w / 2 - 0.12, body);
    p.add('matt', TRIM, block(0.07, 0.15, 0.95, 0.04), at(2.13, 0.48, 0));
    const wheels = [[1.32, w / 2 - 0.1], [1.32, -w / 2 + 0.1], [-1.3, w / 2 - 0.1], [-1.3, -w / 2 + 0.1]];
    if (!merged) return roll(p.build(), wheels, 0.34, 0.21);
    for (const [x, z] of wheels) p.add('matt', 0x14181f, drum(0.34, 0.34, 0.21, 18).rotateX(PI / 2), at(x, 0.34, z)).add('gloss', 0xdfe5ee, drum(0.2, 0.2, 0.23, 14).rotateX(PI / 2), at(x, 0.34, z));
    return p;
}

/** Someone standing about 1.85 m tall, with arms and legs that can swing. */
export function person({ shirt = 0xe0704f, legs = 0x22384a, skin = 0xc98b62, hair = 0x2a1d18, hat = null, bag = null } = {}) {
    const g = new Group();
    const body = new Parts();
    body.add('matt', shirt, new CapsuleGeometry(0.23, 0.42, 6, 16), at(0, 1.08, 0));
    body.add('matt', skin, new SphereGeometry(0.19, 20, 16), at(0, 1.66, 0)).add('matt', hair, new SphereGeometry(0.2, 20, 12, 0, PI * 2, 0, PI * 0.52), at(0, 1.7, -0.02, -0.25));
    if (hat !== null) body.add('gloss', hat, new SphereGeometry(0.235, 24, 12, 0, PI * 2, 0, PI / 2), at(0, 1.72, 0)).add('gloss', hat, drum(0.27, 0.27, 0.03, 28), at(0, 1.725, 0.04));
    if (bag !== null) body.add('gloss', bag, block(0.34, 0.46, 0.2, 0.07), at(0, 1.14, -0.27));
    g.add(body.build());
    const limb = (parts, x, y) => { const l = parts.build(); l.position.set(x, y, 0); g.add(l); return l; };
    g.userData.legs = [-1, 1].map((s) => limb(new Parts().add('matt', legs, new CapsuleGeometry(0.1, 0.6, 4, 12), at(0, -0.4, 0)).add('matt', 0x1a1f27, block(0.17, 0.11, 0.3, 0.05), at(0, -0.76, 0.05)), s * 0.11, 0.82));
    g.userData.arms = [-1, 1].map((s) => limb(new Parts().add('matt', shirt, new CapsuleGeometry(0.07, 0.4, 4, 10), at(0, -0.24, 0)).add('matt', skin, new SphereGeometry(0.075, 12, 10), at(0, -0.54, 0)), s * 0.28, 1.34));
    g.userData.arms.forEach((a, i) => { a.rotation.z = i ? 0.12 : -0.12; });
    return g;
}

export function palm() {
    const p = new Parts();
    for (let i = 0; i < 7; i++) p.add('matt', i % 2 ? 0x9a7350 : 0xa98360, drum(0.13, 0.17, 0.52, 9), at(Math.sin(i * 0.3) * 0.09, 0.26 + i * 0.5, 0));
    for (let i = 0; i < 9; i++) {
        const leaf = new SphereGeometry(1, 14, 8);
        const v = leaf.attributes.position;
        for (let k = 0; k < v.count; k++) { const x = (v.getX(k) + 1) * 0.95; v.setXYZ(k, x, v.getY(k) * 0.03 - x * x * 0.24 + x * 0.34 - Math.abs(v.getZ(k)) * 0.1, v.getZ(k) * 0.3); }
        leaf.computeVertexNormals();
        p.add('leafy', i % 2 ? 0x4f9d58 : 0x68b36a, leaf, at(0.09, 3.6, 0, 0, i * 0.698, (i % 3) * 0.09));
    }
    return p;
}

/** A small pickup with a railed bed, the kind that carries most of a city. */
export function pickup({ body = 0xf4f7fb, bed = 0xe6ecf5 } = {}) {
    const p = new Parts();
    const w = 1.62;
    p.add('gloss', body, side([[0.45, 0.42, 0.1], [2.0, 0.42, 0.16], [2.06, 1.05, 0.16], [1.72, 1.86, 0.24], [0.5, 1.92, 0.16]], w, { bevel: 0.09, holes: [[1.32, 0.4, 0.44]] }));
    p.add('gloss', GLASS, side([[0.82, 1.12, 0.06], [1.86, 1.12, 0.06], [1.62, 1.7, 0.1], [0.82, 1.72, 0.06]], w + 0.02, { bevel: 0.02 }));
    p.add('gloss', GLASS, block(0.04, 0.74, w - 0.3, 0.08), at(1.905, 1.42, 0, 0, 0, 0.4));
    p.add('matt', TRIM, block(3.9, 0.16, 0.8, 0.04), at(-0.1, 0.5, 0));
    p.add('gloss', bed, block(2.6, 0.1, w + 0.06, 0.03), at(-0.92, 0.74, 0));
    for (const s of [-1, 1]) {
        p.add('gloss', bed, block(2.6, 0.44, 0.06, 0.025), at(-0.92, 0.98, s * (w / 2)));
        for (let i = 0; i < 6; i++) p.add('matt', 0xc4cedd, block(0.05, 0.4, 0.09, 0.015, 1), at(-2.1 + i * 0.47, 0.98, s * (w / 2 + 0.01)));
    }
    p.add('gloss', bed, block(0.06, 0.44, w, 0.025), at(-2.2, 0.98, 0));
    p.add('gloss', bed, block(0.06, 0.9, w, 0.025), at(0.36, 1.2, 0));
    for (let i = 0; i < 4; i++) p.add('matt', TRIM, pipe([[-2.12 + i * 0.8, 1.15, -w / 2], [-2.12 + i * 0.8, 1.86, -w / 2 + 0.04], [-2.12 + i * 0.8, 2.02, 0], [-2.12 + i * 0.8, 1.86, w / 2 - 0.04], [-2.12 + i * 0.8, 1.15, w / 2]], 0.025, 26, 6));
    for (const z of [-0.5, 0, 0.5]) p.add('matt', TRIM, drum(0.018, 0.018, 2.42, 6).rotateZ(PI / 2), at(-0.92, 2.0 - Math.abs(z) * 0.09, z));
    lamps(p, 2.04, 0.84, w / 2 - 0.26);
    lamps(p, -2.24, 0.78, w / 2 - 0.2, false);
    mirrors(p, 1.7, 1.32, w / 2 - 0.05, TRIM);
    p.add('matt', TRIM, block(0.1, 0.2, w - 0.1, 0.05), at(2.04, 0.5, 0));
    const g = p.build();
    g.userData.bed = [-0.92, 0.79, 0];
    return roll(g, [[1.32, w / 2 - 0.1], [1.32, -w / 2 + 0.1], [-1.35, w / 2 - 0.1], [-1.35, -w / 2 + 0.1]], 0.34, 0.2);
}

/** A courier's scooter with a box on the back. */
export function scooter({ body = 0xf4f7fb, crate = 0x1a5ce0 } = {}) {
    const p = new Parts();
    p.add('gloss', body, side([[-0.72, 0.42, 0.14], [-0.05, 0.36, 0.1], [0.02, 0.62, 0.1], [-0.12, 0.82, 0.08], [-0.78, 0.88, 0.12]], 0.36, { bevel: 0.09 }));
    p.add('matt', TRIM, block(0.72, 0.12, 0.31, 0.06), at(-0.42, 0.92, 0));
    p.add('gloss', body, block(0.5, 0.07, 0.32, 0.035), at(0.16, 0.34, 0));
    p.add('gloss', body, side([[0.36, 0.34, 0.04], [0.46, 0.34, 0.04], [0.62, 1.02, 0.06], [0.5, 1.04, 0.04]], 0.4, { bevel: 0.045 }));
    p.add('matt', TRIM, pipe([[0.72, 0.3, 0], [0.6, 0.75, 0], [0.5, 1.16, 0]], 0.035, 12, 8));
    p.add('gloss', body, block(0.2, 0.2, 0.26, 0.08), at(0.53, 1.12, 0));
    p.add('matt', TRIM, pipe([[0.36, 1.24, -0.34], [0.46, 1.22, -0.16], [0.5, 1.2, 0], [0.46, 1.22, 0.16], [0.36, 1.24, 0.34]], 0.02, 20, 8));
    p.add('lit', 0xfff6dd, drum(0.062, 0.062, 0.03, 20).rotateZ(PI / 2), at(0.635, 1.12, 0));
    p.add('lit', 0xff4a3a, block(0.03, 0.05, 0.16, 0.012), at(-0.83, 0.76, 0));
    p.add('gloss', body, new TorusGeometry(0.3, 0.05, 8, 18, 1.6), at(0.72, 0.27, 0, 0, 0, 0.55));
    p.add('gloss', crate, block(0.56, 0.5, 0.54, 0.05, 3), at(-0.76, 1.24, 0));
    p.add('gloss', 0xffffff, block(0.565, 0.05, 0.545, 0.02), at(-0.76, 1.4, 0));
    for (const s of [-1, 1]) p.add('gloss', STEEL, pipe([[0.45, 1.2, s * 0.2], [0.46, 1.36, s * 0.26], [0.47, 1.42, s * 0.29]], 0.008, 8, 5)).add('gloss', TRIM, block(0.03, 0.09, 0.14, 0.02), at(0.47, 1.46, s * 0.3));
    return roll(p.build(), [[0.72, 0], [-0.62, 0]], 0.265, 0.13);
}

/** A tractor unit with a container behind it. */
export function hauler(colours = {}) {
    const g = lorry({ long: 8.2, stripe: null, ...colours });
    const p = new Parts();
    const { back, mid } = g.userData;
    for (const s of [-1, 1]) for (let i = 0; i < 38; i++) p.add('gloss', colours.body ?? 0x1a5ce0, block(0.1, 2.2, 0.05, 0.02, 1), at(back + 0.25 + i * 0.21, 2.08, s * 1.11));
    const ribs = p.build();
    g.add(ribs);
    g.userData.mid = mid;
    return g;
}

export function container(colour) {
    const p = new Parts();
    p.add('matt', colour, block(6, 2.5, 2.4, 0.05), at(0, 1.25, 0));
    for (const s of [-1, 1]) for (let i = 0; i < 24; i++) p.add('matt', colour, block(0.12, 2.2, 0.06, 0.02, 1), at(-2.76 + i * 0.24, 1.25, s * 1.2));
    for (const x of [-3, 3]) for (const z of [-1.18, 1.18]) p.add('matt', colour, block(0.12, 2.54, 0.12, 0.02, 1), at(x, 1.25, z));
    return p;
}

export function carton(w = 0.6, h = 0.46, d = 0.5, colour = 0xd3a06a, tape = 0xf1e2c8) {
    const p = new Parts();
    p.add('matt', colour, block(w, h, d, 0.012), at(0, h / 2, 0));
    p.add('matt', tape, block(w + 0.004, 0.004, d * 0.15, 0, 1), at(0, h, 0));
    for (const s of [-1, 1]) p.add('matt', tape, block(0.004, h * 0.3, d * 0.15, 0, 1), at(s * w / 2, h * 0.85, 0));
    p.add('matt', 0xffffff, block(w * 0.34, 0.003, d * 0.24, 0, 1), at(w * 0.24, h + 0.001, d * 0.3));
    return p;
}

export function tree(colour, trunk, seed = 1) {
    const p = new Parts();
    const rnd = random(seed);
    p.add('matt', trunk, drum(0.07, 0.11, 1.3, 9), at(0, 0.65, 0));
    for (let i = 0; i < 6; i++) p.add('matt', colour, new SphereGeometry(0.55 + rnd() * 0.35, 18, 12), at((rnd() - 0.5) * 0.8, 1.55 + rnd() * 0.95, (rnd() - 0.5) * 0.8));
    return p;
}

export function house(wall, roof, { door = 0x3b2a22, glow = 0xffe3a6, w = 3.4, h = 2.5, d = 3 } = {}) {
    const p = new Parts();
    p.add('matt', wall, block(w, h, d, 0.05), at(0, h / 2, 0));
    p.add('matt', roof, side([[-d / 2 - 0.25, h - 0.05, 0.04], [d / 2 + 0.25, h - 0.05, 0.04], [0, h + 1.35, 0.08]], w + 0.4, { bevel: 0.05 }).rotateY(PI / 2));
    p.add('matt', wall, block(0.42, 1.0, 0.42, 0.03), at(w * 0.28, h + 1.05, d * 0.14));
    p.add('matt', 0xffffff, block(0.52, 0.1, 0.52, 0.03), at(w * 0.28, h + 1.57, d * 0.14));
    p.add('matt', 0xd9c5bd, block(w + 0.06, 0.26, d + 0.06, 0.03), at(0, 0.13, 0));
    p.add('matt', 0xffffff, block(w + 0.44, 0.1, 0.12, 0.03), at(0, h - 0.02, d / 2 + 0.3));
    p.add('lit', glow, block(0.12, 0.2, 0.1, 0.03), at(-w * 0.18 + 0.62, 1.55, d / 2 + 0.06));
    p.add('gloss', door, block(0.74, 1.5, 0.08, 0.04), at(-w * 0.18, 0.75, d / 2 + 0.01));
    p.add('gloss', 0xd8b56a, new SphereGeometry(0.035, 10, 8), at(-w * 0.18 + 0.26, 0.76, d / 2 + 0.07));
    p.add('matt', 0xffffff, block(1.1, 0.12, 0.6, 0.03), at(-w * 0.18, 0.06, d / 2 + 0.32));
    p.add('matt', roof, block(1.1, 0.06, 0.55, 0.03), at(-w * 0.18, 1.72, d / 2 + 0.24, 0.12));
    for (const [x, y] of [[w * 0.25, 1.3], ...(w > 4 ? [[-w * 0.395, 1.3]] : [])]) {
        if (x < 0) { p.add('matt', 0xffffff, block(0.6, 0.96, 0.07, 0.03), at(x, y, d / 2 + 0.01)).add('lit', glow, block(0.44, 0.78, 0.03, 0.01, 1), at(x, y, d / 2 + 0.05)); continue; }
        p.add('matt', 0xffffff, block(1.02, 0.96, 0.07, 0.03), at(x, y, d / 2 + 0.01));
        p.add('matt', roof, block(1.1, 0.2, 0.24, 0.04), at(x, y - 0.6, d / 2 + 0.13));
        for (let i = 0; i < 9; i++) p.add('matt', i % 3 ? 0x7fae72 : 0xf06a5e, new SphereGeometry(0.09, 8, 6), at(x - 0.45 + i * 0.112, y - 0.46 + (i % 2) * 0.04, d / 2 + 0.14));
        p.add('lit', glow, block(0.84, 0.78, 0.03, 0.01, 1), at(x, y, d / 2 + 0.05));
        p.add('matt', 0xffffff, block(0.05, 0.8, 0.05, 0.01, 1), at(x, y, d / 2 + 0.06));
        p.add('matt', 0xffffff, block(0.86, 0.05, 0.05, 0.01, 1), at(x, y, d / 2 + 0.06));
    }
    return p;
}

// ——— Food ———
export function pizza(rnd = random(5)) {
    const base = new Parts();
    const R = 1.55;
    const wob = (a) => 1 + Math.sin(a * 5 + 1) * 0.012 + Math.sin(a * 11) * 0.01;
    const crust = new TorusGeometry(R, 0.155, 18, 110).rotateX(PI / 2);
    const cp = crust.attributes.position;
    for (let i = 0; i < cp.count; i++) {
        const a = Math.atan2(cp.getZ(i), cp.getX(i));
        const k = wob(a);
        cp.setXYZ(i, cp.getX(i) * k, cp.getY(i) * (1 + Math.sin(a * 17) * 0.1) + 0.1, cp.getZ(i) * k);
    }
    crust.computeVertexNormals();
    const baked = [new Color(0xe9b76c), new Color(0xb56a2c), new Color(0x7a3f1a)];
    const mixed = new Color();
    base.add('matt', (x, y, z) => { const a = Math.atan2(z, x); const t = Math.max(0, Math.sin(a * 9 + Math.sin(a * 4) * 2)) * 0.5 + Math.max(0, y - 0.12) * 2.4; return mixed.copy(baked[0]).lerp(t > 0.62 ? baked[2] : baked[1], Math.min(0.85, t)); }, crust);
    base.add('matt', 0xe2ae68, drum(R, R * 0.97, 0.09, 80), at(0, 0.045, 0));
    base.add('matt', 0xc2331a, drum(R - 0.06, R - 0.06, 0.05, 80), at(0, 0.1, 0));
    // Cheese, melted into one uneven sheet
    const sheet = new CylinderGeometry(R - 0.13, R - 0.09, 0.05, 96, 1);
    base.add('gloss', 0xf7d684, sheet, at(0, 0.135, 0));
    for (let i = 0; i < 46; i++) {
        const a = rnd() * PI * 2;
        const q = Math.sqrt(rnd()) * (R - 0.3);
        base.add('gloss', rnd() < 0.3 ? 0xf0b85a : 0xfbe6a8, new SphereGeometry(0.1 + rnd() * 0.14, 18, 10).scale(1 + rnd() * 0.5, 0.17, 1), at(Math.cos(a) * q, 0.157, Math.sin(a) * q, 0, rnd() * 3));
    }
    const spots = (n, seed, room) => {
        const r = random(seed);
        const list = [];
        for (let i = 0; list.length < n && i < 900; i++) {
            const a = r() * PI * 2;
            const q = Math.sqrt(r()) * (R - 0.32);
            const p = [Math.cos(a) * q, Math.sin(a) * q];
            if (list.every((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) > room)) list.push([...p, r()]);
        }
        return list;
    };
    const slice = new Parts();
    slice.add('gloss', 0xcf3524, drum(0.21, 0.21, 0.045, 30), at(0, 0, 0));
    slice.add('gloss', 0xf2836a, drum(0.165, 0.165, 0.048, 26));
    for (let i = 0; i < 5; i++) slice.add('gloss', 0xf6c06a, new SphereGeometry(0.035, 10, 8).scale(1.4, 0.7, 0.8), at(Math.cos(i * 1.257) * 0.095, 0.014, Math.sin(i * 1.257) * 0.095, 0, -i * 1.257));
    const olive = new Parts().add('gloss', 0x1d1b26, new TorusGeometry(0.07, 0.036, 12, 24).rotateX(PI / 2));
    const mushroom = new Parts();
    mushroom.add('matt', 0xf0e2cc, side([[-0.05, -0.16, 0.03], [0.05, -0.16, 0.03], [0.05, 0, 0.02], [0.17, 0.02, 0.07], [0.09, 0.15, 0.08], [-0.09, 0.15, 0.08], [-0.17, 0.02, 0.07], [-0.05, 0, 0.02]], 0.05, { bevel: 0.012 }).rotateX(-PI / 2));
    mushroom.add('matt', 0xb58f66, side([[0.17, 0.02, 0.05], [0.1, 0.165, 0.08], [-0.1, 0.165, 0.08], [-0.17, 0.02, 0.05], [-0.1, 0.12, 0.08], [0.1, 0.12, 0.08]], 0.056, { bevel: 0.01 }).rotateX(-PI / 2));
    const basil = new Parts();
    const blade = new SphereGeometry(0.2, 20, 14);
    const bp = blade.attributes.position;
    for (let i = 0; i < bp.count; i++) {
        const x = bp.getX(i) / 0.2;
        const z = bp.getZ(i) / 0.2;
        bp.setXYZ(i, x * 0.26, bp.getY(i) * 0.07 + Math.abs(z) * 0.05 - x * x * 0.05 + 0.03, z * 0.13 * (1 - x * 0.35));
    }
    blade.computeVertexNormals();
    basil.add('leafy', (x, y, z) => (Math.abs(z) < 0.008 ? 0x9ccc6a : 0x3f8a38), blade);
    return {
        base,
        toppings: [
            { parts: slice, places: spots(11, 3, 0.5), high: 0.195, name: 'tomato' },
            { parts: olive, places: spots(17, 8, 0.3), high: 0.205, name: 'olive' },
            { parts: mushroom, places: spots(9, 21, 0.46), high: 0.2, name: 'mushroom' },
            { parts: basil, places: spots(8, 34, 0.55), high: 0.235, name: 'basil' },
        ],
    };
}

export function burger() {
    const p = new Parts();
    const lathe = (points, n = 56) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), n);
    p.add('gloss', 0xcf8638, lathe([[0, 0], [0.6, 0], [0.68, 0.05], [0.69, 0.14], [0.62, 0.2], [0, 0.2]]));
    const wavy = new CylinderGeometry(0.76, 0.76, 0.05, 90, 1);
    const w = wavy.attributes.position;
    for (let i = 0; i < w.count; i++) { const a = Math.atan2(w.getZ(i), w.getX(i)); const q = Math.hypot(w.getX(i), w.getZ(i)); w.setY(i, w.getY(i) + (q > 0.4 ? Math.sin(a * 13) * 0.045 : 0)); }
    wavy.computeVertexNormals();
    p.add('leafy', 0x6fb344, wavy, at(0, 0.24, 0));
    p.add('gloss', 0xd23a28, drum(0.62, 0.62, 0.08, 40), at(0, 0.31, 0));
    p.add('matt', 0x5b2f1a, lathe([[0, 0], [0.64, 0], [0.7, 0.07], [0.68, 0.17], [0.6, 0.2], [0, 0.2]]), at(0, 0.35, 0));
    p.add('gloss', 0xffb52e, block(1.12, 0.045, 1.12, 0.02), at(0, 0.57, 0, 0, 0.5));
    p.add('gloss', 0xd98f3e, lathe([[0, 0], [0.66, 0], [0.73, 0.06], [0.7, 0.2], [0.56, 0.36], [0.32, 0.46], [0, 0.49]]), at(0, 0.6, 0));
    const rnd = random(6);
    for (let i = 0; i < 46; i++) { const a = rnd() * PI * 2; const t = 0.12 + rnd() * 0.72; const q = Math.sin(t * 1.25) * 0.62; p.add('matt', 0xfbecc6, new SphereGeometry(0.028, 8, 6).scale(1.5, 0.6, 0.9), at(Math.cos(a) * q, 0.6 + Math.cos(t * 1.2) * 0.488, Math.sin(a) * q, 0, -a, -t)); }
    return p;
}

export function shake() {
    const p = new Parts();
    const lathe = (points) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 48);
    p.add('gloss', 0xffffff, lathe([[0, 0], [0.32, 0], [0.34, 0.04], [0.44, 1.05], [0.47, 1.08], [0.45, 1.1], [0, 1.1]]));
    p.add('gloss', 0xe85a45, lathe([[0.352, 0.2], [0.422, 0.85], [0.424, 0.85], [0.42, 0.86]]));
    for (let i = 0; i < 4; i++) p.add('matt', 0xfff4e6, new TorusGeometry(0.36 - i * 0.085, 0.09, 12, 36).rotateX(PI / 2), at(0, 1.14 + i * 0.1, 0));
    p.add('gloss', 0xd01f2e, new SphereGeometry(0.1, 20, 14), at(0, 1.52, 0));
    p.add('gloss', 0xe85a45, drum(0.035, 0.035, 1.1, 14), at(0.16, 1.5, 0.04, 0.12, 0, -0.2));
    return p;
}

export const capsule = (r, l) => new CapsuleGeometry(r, l, 6, 14);
export { Matrix4, side, pipe };

/** A round badge with a tick, for anything a person has said yes to. */
export function tick(tone = 0x1fa35a, r = 0.42) {
    const p = new Parts();
    p.add('gloss', tone, drum(r, r, 0.12, 44).rotateX(PI / 2));
    p.add('gloss', 0xffffff, block(r * 0.24, r * 0.55, 0.06, 0.02), at(-r * 0.3, -r * 0.12, 0.08, 0, 0, PI / 4));
    p.add('gloss', 0xffffff, block(r * 0.24, r * 1.05, 0.06, 0.02), at(r * 0.13, r * 0.04, 0.08, 0, 0, -PI / 4));
    return p;
}

/** A speech bubble with a tail, `way` 1 or -1. */
export function bubble(w, h, tone, way = 1) {
    const p = new Parts();
    p.add('gloss', tone, block(w, h, 0.22, Math.min(0.1, h / 3), 4));
    p.add('gloss', tone, side([[-0.2, 0, 0.02], [0.24, 0, 0.02], [-0.16, -0.42, 0.04]], 0.18, { bevel: 0.03 }).scale(way, 1, 1), at(-way * w * 0.28, -h / 2 + 0.06, 0));
    return p;
}
