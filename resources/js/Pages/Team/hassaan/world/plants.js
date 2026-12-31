// Trees, shrubs and grass. Branches are grown by a small set of rules and leaves are pictures of
// small twigs on many cards, painted here, so no two kinds look alike and nothing is downloaded.
import {
    BufferGeometry, CanvasTexture, Color, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4,
    MeshStandardMaterial, DoubleSide, Quaternion, SRGBColorSpace, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { height, mix, roadX, seeded, smooth } from './land.js';

const UP = new Vector3(0, 1, 0);

function picture(size, draw) {
    const el = Object.assign(document.createElement('canvas'), { width: size, height: size });
    draw(el.getContext('2d'), size);
    const map = new CanvasTexture(el);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}

function twig(seed, long) {
    return picture(512, (pen, s) => {
        const random = seeded(seed);
        pen.lineCap = 'round';
        for (let b = 0; b < (long ? 9 : 30); b++) {
            const angle = long ? -Math.PI / 2 + (b - 4) * 0.17 : random() * Math.PI * 2;
            const length = s * (long ? 0.8 : 0.14 + random() * 0.2);
            const [x0, y0] = long ? [s / 2, s * 0.98] : [s * (0.5 + (random() - 0.5) * 0.52), s * (0.5 + (random() - 0.5) * 0.52)];
            const [x1, y1] = [x0 + Math.cos(angle) * length, y0 + Math.sin(angle) * length];
            pen.strokeStyle = '#4b4032'; pen.lineWidth = 2.4;
            pen.beginPath(); pen.moveTo(x0, y0); pen.lineTo(x1, y1); pen.stroke();
            const leaves = long ? 80 : 17;
            for (let i = 0; i < leaves; i++) {
                const t = (i + random()) / leaves;
                const [x, y] = [mix(x0, x1, t), mix(y0, y1, t)];
                const turn = angle + (i % 2 ? 1 : -1) * (long ? 0.75 : 0.5 + random() * 0.8);
                const light = 34 + random() * 26;
                pen.fillStyle = pen.strokeStyle = `hsl(${long ? 118 + random() * 30 : 56 + random() * 32} ${long ? 12 : 16 + random() * 11}% ${light}%)`;
                pen.save(); pen.translate(x, y); pen.rotate(turn);
                if (long) { pen.lineWidth = 4.2; pen.beginPath(); pen.moveTo(0, 0); pen.lineTo((1 - t * 0.7) * 58, 0); pen.stroke(); }
                else { pen.beginPath(); pen.ellipse(10, 0, 9 + random() * 5, 3 + random() * 2, 0, 0, 7); pen.fill(); }
                pen.restore();
            }
        }
    });
}

const blades = () => picture(512, (pen, s) => {
    const random = seeded(77);
    for (let i = 0; i < 120; i++) {
        const x = s * (0.12 + random() * 0.76);
        const tall = s * (0.35 + random() * 0.6) * (1 - Math.abs(x / s - 0.5));
        const lean = (random() - 0.5) * 210;
        pen.fillStyle = `hsl(${42 + random() * 30} ${18 + random() * 16}% ${26 + random() * 28}%)`;
        pen.beginPath(); pen.moveTo(x - 2.4, s); pen.quadraticCurveTo(x, s - tall * 0.6, x + lean, s - tall); pen.quadraticCurveTo(x + 4, s - tall * 0.5, x + 2.4, s); pen.fill();
    }
});

function limb(a, b, r0, r1, sides = 6) {
    const way = new Vector3().subVectors(b, a);
    return new CylinderGeometry(r1, r0, way.length(), sides, 1, true).translate(0, way.length() / 2, 0)
        .applyQuaternion(new Quaternion().setFromUnitVectors(UP, way.clone().normalize())).translate(a.x, a.y, a.z);
}

/** Leaf cards. Their normals point out from the middle of the crown, so the crown is lit as one soft mass. */
function cards(list, middle) {
    const [position, normal, uv, index] = [[], [], [], []];
    const n = new Vector3();
    list.forEach(({ at, x, y }, i) => {
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            const p = at.clone().addScaledVector(x, u).addScaledVector(y, v);
            position.push(p.x, p.y, p.z);
            n.subVectors(p, middle).normalize().addScaledVector(UP, 0.35).normalize();
            normal.push(n.x, n.y, n.z);
            uv.push((u + 1) / 2, (v + 1) / 2);
        }
        const k = i * 4;
        index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(position, 3));
    g.setAttribute('normal', new Float32BufferAttribute(normal, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    return g;
}

function broadleaf(seed, plain) {
    const random = seeded(seed);
    const [wood, leaves] = [[], []];
    const wide = 0.75 + random() * 0.4;
    const grow = (from, way, length, r, depth) => {
        const bend = new Vector3((random() - 0.5) * 0.35, 0.05, (random() - 0.5) * 0.35);
        const middle = from.clone().addScaledVector(way, length / 2);
        const to = middle.clone().addScaledVector(way.clone().add(bend).normalize(), length / 2);
        // The finest twigs are only in the leaf pictures.
        if (depth < 2) wood.push(limb(from, middle, r, r * 0.82, 7 - depth * 2), limb(middle, to, r * 0.82, r * 0.62, 7 - depth * 2));
        else if (depth === 2) wood.push(limb(from, to, r, r * 0.6, 3));
        if (depth > 0) for (const at of depth > 2 ? [to] : [middle, to]) {
            const count = plain ? 1 : 2;
            for (let i = 0; i < count; i++) {
                const size = 0.42 + random() * 0.34;
                const x = new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
                const y = new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).cross(x).normalize();
                if (depth > 1) leaves.push({ at: at.clone().add(new Vector3((random() - 0.5) * 0.5, random() * 0.3, (random() - 0.5) * 0.5)), x: x.multiplyScalar(size * (plain ? 1.4 : 1)), y: y.multiplyScalar(size * (plain ? 1.4 : 1)) });
            }
        }
        if (depth >= 3) return;
        const forks = depth === 0 ? 5 : depth === 1 ? 4 : 3;
        const turn = random() * 6;
        for (let i = 0; i < forks; i++) {
            const a = turn + (i / forks) * Math.PI * 2 + random() * 0.6;
            const spread = (depth === 0 ? 0.55 + random() * 0.65 : 0.6 + random() * 0.5) * wide;
            const next = way.clone().multiplyScalar(0.8).add(new Vector3(Math.cos(a) * spread, 0.2 + random() * 0.25, Math.sin(a) * spread)).normalize();
            grow(i % 2 && depth === 0 ? from.clone().lerp(to, 0.78) : to, next, length * (0.6 + random() * 0.16), r * 0.55, depth + 1);
        }
    };
    grow(new Vector3(0, -0.2, 0), new Vector3((random() - 0.5) * 0.14, 1, (random() - 0.5) * 0.14).normalize(), 1.75 + random() * 0.4, 0.15, 0);
    return { wood: mergeGeometries(wood), leaves: cards(leaves, new Vector3(0, 2.7, 0)) };
}

function pine(seed, plain) {
    const random = seeded(seed);
    const [wood, leaves] = [[], []];
    const tall = 5.4 + random() * 0.9;
    wood.push(limb(new Vector3(0, -0.2, 0), new Vector3(0, tall * 0.96, 0), 0.13, 0.02));
    const rings = plain ? 11 : 19;
    for (let i = 0; i < rings; i++) {
        const t = i / (rings - 1);
        const y = mix(1.05, tall - 0.25, t ** 0.92);
        const reach = mix(1.45, 0.25, t) * (0.78 + random() * 0.4);
        const arms = Math.round(mix(9, 5, t));
        const turn = random() * 6;
        for (let j = 0; j < arms; j++) {
            const a = turn + (j / arms) * Math.PI * 2 + random() * 0.4;
            const far = reach * (0.75 + random() * 0.4);
            const out = new Vector3(Math.cos(a), -0.24 + t * 0.55, Math.sin(a)).normalize();
            const side = new Vector3(-Math.sin(a), (random() - 0.5) * 0.7, Math.cos(a)).normalize();
            leaves.push({ at: new Vector3(0, y, 0).addScaledVector(out, far * 0.52), x: side.multiplyScalar(far * 0.6), y: out.clone().multiplyScalar(far * 0.55) });
        }
    }
    return { wood: mergeGeometries(wood), leaves: cards(leaves, new Vector3(0, 2, 0)) };
}

function tuft() {
    const list = [0, 1, 2].map((i) => ({ at: new Vector3(0, 0.5, 0), x: new Vector3(Math.cos(i * 1.05) * 0.62, 0, Math.sin(i * 1.05) * 0.62), y: new Vector3(0, 0.5, 0) }));
    const g = cards(list, new Vector3(0, -3, 0));
    return g;
}

export function plants(plain, keepClear) {
    const group = new Group();
    const leaf = (map) => {
        const material = new MeshStandardMaterial({ map, alphaTest: 0.3, side: DoubleSide, roughness: 0.88, envMapIntensity: 0.4 });
        // Light passes through a leaf, so its back is not treated as facing away.
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;');
        };
        return material;
    };
    const bark = new MeshStandardMaterial({ color: 0x4a4138, roughness: 0.95 });
    const [leafy, needles, grass] = [leaf(twig(5, false)), leaf(twig(8, true)), leaf(blades())];

    const random = seeded(7);
    const count = plain ? 130 : 420;
    const spots = [];
    while (spots.length < count) {
        const z = mix(60, -1260, random());
        const side = random() < 0.5 ? -1 : 1;
        const off = 17 + random() ** 1.7 * 150;
        if (keepClear.some(([at, where, reach]) => where === side && z < at + reach && z > at - 14 && off < 44)) continue;
        const k = 0.8 + random() * 1.1;
        const turn = random() * 6;
        const stretch = 0.9 + random() * 0.4;
        // Broadleaf on the plateau, pine as the hills come closer.
        spots.push({ x: roadX(z) + side * off, z, k, turn, stretch, pine: random() < smooth(500, 1100, -z), kind: spots.length });
    }

    const [m, q, s, v, tint] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3(), new Color()];
    const vary = seeded(23);
    // Planted in stretches along the road, so only the stretches in view are drawn.
    const STRETCH = 170;
    const plant = (geometry, material, list, colour) => {
        const stretches = new Map();
        for (const p of list) { const at = Math.floor(p.z / STRETCH); stretches.set(at, stretches.get(at) ?? []); stretches.get(at).push(p); }
        for (const part of stretches.values()) {
            const mesh = new InstancedMesh(geometry, material, part.length);
            part.forEach((p, i) => {
                mesh.setMatrixAt(i, m.compose(v.set(p.x, height(p.x, p.z) - 0.12, p.z), q.setFromAxisAngle(UP, p.turn), s.set(p.k, p.k * p.stretch, p.k)));
                if (colour) mesh.setColorAt(i, colour(tint));
            });
            mesh.computeBoundingSphere();
            group.add(mesh);
        }
    };
    const green = (c) => c.setHSL(0.13 + vary() * 0.1, 0.1 + vary() * 0.16, 0.42 + vary() * 0.26);
    const kinds = plain ? 2 : 5;
    for (let kind = 0; kind < kinds; kind++) {
        for (const [isPine, make, map] of [[false, broadleaf, leafy], [true, pine, needles]]) {
            const list = spots.filter((p) => p.pine === isPine && p.kind % kinds === kind);
            if (!list.length) continue;
            const { wood, leaves } = make(31 + kind * 17 + (isPine ? 5 : 0), plain);
            plant(wood, bark, list);
            plant(leaves, map, list, green);
        }
    }

    // Low growth along the verge: thick at the edge of the gravel, thinning out up the slope.
    const low = (n, seed, near, far, small, large) => {
        const r = seeded(seed);
        return Array.from({ length: n }, () => {
            const z = mix(84, -1090, r());
            const x = roadX(z) + (r() < 0.5 ? -1 : 1) * (near + r() ** 2.1 * far);
            const k = mix(small, large, r() ** 2);
            return { x, z, k, turn: r() * 6, stretch: 0.7 + r() * 0.6 };
        });
    };
    const dry = (c) => c.setHSL(0.09 + vary() * 0.08, 0.12 + vary() * 0.18, 0.4 + vary() * 0.32);
    plant(tuft(), grass, low(plain ? 3200 : 17000, 91, 5.7, 26, 0.24, 0.82), dry);
    const bush = broadleaf(211, true).leaves.translate(0, -1.75, 0).scale(0.6, 0.5, 0.6);
    // Nothing leafy in front of a sign.
    const open = (p) => !keepClear.some(([at, side, reach]) => Math.sign(p.x - roadX(p.z)) === side && p.z < at + reach && p.z > at - 6 && Math.abs(p.x - roadX(p.z)) < 40);
    plant(bush, leafy, low(plain ? 120 : 420, 57, 8.5, 60, 0.4, 1.15).filter(open), green);
    return group;
}
