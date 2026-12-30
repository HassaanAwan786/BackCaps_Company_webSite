// The movable furniture, drawn for this office: a task chair, an armchair, a coffee table, a
// floor lamp, a tea trolley and a printer. Measured in metres, standing on the floor.
import { BufferAttribute, CatmullRomCurve3, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { at, box } from './shapes.js';

const PI = Math.PI;
const cyl = (r1, r2, h, n = 20, open = false) => new CylinderGeometry(r1, r2, h, n, 1, open);
const tube = (points, r, n = 12, k = 8) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), n, r, k);
const turned = (points, n = 32) => new LatheGeometry(points.map((p) => new Vector2(...p)), n);

// Bend a shape and turn its normals along with it.
const [here, one, two, t1, t2, nn] = Array.from({ length: 6 }, () => new Vector3());
function bend(g, f) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const e = 1e-4;
    const move = (v) => v.set(...f(v.x, v.y, v.z));
    for (let i = 0; i < p.count; i++) {
        here.fromBufferAttribute(p, i);
        nn.fromBufferAttribute(n, i);
        t1.set(Math.abs(nn.y) < 0.9 ? 0 : 1, Math.abs(nn.y) < 0.9 ? 1 : 0, 0).cross(nn).normalize();
        t2.crossVectors(nn, t1);
        one.copy(here).addScaledVector(t1, e);
        two.copy(here).addScaledVector(t2, e);
        move(here);
        move(one).sub(here);
        move(two).sub(here);
        one.cross(two).normalize();
        p.setXYZ(i, here.x, here.y, here.z);
        n.setXYZ(i, one.x, one.y, one.z);
    }
    return g;
}
const swell = (w, d, up) => (x, y, z) => [x, y + (y > 0 ? 1 : -0.3) * up * (1 - (2 * x / w) ** 2) * (1 - (2 * z / d) ** 2), z];
/** Grain that runs along a table top, in metres. */
function flat(g) {
    const p = g.attributes.position;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) uv.set([p.getX(i), p.getZ(i) + p.getY(i)], i * 2);
    g.setAttribute('uv', new BufferAttribute(uv, 2));
    return g;
}

class Piece {
    constructor(size, turn = 0) { Object.assign(this, { size, turn, looks: new Map() }); }

    add(look, geometry, ...place) {
        const g = geometry.index ? geometry : geometry.clone();
        if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
        for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
        if (place.length) g.applyMatrix4(at(...place));
        if (!this.looks.has(look)) this.looks.set(look, []);
        this.looks.get(look).push(g);
        return this;
    }

    // Placed pieces are scaled by their height, so hand them over one unit high.
    parts() {
        return [...this.looks].map(([look, list]) => ({ look, geometry: mergeGeometries(list).rotateY(this.turn).scale(1 / this.size, 1 / this.size, 1 / this.size) }));
    }
}

function chair() {
    const c = new Piece(1.02, PI);
    // Five feet on double castors
    for (let i = 0; i < 5; i++) {
        const a = i * PI * 0.4 + 0.3;
        const foot = bend(box(0.27, 0.034, 0.05, { r: 0.012, step: 0.14 }), (x, y, z) => [x, y - (x + 0.135) * 0.13, z * (1.15 - (x + 0.135) * 1.6)]);
        foot.translate(0.165, 0.108, 0);
        c.add('metal', foot, 0, 0, 0, 0, a);
        const [x, z] = [Math.cos(a) * 0.292, -Math.sin(a) * 0.292];
        c.add('black', cyl(0.009, 0.009, 0.035, 8), x, 0.066, z);
        for (const s of [-1, 1]) c.add('black', cyl(0.028, 0.028, 0.018, 16).rotateX(PI / 2), x + Math.sin(a * 2) * s * 0.014, 0.028, z + Math.cos(a * 2) * s * 0.014, 0, a * 2);
    }
    c.add('metal', cyl(0.036, 0.05, 0.05, 20), 0, 0.115, 0).add('black', cyl(0.03, 0.03, 0.16, 18), 0, 0.21, 0).add('metal', cyl(0.018, 0.018, 0.14, 16), 0, 0.345, 0);
    c.add('black', box(0.2, 0.045, 0.24, { r: 0.014, step: 0.2 }), 0, 0.42, -0.02).add('black', tube([[0.09, 0.42, 0.03], [0.2, 0.415, 0.035], [0.255, 0.405, 0.035]], 0.0065, 6, 6));
    // Seat: a little dish, a rounded front edge
    const seat = (x, y, z) => [x * (1 - Math.max(0, -z) * 0.22), y + 0.022 * (2 * x / 0.5) ** 2 - 0.05 * Math.max(0, (z - 0.1) / 0.14) ** 2 + 0.012 * Math.max(0, -z / 0.24), z];
    c.add('chair', bend(box(0.5, 0.075, 0.48, { r: 0.034, step: 0.05 }), seat), 0, 0.487, 0.02).add('black', bend(box(0.46, 0.02, 0.43, { r: 0.008, step: 0.08 }), seat), 0, 0.445, 0.02);
    // Back: curved around the sitter, with a gentle hold for the lower back
    const back = (x, y, z) => [x * (1 - Math.max(0, y) * 0.32), y, z + 0.07 * (x / 0.23) ** 2 + 0.028 * Math.cos((y + 0.13) * 7) - 0.16 * Math.max(0, y + 0.1) ** 2];
    c.add('chair', bend(box(0.44, 0.5, 0.034, { r: 0.015, step: 0.05 }), back), 0, 0.765, -0.235, -0.12);
    c.add('black', bend(box(0.462, 0.522, 0.018, { r: 0.008, step: 0.05 }), back), 0, 0.765, -0.26, -0.12);
    c.add('black', tube([[0, 0.425, -0.1], [0, 0.435, -0.24], [0, 0.52, -0.302], [0, 0.68, -0.292], [0, 0.78, -0.292]], 0.02, 14, 10)).add('black', box(0.2, 0.07, 0.022, { r: 0.01, step: 0.1 }), 0, 0.74, -0.277, -0.12);
    // Arm rests
    for (const s of [-1, 1]) {
        c.add('black', tube([[s * 0.1, 0.425, -0.02], [s * 0.24, 0.43, -0.02], [s * 0.295, 0.49, -0.02], [s * 0.295, 0.66, -0.02]], 0.0135, 12, 8));
        c.add('black', bend(box(0.078, 0.028, 0.25, { r: 0.012, step: 0.06 }), (x, y, z) => [x, y - 0.01 * (z / 0.12) ** 2, z]), s * 0.29, 0.673, 0.02, 0, s * -0.08);
    }
    return c;
}

function armchair() {
    const c = new Piece(0.9);
    const cloth = 'armchair';
    c.add(cloth, box(0.68, 0.15, 0.7, { r: 0.04, step: 0.12 }), 0, 0.265, 0.02);
    c.add(cloth, bend(box(0.6, 0.15, 0.64, { r: 0.055, step: 0.055 }), swell(0.6, 0.64, 0.028)), 0, 0.41, 0.06);
    // The shell runs from arm to arm in one line
    c.add(cloth, bend(box(0.86, 0.6, 0.13, { r: 0.055, step: 0.06 }), (x, y, z) => [x * (1 - Math.max(0, y) * 0.12), y - 0.05 * (x / 0.43) ** 4, z + 0.05 * (x / 0.43) ** 2]), 0, 0.575, -0.345, -0.17);
    for (const s of [-1, 1]) c.add(cloth, bend(box(0.13, 0.38, 0.72, { r: 0.055, step: 0.06 }), (x, y, z) => [x + s * 0.02 * Math.max(0, y / 0.19), y - 0.045 * Math.max(0, (z + 0.1) / 0.45), z]), s * 0.375, 0.39, 0.03);
    c.add(cloth, bend(box(0.58, 0.42, 0.15, { r: 0.06, step: 0.055 }), (x, y, z) => [x, y, z + (z > 0 ? 1 : 0) * 0.03 * (1 - (x / 0.29) ** 2) * (1 - (y / 0.21) ** 2)]), 0, 0.655, -0.215, -0.2);
    c.add('blue', bend(box(0.4, 0.27, 0.11, { r: 0.045, step: 0.05 }), (x, y, z) => { const k = (1 - 0.62 * (x / 0.2) ** 4) * (1 - 0.62 * (y / 0.135) ** 4); return [x, y, z * k * 1.12]; }), 0.05, 0.6, -0.095, -0.3, 0.1, 0.07);
    for (const x of [-1, 1]) for (const z of [-1, 1]) c.add('walnut', cyl(0.021, 0.012, 0.2, 14), x * 0.315, 0.098, z * 0.29 + 0.02, z * -0.13, 0, x * 0.13);
    for (const z of [-0.27, 0.31]) c.add('walnut', box(0.62, 0.028, 0.034, { r: 0.006, step: 0.3 }), 0, 0.182, z);
    return c;
}

function coffeetable() {
    const c = new Piece(0.4);
    // An oval of walnut on two ribbed drums
    const top = turned([[0, 0.362], [0.39, 0.362], [0.414, 0.374], [0.42, 0.386], [0.412, 0.396], [0.395, 0.4], [0, 0.4]], 72).scale(1.86, 1, 1);
    c.add('walnut', flat(mergeNormals(top)));
    for (const x of [-0.36, 0.36]) {
        c.add('walnut', cyl(0.162, 0.162, 0.345, 40, true), x, 0.188, 0).add('black', cyl(0.15, 0.15, 0.014, 36), x, 0.007, 0);
        for (let i = 0; i < 30; i++) { const a = (i / 30) * PI * 2; c.add('walnut', cyl(0.0135, 0.0135, 0.345, 8, true), x + Math.cos(a) * 0.163, 0.188, Math.sin(a) * 0.163); }
    }
    return c;
}
// A stretched shape needs its normals renewed; the seam of a turned one is closed again.
function mergeNormals(g) {
    g.computeVertexNormals();
    const [p, n] = [g.attributes.position, g.attributes.normal];
    const seen = new Map();
    for (let i = 0; i < p.count; i++) {
        const key = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e4)).join();
        if (!seen.has(key)) seen.set(key, []);
        seen.get(key).push(i);
    }
    for (const group of seen.values()) {
        if (group.length < 2) continue;
        here.set(0, 0, 0);
        for (const i of group) here.add(one.fromBufferAttribute(n, i));
        here.normalize();
        for (const i of group) n.setXYZ(i, here.x, here.y, here.z);
    }
    return g;
}

function floorlamp() {
    const c = new Piece(1.66);
    c.add('black', turned([[0, 0], [0.145, 0], [0.148, 0.004], [0.146, 0.014], [0.03, 0.022], [0.012, 0.034], [0, 0.034]], 40)).add('brass', cyl(0.0085, 0.0085, 1.42, 14), 0, 0.74, 0);
    c.add('shade', turned([[0.2, 1.36], [0.138, 1.655], [0.135, 1.655], [0.197, 1.36], [0.2, 1.36]], 48));
    for (const [r, y] of [[0.199, 1.36], [0.137, 1.655]]) c.add('brass', new TorusGeometry(r, 0.0035, 6, 48).rotateX(PI / 2), 0, y, 0);
    for (let i = 0; i < 3; i++) c.add('brass', tube([[0, 1.45, 0], [Math.cos(i * 2.094) * 0.18, 1.45, Math.sin(i * 2.094) * 0.18]], 0.0025, 1, 5));
    c.add('warm', new SphereGeometry(0.042, 18, 12), 0, 1.5, 0).add('brass', cyl(0.018, 0.018, 0.05, 14), 0, 1.445, 0);
    return c;
}

function cart() {
    const c = new Piece(0.86);
    const [w, d] = [0.84, 0.42];
    for (const x of [-1, 1]) {
        // Each end is one bent tube, higher where the handle is
        const h = x > 0 ? 0.84 : 0.74;
        c.add('metal', tube([[x * w / 2, 0.08, -d / 2], [x * w / 2, 0.4, -d / 2], [x * w / 2, h - 0.06, -d / 2], [x * w / 2, h, -d / 2 + 0.06], [x * w / 2, h, 0], [x * w / 2, h, d / 2 - 0.06], [x * w / 2, h - 0.06, d / 2], [x * w / 2, 0.4, d / 2], [x * w / 2, 0.08, d / 2]], 0.011, 44, 8));
        for (const z of [-1, 1]) {
            c.add('black', cyl(0.036, 0.036, 0.022, 20).rotateX(PI / 2), x * w / 2, 0.036, z * d / 2).add('metal', cyl(0.014, 0.014, 0.026, 12).rotateX(PI / 2), x * w / 2, 0.036, z * d / 2);
            c.add('metal', box(0.02, 0.05, 0.034, { r: 0.005, step: 0.1 }), x * w / 2, 0.075, z * d / 2);
        }
    }
    c.add('walnut', cyl(0.0165, 0.0165, d - 0.14, 14).rotateX(PI / 2), w / 2, 0.84, 0);
    for (const y of [0.24, 0.66]) {
        c.add('oak', box(w - 0.02, 0.02, d - 0.01, { r: 0.005, step: 0.2 }), 0, y, 0);
        for (const z of [-1, 1]) c.add('metal', cyl(0.005, 0.005, w, 8).rotateZ(PI / 2), 0, y + 0.055, z * d / 2);
    }
    // Tea for a visitor: a pot, cups on a tray, a tin, folded cloths below
    c.add('black', box(0.36, 0.014, 0.25, { r: 0.006, step: 0.2 }), -0.16, 0.679, 0.02);
    c.add('ceramic', turned([[0, 0.688], [0.05, 0.688], [0.068, 0.71], [0.07, 0.75], [0.055, 0.785], [0.03, 0.796], [0.012, 0.802], [0.012, 0.815], [0, 0.818]], 28), -0.23, 0, 0.0);
    c.add('ceramic', tube([[-0.17, 0.725, 0], [-0.14, 0.745, 0], [-0.125, 0.785, 0]], 0.009, 8, 8)).add('walnut', new TorusGeometry(0.034, 0.006, 8, 20, PI).rotateZ(PI / 2), -0.294, 0.745, 0);
    for (const [x, z] of [[-0.08, 0.075], [-0.045, -0.035], [-0.14, 0.095]]) c.add('ceramic', turned([[0, 0.688], [0.02, 0.688], [0.031, 0.705], [0.034, 0.736], [0.031, 0.736], [0.027, 0.706], [0, 0.697]], 22), x, 0, z);
    c.add('armchair', cyl(0.055, 0.055, 0.14, 26), 0.2, 0.74, -0.06).add('oak', cyl(0.056, 0.056, 0.014, 26), 0.2, 0.817, -0.06);
    c.add('leather', box(0.3, 0.17, 0.28, { r: 0.012, step: 0.15 }), 0.2, 0.336, 0).add('brass', box(0.05, 0.02, 0.006, { r: 0.002 }), 0.2, 0.345, 0.142);
    for (let i = 0; i < 4; i++) c.add(i % 2 ? 'armchair' : 'paper', bend(box(0.27 - i * 0.008, 0.034, 0.22, { r: 0.014, step: 0.06 }), swell(0.27, 0.22, 0.005)), -0.2 + (i % 2) * 0.006, 0.268 + i * 0.035, 0.01);
    return c;
}

function printer() {
    const c = new Piece(0.5);
    c.add('white', box(0.44, 0.17, 0.3, { r: 0.022, step: 0.12 }), 0, 0.125, 0).add('white', box(0.42, 0.085, 0.29, { r: 0.02, step: 0.12 }), 0, 0.262, -0.004);
    c.add('black', box(0.4, 0.04, 0.27, { r: 0.01, step: 0.2 }), 0, 0.021, -0.005).add('black', box(0.33, 0.03, 0.02, { r: 0.004, step: 0.2 }), 0, 0.214, 0.139);
    c.add('white', box(0.31, 0.01, 0.1, { r: 0.003, step: 0.2 }), 0, 0.196, 0.185, 0.09).add('paper', box(0.21, 0.004, 0.13, { r: 0 }), 0.01, 0.206, 0.165, 0.09);
    c.add('black', box(0.115, 0.008, 0.075, { r: 0.004, step: 0.1 }), 0.13, 0.301, 0.098, 0.4).add('sign', box(0.066, 0.002, 0.04, { r: 0 }), 0.12, 0.3065, 0.0995, 0.4);
    c.add('metal', cyl(0.007, 0.007, 0.004, 14), 0.171, 0.3035, 0.102, 0.4).add('black', box(0.09, 0.012, 0.004, { r: 0.002 }), 0, 0.075, 0.151);
    // Paper waiting at the back
    c.add('white', box(0.27, 0.12, 0.01, { r: 0.004, step: 0.2 }), 0, 0.34, -0.128, -0.28).add('paper', box(0.21, 0.13, 0.008, { r: 0 }), 0, 0.345, -0.118, -0.28);
    return c;
}

const makers = { chair, armchair, coffeetable, floorlamp, cart, printer };
export const FURNITURE = Object.keys(makers);
/** { chair: [{ look, geometry }], … } in an order that never changes, because its shade is baked per point. */
export function furnish() {
    return Object.fromEntries(FURNITURE.map((name) => [name, makers[name]().parts()]));
}
