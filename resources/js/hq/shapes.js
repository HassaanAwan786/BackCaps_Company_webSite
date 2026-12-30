// Geometry helpers. They run in the browser and in the light baker, and always produce
// the same vertices in the same order, because the baked light is stored per vertex.
import { BufferAttribute, BufferGeometry, Euler, Matrix4, Quaternion, Vector3 } from 'three';

export function random(seed) {
    let a = seed;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Rows of positions along one side: tight at the rounded edge, then no wider than `step`.
function marks(half, r, step) {
    const inner = half - r;
    const count = Math.max(1, Math.ceil((inner * 2) / step));
    const list = r ? [-half] : [];
    for (let i = 0; i <= count; i++) list.push(-inner + (inner * 2 * i) / count);
    if (r) list.push(half);
    return list;
}

/** A box with softly rounded edges, enough points to hold baked light, and UVs in metres. */
export function box(w, h, d, { r = 0.006, step = 0.4, skip = '' } = {}) {
    const half = [w / 2, h / 2, d / 2];
    const small = Math.min(w, h, d);
    r = small < 0.012 ? 0 : Math.min(r, small / 2.6);
    const rows = half.map((x) => marks(x, r, step));
    const position = [];
    const normal = [];
    const uv = [];
    const index = [];
    // face name, fixed axis, sign, the two running axes
    const faces = [['x+', 0, 1, 2, 1], ['x-', 0, -1, 2, 1], ['y+', 1, 1, 0, 2], ['y-', 1, -1, 0, 2], ['z+', 2, 1, 0, 1], ['z-', 2, -1, 0, 1]];
    const long = half.indexOf(Math.max(...half));
    for (const [name, axis, sign, a, b] of faces) {
        if (skip.includes(name)) continue;
        const start = position.length / 3;
        for (const q of rows[b]) {
            for (const p of rows[a]) {
                const at = [0, 0, 0];
                at[axis] = sign * half[axis];
                at[a] = p;
                at[b] = q;
                const n = [0, 0, 0];
                if (r) {
                    const inner = at.map((x, i) => Math.max(-half[i] + r, Math.min(half[i] - r, x)));
                    const v = at.map((x, i) => x - inner[i]);
                    const l = Math.hypot(...v) || 1;
                    for (let i = 0; i < 3; i++) {
                        n[i] = v[i] / l;
                        at[i] = inner[i] + n[i] * r;
                    }
                } else {
                    n[axis] = sign;
                }
                position.push(...at);
                normal.push(...n);
                // Grain runs along the longest side.
                uv.push(...(b === long ? [q, p] : [p, q]));
            }
        }
        const across = rows[a].length;
        // Is a × b pointing out of the box?
        const flip = ((a === 2 && b === 1) || (a === 0 && b === 2)) === (sign > 0);
        for (let j = 0; j < rows[b].length - 1; j++) {
            for (let i = 0; i < across - 1; i++) {
                const k = start + j * across + i;
                const quad = [k, k + 1, k + across + 1, k, k + across + 1, k + across];
                index.push(...(flip ? [quad[0], quad[2], quad[1], quad[3], quad[5], quad[4]] : quad));
            }
        }
    }
    return make(position, normal, uv, index);
}

export function make(position, normal, uv, index) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    if (normal) g.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv ?? new Array((position.length / 3) * 2).fill(0)), 2));
    if (index) g.setIndex(index);
    if (!normal) g.computeVertexNormals();
    return g;
}

/** A flat grid facing up, for rugs and table tops of odd shape. */
export function disc(radius, height, segments = 48, rings = 4) {
    const position = [];
    const normal = [];
    const uv = [];
    const index = [];
    for (let j = 0; j <= rings; j++) {
        for (let i = 0; i <= segments; i++) {
            const a = (i / segments) * Math.PI * 2;
            const q = (j / rings) * radius;
            position.push(Math.cos(a) * q, height, Math.sin(a) * q);
            normal.push(0, 1, 0);
            uv.push(Math.cos(a) * q, Math.sin(a) * q);
            if (j < rings && i < segments) {
                const k = j * (segments + 1) + i;
                index.push(k, k + 1, k + segments + 2, k, k + segments + 2, k + segments + 1);
            }
        }
    }
    return make(position, normal, uv, index);
}

const [q, one, p, m] = [new Quaternion(), new Vector3(1, 1, 1), new Vector3(), new Matrix4()];
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new Matrix4().compose(
    p.set(x, y, z), q.setFromEuler(new Euler(rx, ry, rz, 'YXZ')), one.clone().multiplyScalar(s),
);

/** Collects parts by material. Everything of one material becomes one mesh. */
export class Kit {
    constructor() {
        this.parts = new Map();
        this.stack = [new Matrix4()];
        this.spots = {};
    }

    in(matrix, build) {
        this.stack.push(m.copy(this.stack.at(-1)).multiply(matrix).clone());
        build();
        this.stack.pop();
    }

    add(material, geometry, matrix) {
        const g = geometry.clone();
        const world = this.stack.at(-1).clone();
        if (matrix) world.multiply(matrix);
        g.applyMatrix4(world);
        if (!this.parts.has(material)) this.parts.set(material, []);
        this.parts.get(material).push(g);
    }

    /** Remember where something ended up, for things that move or light up later. */
    mark(name, matrix = new Matrix4()) {
        this.spots[name] = this.stack.at(-1).clone().multiply(matrix);
    }
}
