// Joins the parts of the plan into one mesh per material, always in the same order.
import { BufferAttribute, BufferGeometry } from 'three';
import { build } from './plan.js';

export const FLOOR = { w: 1536, h: 768 };
export const GRID = { w: 25, h: 13 };

export async function assemble() {
    const plan = await build();
    let start = 0;
    let since = performance.now();
    const meshes = [];
    for (const [material, parts] of plan.parts) {
        if (performance.now() - since > 8) {
            await new Promise((next) => { setTimeout(next); });
            since = performance.now();
        }
        let points = 0;
        let corners = 0;
        for (const part of parts) {
            points += part.attributes.position.count;
            corners += part.index ? part.index.count : part.attributes.position.count;
        }
        const position = new Float32Array(points * 3);
        const normal = new Float32Array(points * 3);
        const uv = new Float32Array(points * 2);
        const index = new Uint32Array(corners);
        let p = 0;
        let c = 0;
        for (const part of parts) {
            const n = part.attributes.position.count;
            position.set(part.attributes.position.array, p * 3);
            normal.set(part.attributes.normal.array, p * 3);
            uv.set(part.attributes.uv.array, p * 2);
            if (part.index) for (let i = 0; i < part.index.count; i++) index[c++] = part.index.array[i] + p;
            else for (let i = 0; i < n; i++) index[c++] = i + p;
            p += n;
            part.dispose();
        }
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new BufferAttribute(position, 3));
        geometry.setAttribute('normal', new BufferAttribute(normal, 3));
        geometry.setAttribute('uv', new BufferAttribute(uv, 2));
        geometry.setIndex(new BufferAttribute(index, 1));
        const mesh = { material, geometry, start, count: points };
        start += points;
        meshes.push(mesh);
    }
    return { ...plan, parts: null, meshes, points: start };
}
