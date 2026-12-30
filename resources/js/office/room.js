// The office itself, in metres. x runs from the open side (left) to the glazing (right),
// z from the back wall to the open front. Everything fixed is merged by material.
import {
    BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group,
    InstancedMesh, Matrix4, Mesh, Object3D, PlaneGeometry, Quaternion, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random } from './materials.js';

export const ROOM = { left: -4.4, right: 4.4, back: -3, front: 2.55, height: 2.9 };

// The slope of the BackCaps peak. The cut end of the back wall follows it.
const PEAK = Math.tan((62 * Math.PI) / 180);

export const DESKS = [
    { x: -2.75, z: 0.95, turn: 0.16 },
    { x: -1.05, z: -1.35, turn: -0.06 },
];
export const TABLE = { x: 2.3, z: 0.75, turn: 0.1, top: 0.42 };
export const DESK_TOP = 0.765;

// Wood grain needs real-world UVs, laid along the longest side.
function worldUV(geometry, size, metres = 1.1) {
    const { position, normal } = geometry.attributes;
    const uv = [];
    const long = size.indexOf(Math.max(...size));
    for (let i = 0; i < position.count; i++) {
        const p = [position.getX(i), position.getY(i), position.getZ(i)];
        const n = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i))];
        const face = n.indexOf(Math.max(...n));
        const axes = [0, 1, 2].filter((a) => a !== face);
        if (axes[1] === long) axes.reverse();
        uv.push(p[axes[0]] / metres + size[2], p[axes[1]] / metres + size[0]);
    }
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    return geometry;
}

export function box(w, h, d, r = 0.008) {
    const small = Math.min(w, h, d);
    const geometry = r && small > 0.012
        ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, small / 2.5))
        : new BoxGeometry(w, h, d);
    return worldUV(geometry, [w, h, d]);
}

class Batch {
    constructor() {
        this.parts = new Map();
        this.stack = [new Matrix4()];
    }

    inside(x, y, z, turn, build) {
        const local = new Matrix4().makeRotationY(turn).setPosition(x, y, z);
        this.stack.push(this.stack.at(-1).clone().multiply(local));
        build();
        this.stack.pop();
    }

    add(material, geometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
        const helper = new Object3D();
        helper.position.set(x, y, z);
        helper.rotation.set(rx, ry, rz);
        helper.updateMatrix();
        const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone();
        for (const name of Object.keys(flat.attributes)) {
            if (!['position', 'normal', 'uv'].includes(name)) flat.deleteAttribute(name);
        }
        flat.applyMatrix4(this.stack.at(-1).clone().multiply(helper.matrix));
        if (!this.parts.has(material)) this.parts.set(material, []);
        this.parts.get(material).push(flat);
    }

    build(parent, noShadow = []) {
        for (const [material, parts] of this.parts) {
            const mesh = new Mesh(mergeGeometries(parts), material);
            mesh.castShadow = !noShadow.includes(material);
            mesh.receiveShadow = true;
            parent.add(mesh);
            parts.forEach((part) => part.dispose());
        }
    }
}

function shell(b, m) {
    const { left, right, back, front, height } = ROOM;
    const width = right - left;
    const depth = front - back;
    const mid = (front + back) / 2;

    b.add(m.floor, worldUV(new PlaneGeometry(width, depth).rotateX(-Math.PI / 2), [width, 0, 0], 1.55), 0, 0, mid);
    b.add(m.cut, box(width + 0.24, 0.1, depth + 0.24, 0.01), 0, -0.052, mid);
    b.add(m.frame, box(width + 0.06, 0.07, depth + 0.06, 0.004), 0, -0.135, mid);
    b.add(m.cut, box(width + 0.24, 0.16, depth + 0.24, 0.012), 0, -0.25, mid);

    // Back wall, cut away at the open end along the peak.
    const low = 0.42;
    const start = left - 0.02;
    const wall = new Shape();
    wall.moveTo(start, 0);
    wall.lineTo(right + 0.12, 0);
    wall.lineTo(right + 0.12, height);
    wall.lineTo(start + (height - low) / PEAK, height);
    wall.lineTo(start, low);
    wall.closePath();
    const thick = 0.2;
    b.add(m.plaster, new ExtrudeGeometry(wall, { depth: thick, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }), 0, 0, back - thick);
    b.add(m.oak, box(width - 0.25, 0.075, 0.016, 0.004), 0.12, 0.037, back + 0.012);

    // Glazing on the sunny side.
    const bays = 5;
    for (let i = 0; i <= bays; i++) b.add(m.frame, box(0.085, height, 0.05, 0.006), right, height / 2, back + (depth / bays) * i - (i === bays ? 0.025 : i ? 0 : -0.025));
    for (const y of [0.05, 0.92, height - 0.04]) b.add(m.frame, box(0.1, 0.06, depth, 0.006), right, y, mid);
    b.add(m.glass, new PlaneGeometry(depth, height).rotateY(-Math.PI / 2), right, height / 2, mid);
    b.add(m.cut, box(0.2, 0.05, depth, 0.01), right - 0.02, 0.012, mid);

    // A glass line between the desks and the place where a person decides.
    const px = 0.62;
    const reach = 2.15;
    b.add(m.frame, box(0.04, 2.35, 0.045, 0.004), px, 1.175, back + 0.03);
    b.add(m.frame, box(0.04, 2.35, 0.045, 0.004), px, 1.175, back + reach);
    b.add(m.frame, box(0.04, 0.045, reach, 0.004), px, 2.33, back + reach / 2);
    b.add(m.frame, box(0.04, 0.03, reach, 0.004), px, 0.015, back + reach / 2);
    b.add(m.glass, new PlaneGeometry(reach, 2.3).rotateY(Math.PI / 2), px, 1.17, back + reach / 2);
}

function joinery(b, m) {
    const { back } = ROOM;
    const rnd = random(3);

    // Timber slats and a long cabinet behind the review table.
    const from = 1.05;
    for (let i = 0; i < 27; i++) b.add(m.slat, box(0.062, 2.62, 0.045, 0.006), from + i * 0.118, 1.36, back + 0.034);
    b.add(m.walnut, box(3.12, 0.02, 0.016, 0), from + 1.53, 2.68, back + 0.034);

    b.inside(2.58, 0, back + 0.36, 0, () => {
        b.add(m.walnut, box(2.7, 0.5, 0.46, 0.01), 0, 0.41, 0);
        b.add(m.walnut, box(2.78, 0.035, 0.5, 0.01), 0, 0.68, 0);
        b.add(m.ink, box(2.5, 0.16, 0.36, 0.004), 0, 0.08, -0.02);
        for (let i = 0; i < 4; i++) {
            if (i) b.add(m.ink, box(0.006, 0.47, 0.004, 0), -1.35 + i * 0.675, 0.41, 0.2305);
            b.add(m.brass, box(0.12, 0.012, 0.018, 0.004), -1.01 + i * 0.675, 0.6, 0.238);
        }
        // Books, mostly quiet, one copper spine.
        let x = -1.24;
        for (let i = 0; i < 11; i++) {
            const w = 0.026 + rnd() * 0.03;
            const h = 0.2 + rnd() * 0.1;
            const lean = i === 10 ? -0.2 : 0;
            b.add([m.paper, m.ink, m.clay, m.ceramic, m.rugDark][Math.floor(rnd() * 5)], box(w, h, 0.17, 0.004), x + w / 2 + (lean ? 0.03 : 0), 0.7 + h / 2, 0.02, 0, 0, lean);
            x += w + 0.004;
        }
        b.add(m.ceramic, new SphereGeometry(0.1, 24, 18), -0.38, 0.79, 0.04);
        b.add(m.ceramic, new CylinderGeometry(0.036, 0.055, 0.1, 20), -0.38, 0.9, 0.04);
    });

    // One picture: paper, a rule and a copper quarter.
    b.inside(-1.55, 1.72, back + 0.02, 0, () => {
        b.add(m.frame, box(1.5, 1.02, 0.04, 0.005));
        b.add(m.paper, box(1.44, 0.96, 0.012, 0), 0, 0, 0.02);
        b.add(m.rugDark, box(0.52, 0.6, 0.004, 0), -0.33, 0.02, 0.028);
        b.add(m.copper, new CylinderGeometry(0.3, 0.3, 0.004, 40, 1, false, 0, Math.PI / 2).rotateX(Math.PI / 2), 0.02, -0.28, 0.029);
        b.add(m.ink, box(0.52, 0.007, 0.004, 0), 0.36, 0.28, 0.028);
        b.add(m.ink, box(0.36, 0.007, 0.004, 0), 0.28, 0.22, 0.028);
    });

    // Rugs
    b.add(m.rugDark, box(3.5, 0.014, 2.55, 0.006), -1.85, 0.007, -0.32);
    b.add(m.rug, box(2.95, 0.016, 2.75, 0.006), 2.45, 0.008, 0.55);
}

// A slim task light with its own shade, so a desk can visibly start working.
function taskLight(b, m, shade, x, z, turn) {
    b.inside(x, DESK_TOP, z, turn, () => {
        b.add(m.frame, new CylinderGeometry(0.075, 0.08, 0.014, 28), 0, 0.007, 0);
        b.add(m.frame, new CylinderGeometry(0.007, 0.007, 0.42, 10), 0, 0.215, 0);
        b.add(m.frame, new CylinderGeometry(0.006, 0.006, 0.27, 10), 0.118, 0.44, 0, 0, 0, Math.PI / 2 - 0.16);
        b.add(shade, new CylinderGeometry(0.045, 0.09, 0.085, 28, 1), 0.25, 0.425, 0);
        b.add(m.frame, new CylinderGeometry(0.03, 0.045, 0.012, 20), 0.25, 0.474, 0);
    });
}

function onDesks(b, m) {
    const mug = (x, z) => {
        b.add(m.ceramic, new CylinderGeometry(0.038, 0.033, 0.085, 22), x, DESK_TOP + 0.043, z);
        b.add(m.soil, new CylinderGeometry(0.033, 0.033, 0.002, 20), x, DESK_TOP + 0.0865, z);
        b.add(m.ceramic, new TorusGeometry(0.024, 0.006, 8, 18), x + 0.044, DESK_TOP + 0.045, z);
    };
    const pencils = (x, z) => {
        b.add(m.clay, new CylinderGeometry(0.036, 0.034, 0.09, 20), x, DESK_TOP + 0.045, z);
        [[0.01, 0.1, m.oak], [-0.012, -0.12, m.copper], [0.004, 0.02, m.ink]].forEach(([dx, tilt, mat], i) => {
            b.add(mat, new CylinderGeometry(0.0035, 0.0035, 0.17, 6), x + dx, DESK_TOP + 0.1, z + (i - 1) * 0.01, tilt, 0, tilt);
        });
    };
    const monitor = (x, z, turn) => b.inside(x, DESK_TOP, z, turn, () => {
        b.add(m.frame, box(0.24, 0.012, 0.17, 0.005), 0, 0.006, 0);
        b.add(m.frame, box(0.035, 0.26, 0.018, 0.004), 0, 0.13, 0.012);
        b.add(m.frame, box(0.6, 0.35, 0.022, 0.008), 0, 0.35, 0);
        b.add(m.screen, box(0.575, 0.325, 0.003, 0), 0, 0.35, -0.0125);
    });

    b.inside(DESKS[0].x, 0, DESKS[0].z, DESKS[0].turn, () => {
        monitor(-0.34, -0.12, 0.22);
        taskLight(b, m, m.glow[0], 0.54, -0.24, Math.PI + 0.35);
        mug(-0.52, 0.2);
        // Letter tray: where a request lands.
        b.inside(0.3, DESK_TOP, 0.06, 0, () => {
            b.add(m.oak, box(0.36, 0.014, 0.27, 0.004), 0, 0.012, 0);
            for (const s of [-1, 1]) b.add(m.oak, box(0.012, 0.06, 0.27, 0.004), s * 0.174, 0.035, 0);
            b.add(m.oak, box(0.36, 0.06, 0.012, 0.004), 0, 0.035, -0.129);
        });
    });

    b.inside(DESKS[1].x, 0, DESKS[1].z, DESKS[1].turn, () => {
        b.add(m.ink, box(0.3, 0.014, 0.21, 0.004), 0.4, DESK_TOP + 0.008, -0.2, 0, 0.12);
        b.add(m.paper, box(0.27, 0.01, 0.19, 0.003), 0.4, DESK_TOP + 0.02, -0.2, 0, 0.05);
        taskLight(b, m, m.glow[1], -0.55, -0.24, 0.1);
        pencils(0.17, -0.26);
    });
}

// A week made of wooden tiles: five days across, four times down.
function calendar(parent, m) {
    const board = new Group();
    board.position.set(-0.17, DESK_TOP + 0.012, 0.0);
    board.rotation.x = -0.3;
    const b = new Batch();
    const W = 0.62;
    const H = 0.44;
    b.add(m.walnut, box(W, H, 0.022, 0.006), 0, H / 2, -0.012);
    b.add(m.oak, box(W, 0.03, 0.06, 0.006), 0, 0.004, 0.012);
    const cell = (c, r) => [-0.232 + c * 0.116, 0.37 - r * 0.092];
    for (let c = 0; c < 5; c++) {
        b.add(m.paper, box(0.05, 0.008, 0.004, 0), cell(c, 0)[0], 0.418, 0.002);
        for (let r = 0; r < 4; r++) {
            const spare = (c === 1 && r === 1) || (c === 3 && r === 3);
            if ((c === 4 && r === 2) || spare) continue;
            b.add((c * 3 + r * 2) % 5 === 1 ? m.clay : m.oak, box(0.098, 0.074, 0.016, 0.005), ...cell(c, r), 0.008);
        }
    }
    b.build(board);

    const tile = (material, c, r, d = 0.016) => {
        const mesh = new Mesh(box(0.098, 0.074, d, 0.005), material);
        mesh.position.set(...cell(c, r), d / 2);
        mesh.castShadow = mesh.receiveShadow = true;
        board.add(mesh);
        return mesh;
    };
    const parts = {
        // Friday at two: open, so its place is lined in copper.
        open: tile(m.slot, 4, 2, 0.004),
        // The tile that fills it when Friday turns out to be taken.
        taken: tile(m.oak, 4, 2),
        others: [tile(m.oak, 1, 1), tile(m.oak, 3, 3)],
        choices: [tile(m.choice, 1, 1, 0.005), tile(m.choice, 3, 3, 0.005)],
    };
    parent.add(board);
    return parts;
}

function leafShape() {
    const g = new BufferGeometry();
    const rows = [[0, 0, 0], [0.32, 0.17, 0.04], [0.62, 0.15, 0.03], [1, 0, -0.1]];
    const p = [];
    const quad = (a, b, c) => p.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) {
        const [y0, w0, z0] = rows[i];
        const [y1, w1, z1] = rows[i + 1];
        for (const s of [-1, 1]) {
            const mid0 = [0, y0, z0 - w0 * 0.25];
            const mid1 = [0, y1, z1 - w1 * 0.25];
            const e0 = [s * w0, y0, z0];
            const e1 = [s * w1, y1, z1];
            if (s > 0) { quad(mid0, e0, e1); quad(mid0, e1, mid1); } else { quad(mid0, e1, e0); quad(mid0, mid1, e1); }
        }
    }
    g.setAttribute('position', new Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
}

function plant(room, b, m, { x, z, height, spread, leaves, size, seed, pot = 0.2 }) {
    const rnd = random(seed);
    b.add(m.ceramic, new CylinderGeometry(pot, pot * 0.78, pot * 1.75, 36), x, pot * 0.875, z);
    b.add(m.soil, new CylinderGeometry(pot * 0.92, pot * 0.92, 0.01, 28), x, pot * 1.752, z);
    const tips = [];
    const stems = 7;
    for (let i = 0; i < stems; i++) {
        const a = (i / stems) * Math.PI * 2 + rnd();
        const out = spread * (0.35 + rnd() * 0.65);
        const top = height * (0.66 + rnd() * 0.34);
        const curve = new CatmullRomCurve3([
            new Vector3(x, pot * 1.7, z),
            new Vector3(x + Math.cos(a) * out * 0.18, pot * 1.7 + (top - pot) * 0.45, z + Math.sin(a) * out * 0.18),
            new Vector3(x + Math.cos(a) * out, top, z + Math.sin(a) * out),
        ]);
        b.add(m.bark, new TubeGeometry(curve, 10, 0.008 + height * 0.003, 6));
        tips.push(curve);
    }
    const mesh = new InstancedMesh(leafShape(), m.leaf, leaves);
    const [at, q, s] = [new Vector3(), new Quaternion(), new Vector3()];
    const matrix = new Matrix4();
    const helper = new Object3D();
    const colour = new Color();
    for (let i = 0; i < leaves; i++) {
        const curve = tips[i % stems];
        const t = 0.42 + rnd() * 0.58;
        curve.getPointAt(t, at);
        helper.rotation.set(0.5 + rnd() * 1.15, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.7, 'YXZ');
        q.copy(helper.quaternion);
        const k = size * (0.65 + rnd() * 0.6);
        s.set(k, k, k);
        mesh.setMatrixAt(i, matrix.compose(at, q, s));
        mesh.setColorAt(i, colour.setHSL(0.225 + rnd() * 0.06, 0.2 + rnd() * 0.12, 0.2 + rnd() * 0.15));
    }
    mesh.castShadow = mesh.receiveShadow = true;
    // Its bounds move with the instances, so never cull it against a stale sphere.
    mesh.frustumCulled = false;
    room.add(mesh);
}

function furnish(room, models) {
    const put = (name, x, y, z, height, turn, parent = room) => {
        const copy = models[name].clone();
        copy.position.set(x, y, z);
        copy.rotation.y = turn;
        copy.scale.setScalar(height);
        copy.traverse((o) => {
            if (o.isMesh) o.castShadow = o.receiveShadow = true;
        });
        parent.add(copy);
        return copy;
    };
    DESKS.forEach(({ x, z, turn }, i) => {
        const place = new Group();
        place.position.set(x, 0.012, z);
        place.rotation.y = turn;
        room.add(place);
        put('desk', 0, 0, 0, 0.75, Math.PI, place);
        put('chair', i ? 0.1 : -0.12, 0, -0.62, 1.02, i ? -0.35 : 0.42, place);
    });
    put('coffeetable', TABLE.x, 0.016, TABLE.z, TABLE.top - 0.016, TABLE.turn);
    put('armchair', 2.12, 0.016, -0.62, 0.92, 0.12);
    put('armchair', 3.55, 0.016, 0.62, 0.92, -Math.PI / 2 - 0.12);
    put('floorlamp', 3.42, 0.016, -0.72, 1.62, 0);
    put('cart', -3.18, 0, -2.45, 0.82, 0.04);
    put('printer', 3.42, 0.697, -2.64, 0.46, 0);
}

export function buildRoom(scene, m, models) {
    const room = new Group();
    scene.add(room);
    const b = new Batch();
    shell(b, m);
    joinery(b, m);
    onDesks(b, m);
    plant(room, b, m, { x: 3.78, z: 1.98, height: 1.95, spread: 0.52, leaves: 150, size: 0.27, seed: 21, pot: 0.22 });
    plant(room, b, m, { x: 0.2, z: -2.58, height: 1.5, spread: 0.36, leaves: 90, size: 0.22, seed: 8, pot: 0.17 });
    plant(room, b, m, { x: -3.98, z: 2.08, height: 0.82, spread: 0.3, leaves: 70, size: 0.17, seed: 14, pot: 0.16 });
    b.build(room, [m.glass, m.floor, m.glow[0], m.glow[1]]);
    furnish(room, models);

    const ground = new Mesh(new PlaneGeometry(26, 26).rotateX(-Math.PI / 2), m.ground);
    ground.position.y = -0.332;
    ground.receiveShadow = true;
    scene.add(ground);

    const second = new Group();
    second.position.set(DESKS[1].x, 0, DESKS[1].z);
    second.rotation.y = DESKS[1].turn;
    room.add(second);
    return { room, week: calendar(second, m) };
}

// The things that move: the slip, the folder and what a person finds inside it.
export function buildWork(room, m) {
    const solid = (material, geometry, parent) => {
        const mesh = new Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    };
    const lines = (parent, rows, y) => rows.forEach(([x, z, w, material = m.mark, d = 0.006]) => {
        const line = solid(material, new BoxGeometry(w, 0.0012, d), parent);
        line.position.set(x, y, z);
        line.castShadow = false;
    });

    const slip = new Group();
    solid(m.paper, new BoxGeometry(0.2, 0.002, 0.14), slip);
    lines(slip, [[-0.03, -0.035, 0.11], [-0.01, -0.01, 0.15], [-0.045, 0.015, 0.08]], 0.0016);
    room.add(slip);

    const folder = new Group();
    const back = solid(m.copper, box(0.34, 0.006, 0.25, 0.003), folder);
    back.position.y = 0.003;
    const sheet = new Group();
    sheet.position.y = 0.008;
    solid(m.paper, new BoxGeometry(0.3, 0.003, 0.22), sheet);
    // Four short lines, then a rule with nothing on it: the space for a decision.
    lines(sheet, [[-0.055, -0.075, 0.15, m.ink, 0.008], [-0.01, -0.045, 0.24], [-0.02, -0.022, 0.22], [-0.05, 0.001, 0.16], [0.06, 0.075, 0.14, m.ink, 0.003]], 0.002);
    folder.add(sheet);
    const cover = new Group();
    cover.position.set(-0.17, 0.012, 0);
    const front = solid(m.copper, box(0.34, 0.005, 0.25, 0.0025), cover);
    front.position.set(0.17, 0, 0);
    const tab = solid(m.paper, new BoxGeometry(0.1, 0.0015, 0.034), cover);
    tab.position.set(0.24, 0.0034, -0.075);
    folder.add(cover);
    room.add(folder);

    // One agreed time, or two alternatives when Friday is full.
    const cards = [0, 1].map(() => {
        const card = new Group();
        solid(m.oak, box(0.15, 0.014, 0.105, 0.005), card).position.y = 0.007;
        lines(card, [[0, 0, 0.096, m.copper, 0.05]], 0.0146);
        room.add(card);
        return card;
    });

    const pen = new Group();
    const barrel = solid(m.ink, new CylinderGeometry(0.0055, 0.0055, 0.13, 12).rotateZ(Math.PI / 2), pen);
    barrel.position.y = 0.0055;
    const nib = solid(m.brass, new CylinderGeometry(0.0055, 0.001, 0.02, 12).rotateZ(Math.PI / 2), pen);
    nib.position.set(0.075, 0.0055, 0);
    pen.position.set(TABLE.x + 0.33, TABLE.top, TABLE.z + 0.2);
    pen.rotation.y = 0.5;
    room.add(pen);

    return { slip, folder, cover, sheet, cards, pen };
}
