// Trees, shrubs and grass. Branches are grown by a small set of rules and leaves are pictures of
// small twigs on many cards, painted here, so no two kinds look alike and nothing is downloaded.
import {
    BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HalfFloatType, HemisphereLight,
    IcosahedronGeometry, InstancedMesh, LinearMipmapLinearFilter, Matrix4, Mesh, MeshLambertMaterial, MeshStandardMaterial, NoToneMapping,
    OrthographicCamera, Quaternion, Scene, SRGBColorSpace, Vector3, WebGLRenderTarget,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { forest, height, lakeAt, mix, roadX, seeded } from './land.js';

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

const blades = (bloom) => picture(512, (pen, s) => {
    const random = seeded(77);
    for (let i = 0; i < 120; i++) {
        const x = s * (0.12 + random() * 0.76);
        const tall = s * (0.35 + random() * 0.6) * (1 - Math.abs(x / s - 0.5));
        const lean = (random() - 0.5) * 210;
        pen.fillStyle = `hsl(${42 + random() * 30} ${18 + random() * 16}% ${26 + random() * 28}%)`;
        pen.beginPath(); pen.moveTo(x - 2.4, s); pen.quadraticCurveTo(x, s - tall * 0.6, x + lean, s - tall); pen.quadraticCurveTo(x + 4, s - tall * 0.5, x + 2.4, s); pen.fill();
        if (bloom && i % 4 === 0) {
            const [fx, fy] = [x + lean, s - tall];
            pen.fillStyle = ['#f4f1e4', '#f0c419', '#f4f1e4', '#a98fd0'][(i / 4) % 4];
            for (let k = 0; k < 6; k++) { pen.beginPath(); pen.ellipse(fx + Math.cos(k * 1.05) * 7, fy + 10 + Math.sin(k * 1.05) * 6, 6, 4.6, k * 1.05, 0, 7); pen.fill(); }
            pen.fillStyle = '#c98a12'; pen.beginPath(); pen.arc(fx, fy + 10, 4, 0, 7); pen.fill();
        }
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

/** Boulders: a ball pushed in and out, so no side repeats. */
function boulder(seed) {
    const random = seeded(seed);
    const g = new IcosahedronGeometry(1, 3);
    const p = g.attributes.position;
    const cuts = Array.from({ length: 9 }, () => [new Vector3(random() - 0.5, random() - 0.35, random() - 0.5).normalize(), 0.55 + random() * 0.35]);
    const v = new Vector3();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        for (const [n, d] of cuts) { const over = v.dot(n) - d; if (over > 0) v.addScaledVector(n, -over * 0.92); }
        p.setXYZ(i, v.x * 1.15, v.y * 0.75, v.z);
    }
    g.computeVertexNormals();
    return g;
}

/** Photographs a grown tree from the side, so a whole forest can be made of pictures of it. */
function portrait(gl, { wood, leaves }, tall, map, leaf) {
    const target = new WebGLRenderTarget(256, 512, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, anisotropy: 4 });
    const scene = new Scene();
    const sunny = new DirectionalLight(0xffffff, 1.7);
    sunny.position.set(0.6, 1, 0.8);
    scene.add(new Mesh(wood, new MeshLambertMaterial({ color: 0x4a3f34 })), new Mesh(leaves, new MeshLambertMaterial({ map, color: leaf, alphaTest: 0.3, side: DoubleSide })), sunny, new HemisphereLight(0xffffff, 0x50583c, 1.9));
    const wide = tall / 4;
    const camera = new OrthographicCamera(-wide, wide, tall, 0, 0.1, 40);
    camera.position.set(0, 0, 20);
    const [mapping, was, colour, clear] = [gl.toneMapping, gl.getRenderTarget(), gl.getClearColor(new Color()), gl.getClearAlpha()];
    gl.toneMapping = NoToneMapping;
    gl.setRenderTarget(target);
    gl.setClearColor(0x1c2a14, 0);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(was);
    gl.setClearColor(colour, clear);
    gl.toneMapping = mapping;
    return target;
}

export function plants(plain, keepClear, gl) {
    const group = new Group();
    // Light passes through a leaf, so its back is not treated as facing away.
    const soft = (material) => {
        material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;');
        };
        return material;
    };
    const leaf = (map, more) => soft(new MeshStandardMaterial({ map, alphaTest: 0.3, side: DoubleSide, roughness: 0.88, envMapIntensity: 0.4, ...more }));
    const bark = new MeshStandardMaterial({ color: 0x51463b, roughness: 0.95 });
    const [leafMap, needleMap] = [twig(5, false), twig(8, true)];
    const [leafy, needles, grass, flowers] = [leaf(leafMap), leaf(needleMap), leaf(blades()), leaf(blades(true))];

    // Sort: spruce and fir nearly everywhere, now and then a maple. Forest thickens up the slopes; the meadow keeps single trees.
    const random = seeded(7);
    const clear = (x, z, reach = 0) => keepClear.every(([at, side, wide]) => { const off = (x - roadX(z)) * side; return !(off > 0 && off < 46 && z < at + wide + reach && z > at - 14 - reach); });
    const spots = [];
    const count = plain ? 1500 : 4600;
    for (let tries = 0; spots.length < count && tries < count * 12; tries++) {
        const z = mix(80, -1370, random());
        const side = random() < 0.5 ? -1 : 1;
        const off = 15 + random() ** 1.15 * 325;
        const x = roadX(z) + side * off;
        const thick = forest(x, z);
        if (random() > thick * 0.96 + (off > 26 && height(x, z) > lakeAt(x, z) + 0.6 ? 0.016 : 0)) continue;
        if (!clear(x, z)) continue;
        // Young trees at the edge of a wood, old ones inside it.
        const k = mix(0.75, 2.5, random() ** 1.3) * mix(0.72, 1.12, thick) * (off < 40 ? 0.8 : 1);
        spots.push({ x, z, k, off, turn: random() * 6, stretch: 0.88 + random() * 0.34, pine: random() > 0.09, kind: spots.length });
    }

    const [m, q, s, v, tint] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3(), new Color()];
    const vary = seeded(23);
    // Planted in stretches along the road, so only the stretches in view are drawn.
    const STRETCH = 170;
    const plant = (geometry, material, list, colour, sink = 0.12) => {
        const stretches = new Map();
        for (const p of list) { const at = Math.floor(p.z / STRETCH); stretches.set(at, stretches.get(at) ?? []); stretches.get(at).push(p); }
        for (const part of stretches.values()) {
            const mesh = new InstancedMesh(geometry, material, part.length);
            part.forEach((p, i) => {
                mesh.setMatrixAt(i, m.compose(v.set(p.x, height(p.x, p.z) - sink, p.z), q.setFromAxisAngle(UP, p.turn), s.set(p.k, p.k * p.stretch, p.k)));
                if (colour) mesh.setColorAt(i, colour(tint));
            });
            mesh.computeBoundingSphere();
            group.add(mesh);
        }
    };
    const spruce = (c) => c.setHSL(0.2 + vary() * 0.08, 0.34 + vary() * 0.2, 0.3 + vary() * 0.14);
    const maple = (c) => c.setHSL(0.22 + vary() * 0.06, 0.34 + vary() * 0.2, 0.29 + vary() * 0.13);
    const shadeOf = (c) => c.setHSL(0.16 + vary() * 0.12, vary() * 0.16, 0.6 + vary() * 0.36);
    // Close to the road trees are grown branch by branch; the forest behind is pictures of the same trees.
    const NEAR = plain ? 0 : 62;
    const kinds = plain ? 2 : 4;
    for (let kind = 0; kind < kinds; kind++) {
        for (const [isPine, make, map, material, colour, tall] of [[false, broadleaf, leafMap, leafy, maple, 6], [true, pine, needleMap, needles, spruce, 6.6]]) {
            const list = spots.filter((p) => p.pine === isPine && p.kind % kinds === kind);
            if (!list.length) continue;
            const { wood, leaves } = make(31 + kind * 17 + (isPine ? 5 : 0), plain);
            const near = list.filter((p) => p.off < NEAR);
            const target = portrait(gl, { wood, leaves }, tall, map, isPine ? 0x66794a : 0x788f4c);
            if (near.length) { plant(wood, bark, near); plant(leaves, material, near, colour); }
            const sheets = [0, 1, 2].map((i) => ({ at: new Vector3(0, tall / 2, 0), x: new Vector3(Math.cos(i * 1.047), 0, Math.sin(i * 1.047)).multiplyScalar(tall / 4), y: new Vector3(0, tall / 2, 0) }));
            plant(cards(sheets, new Vector3(0, -tall * 0.4, 0)), leaf(target.texture, { alphaTest: 0.38, envMapIntensity: 0.25 }), list.filter((p) => p.off >= NEAR), shadeOf);
        }
    }

    // Low growth along the verge: thick at the edge of the gravel, thinning out up the slope.
    const low = (n, seed, near, far, small, large, power = 2.1) => {
        const r = seeded(seed);
        return Array.from({ length: n }, () => {
            const z = mix(84, -1090, r());
            const x = roadX(z) + (r() < 0.5 ? -1 : 1) * (near + r() ** power * far);
            const k = mix(small, large, r() ** 2);
            return { x, z, k, turn: r() * 6, stretch: 0.7 + r() * 0.6 };
        }).filter((p) => height(p.x, p.z) > lakeAt(p.x, p.z) + 0.25);
    };
    const lush = (c) => c.setHSL(0.19 + vary() * 0.08, 0.36 + vary() * 0.25, 0.5 + vary() * 0.28);
    plant(tuft(), grass, low(plain ? 4200 : 30000, 91, 5.6, 34, 0.12, 0.46, 1.7), lush);
    plant(tuft(), flowers, low(plain ? 500 : 2600, 17, 6.2, 34, 0.22, 0.5, 1.5), (c) => c.setHSL(0.17, 0.1, 0.8 + vary() * 0.2));
    const bush = broadleaf(211, true).leaves.translate(0, -1.75, 0).scale(0.6, 0.5, 0.6);
    // Nothing leafy in front of a sign.
    plant(bush, leafy, low(plain ? 140 : 520, 57, 9.5, 90, 0.3, 1.0, 1.4).filter((p) => clear(p.x, p.z)), maple);

    // Boulders in the grass and along the water.
    const stone = new MeshStandardMaterial({ color: 0x6d6b65, roughness: 0.95, envMapIntensity: 0.5 });
    const rocks = low(plain ? 160 : 700, 301, 7.5, 130, 0.07, 0.95, 1.1).filter((p) => clear(p.x, p.z) || p.k < 0.3);
    for (const [i, seed] of [3, 8, 21].entries()) plant(boulder(seed), stone, rocks.filter((_, j) => j % 3 === i), (c) => c.setHSL(0.1, 0.06, 0.6 + vary() * 0.4), 0.12);

    return {
        group,
        shade: spots.map((p) => ({ x: p.x, z: p.z, tall: p.k * p.stretch * 5.6, wide: p.k * (p.pine ? 1.25 : 1.7) })),
    };
}
