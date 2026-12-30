// A small delivery robot carries the folder between stations. It drives along the
// walkway, slows before it turns, and draws a line of light to where it is going.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CylinderGeometry, Group, Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { at, box } from './shapes.js';
import { dress } from './surfaces.js';

// Where it can stop, and the way there from the walkway (z = -0.5).
export const STOPS = {
    reception: { p: [8.45, 0.35], via: [] },
    intake: { p: [-2.95, 0.72], via: [] },
    scheduling: { p: [-0.3, 0.72], via: [] },
    research: { p: [3.9, 0.72], via: [] },
    servers: { p: [4.6, -1.65], via: [] },
    director: { p: [-7.4, -1.6], via: [] },
    review: { p: [1.12, -4.1], via: [[0.68, -1.2], [0.68, -3.1]] },
};
const LANE = -0.5;

export function createCourier(shared, light, sample) {
    const group = new Group();
    const own = { uBakeUp: { value: new Vector3(0.5, 0.5, 0.5) }, uBakeSide: { value: new Vector3(0.4, 0.4, 0.4) } };
    const paint = (def) => dress({ ...def, own }, shared, light, 'mover');
    const solid = (parts, material) => {
        const g = mergeGeometries(parts.map(([geometry, matrix]) => {
            const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone();
            return flat.applyMatrix4(matrix ?? new Matrix4());
        }));
        g.setAttribute('open', new BufferAttribute(new Float32Array(g.attributes.position.count).fill(0.9), 1));
        const mesh = new Mesh(g, material);
        mesh.castShadow = true;
        return mesh;
    };
    const body = new Group();
    group.add(body);
    body.add(solid([
        [box(0.44, 0.34, 0.56, { r: 0.07, step: 0.1 }), at(0, 0.27, 0)],
        [box(0.4, 0.3, 0.05, { r: 0.02 }), at(0, 0.58, -0.22)],
        [box(0.48, 0.03, 0.6, { r: 0.014 }), at(0, 0.755, 0)],
        [box(0.48, 0.05, 0.02, { r: 0.008 }), at(0, 0.785, -0.29)],
        [box(0.02, 0.05, 0.6, { r: 0.008 }), at(-0.23, 0.785, 0)],
        [box(0.02, 0.05, 0.6, { r: 0.008 }), at(0.23, 0.785, 0)],
    ], paint({ color: 0xeef1f5, roughness: 0.3 })));
    body.add(solid([
        [box(0.446, 0.07, 0.566, { r: 0.034, step: 0.1 }), at(0, 0.33, 0)],
        [box(0.4, 0.05, 0.5, { r: 0.02 }), at(0, 0.085, 0)],
        [new CylinderGeometry(0.05, 0.05, 0.03, 28), at(0, 0.45, 0.24)],
        [box(0.44, 0.004, 0.56, { r: 0 }), at(0, 0.773, 0)],
    ], paint({ color: 0x141a22, roughness: 0.34 })));
    const strip = solid([[box(0.3, 0.012, 0.006, { r: 0 }), at(0, 0.33, 0.284)], [box(0.12, 0.012, 0.006, { r: 0 }), at(0, 0.33, -0.284)]], paint({ glow: [0.25, 0.62, 1.6] }));
    body.add(strip);
    const wheels = [[-0.19, 0.14], [0.19, 0.14], [-0.19, -0.16], [0.19, -0.16]].map(([x, z]) => {
        const wheel = solid([[new CylinderGeometry(0.062, 0.062, 0.035, 26).rotateZ(Math.PI / 2)], [box(0.038, 0.014, 0.1), at(0, 0, 0)]], paint({ color: 0x22272e, roughness: 0.7 }));
        wheel.position.set(x, 0.062, z);
        body.add(wheel);
        return wheel;
    });

    // The folder: closed on the way, open at the review table.
    const folder = new Group();
    const cloth = paint({ color: 0x1f5be0, roughness: 0.5 });
    folder.add(solid([[box(0.34, 0.006, 0.25, { r: 0.002 }), at(0, 0.004, 0)]], cloth));
    const sheet = solid([[box(0.3, 0.003, 0.22, { r: 0 }), at(0, 0.0085, 0)]], paint({ color: 0xf7f7f4, roughness: 0.95 }));
    const ink = solid([...[[-0.05, -0.078, 0.16, 0.009], [-0.01, -0.048, 0.24, 0.005], [-0.02, -0.03, 0.22, 0.005], [-0.045, -0.012, 0.17, 0.005], [0.06, 0.078, 0.14, 0.003]].map(([x, z, w, d]) => [box(w, 0.0008, d, { r: 0 }), at(x, 0.0104, z)])], paint({ color: 0x33415c, roughness: 1 }));
    const seal = solid([[new CylinderGeometry(0.02, 0.02, 0.002, 28), at(0.085, 0.0112, 0.05)]], paint({ color: 0x1fa874, roughness: 0.5 }));
    folder.add(sheet, ink, seal);
    const cover = new Group();
    cover.position.set(-0.17, 0.012, 0);
    cover.add(solid([[box(0.34, 0.005, 0.25, { r: 0.002 }), at(0.17, 0, 0)]], cloth), solid([[box(0.1, 0.0015, 0.034, { r: 0 }), at(0.25, 0.0034, -0.075)]], paint({ color: 0xf7f7f4, roughness: 0.95 })));
    folder.add(cover);
    group.add(folder);

    const shade = new Mesh(new PlaneGeometry(0.95, 1.1).rotateX(-Math.PI / 2), new ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: {},
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'varying vec2 vUv; void main(){ vec2 q = max(abs(vUv * vec2(.95, 1.1)) - vec2(.16, .22), 0.); float a = exp(-dot(q, q) * 26.); gl_FragColor = vec4(0., 0., .01, a * .62); }',
    }));
    shade.position.y = 0.0062;
    shade.renderOrder = 1;
    body.add(shade);

    // A line of light in the floor shows where the work is going.
    const CAP = 220;
    const ribbon = new BufferGeometry();
    ribbon.setAttribute('position', new BufferAttribute(new Float32Array(CAP * 6), 3));
    ribbon.setAttribute('aAlong', new BufferAttribute(new Float32Array(CAP * 4), 2));
    const index = [];
    for (let i = 0; i < CAP - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    ribbon.setIndex(index);
    const trail = { uFrom: { value: 0 }, uTo: { value: 0 }, uLength: { value: 1 }, uTrail: { value: 0 } };
    const line = new Mesh(ribbon, new ShaderMaterial({
        transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...shared, ...trail },
        vertexShader: 'attribute vec2 aAlong; varying vec2 vA; void main(){ vA = aAlong; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
        fragmentShader: 'uniform float uTime, uFrom, uTo, uTrail, uEvening; varying vec2 vA; void main(){ if (vA.x < uFrom || vA.x > uTo) discard; float core = exp(-vA.y * vA.y * 26.) + exp(-vA.y * vA.y * 3.) * .22; float run = .55 + .45 * smoothstep(.55, 1., fract(vA.x * .9 - uTime * .9)); gl_FragColor = vec4(vec3(.16, .46, 1.35) * core * run * uTrail * mix(.7, 1., uEvening) * smoothstep(0., .5, uTo - vA.x + .1), 1.); }',
    }));
    line.frustumCulled = false;
    line.renderOrder = 2;

    let path = [];
    let lengths = [];
    let total = 0;
    let gone = 0;
    let speed = 0;
    let arrive = null;
    let here = 'reception';
    let heading = Math.PI / 2;
    const place = new Vector2(...STOPS.reception.p);
    const state = { open: 0, openTo: 0, lift: 0, seal: 0, held: true, spot: null, spin: 0, blink: 0 };
    seal.scale.setScalar(0.001);
    const parked = new Vector3();

    function route(to) {
        const points = [place.clone()];
        const back = [...STOPS[here].via].reverse();
        for (const p of back) points.push(new Vector2(...p));
        const from = points.at(-1);
        const goal = STOPS[to];
        const first = goal.via[0] ?? goal.p;
        if (Math.abs(from.x - first[0]) > 0.3) points.push(new Vector2(from.x, LANE), new Vector2(first[0], LANE));
        for (const p of goal.via) points.push(new Vector2(...p));
        points.push(new Vector2(...goal.p));
        // Round the corners.
        const smooth = [points[0]];
        for (let i = 1; i < points.length - 1; i++) {
            const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
            const r = Math.min(0.5, a.distanceTo(b) / 2, b.distanceTo(c) / 2);
            if (r < 0.02) continue;
            const p = b.clone().add(a.clone().sub(b).setLength(r));
            const q = b.clone().add(c.clone().sub(b).setLength(r));
            for (let t = 0; t <= 8; t++) {
                const k = t / 8;
                smooth.push(p.clone().multiplyScalar((1 - k) ** 2).add(b.clone().multiplyScalar(2 * k * (1 - k))).add(q.clone().multiplyScalar(k * k)));
            }
        }
        smooth.push(points.at(-1));
        return smooth.filter((p, i) => !i || p.distanceTo(smooth[i - 1]) > 0.004);
    }
    const along = (s) => {
        let i = 0;
        while (i < lengths.length - 2 && lengths[i + 1] < s) i++;
        const span = lengths[i + 1] - lengths[i] || 1;
        const k = Math.min(1, Math.max(0, (s - lengths[i]) / span));
        return { p: path[i].clone().lerp(path[i + 1], k), a: Math.atan2(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y) };
    };

    function go(to, { instant = false } = {}) {
        arrive?.(false);
        arrive = null;
        if (to === here && total === gone) return Promise.resolve(true);
        path = route(to);
        here = to;
        if (path.length < 2) {
            gone = total = 0;
            return Promise.resolve(true);
        }
        lengths = [0];
        for (let i = 1; i < path.length; i++) lengths.push(lengths[i - 1] + path[i].distanceTo(path[i - 1]));
        total = lengths.at(-1);
        gone = 0;
        speed = 0;
        const pos = ribbon.attributes.position;
        const info = ribbon.attributes.aAlong;
        for (let i = 0; i < CAP; i++) {
            const s = (i / (CAP - 1)) * total;
            const { p, a } = along(s);
            for (const [j, side] of [[0, -1], [1, 1]]) {
                pos.setXYZ(i * 2 + j, p.x + Math.cos(a) * side * 0.07, 0.0065, p.y - Math.sin(a) * side * 0.07);
                info.setXY(i * 2 + j, s, side);
            }
        }
        pos.needsUpdate = info.needsUpdate = true;
        trail.uTo.value = 0;
        if (instant) {
            gone = total;
            place.copy(path.at(-1));
            return Promise.resolve(true);
        }
        return new Promise((done) => { arrive = done; });
    }

    const up = new Vector3();
    const side = new Vector3();
    const target = new Vector3();
    function update(dt, time) {
        const driving = gone < total;
        if (driving) {
            const left = total - gone;
            const ahead = along(Math.min(total, gone + 0.35)).a;
            const turn = Math.abs(Math.atan2(Math.sin(ahead - heading), Math.cos(ahead - heading)));
            const want = Math.min(2.1, 0.25 + left * 1.7) * (1 - Math.min(0.72, turn * 0.7));
            speed += (want - speed) * Math.min(1, dt * 3.2);
            gone = Math.min(total, gone + speed * dt);
            const now = along(gone);
            place.copy(now.p);
            heading += Math.atan2(Math.sin(now.a - heading), Math.cos(now.a - heading)) * Math.min(1, dt * 7);
            trail.uTo.value = Math.min(total, trail.uTo.value + dt * 9);
            if (gone >= total - 0.002) {
                gone = total;
                speed = 0;
                const done = arrive;
                arrive = null;
                done?.(true);
            }
        }
        trail.uFrom.value = gone;
        trail.uTrail.value += ((driving ? 1 : 0) - trail.uTrail.value) * Math.min(1, dt * 4);
        state.spin += speed * dt / 0.062;
        for (const wheel of wheels) wheel.rotation.x = state.spin;
        body.position.set(place.x, 0, place.y);
        body.rotation.y = heading;
        body.rotation.x = -speed * 0.004;

        // The folder rides on the tray, or lies where it was put down.
        if (state.held) target.set(place.x, 0.776, place.y);
        else target.copy(state.spot);
        const d = parked.distanceTo(target);
        if (state.held && d < 0.25) parked.copy(target);
        else parked.lerp(target, Math.min(1, dt * 4.2));
        folder.position.copy(parked);
        folder.position.y += state.held && d < 0.25 ? 0 : Math.min(0.24, d * 0.35);
        const face = state.held ? heading + Math.PI / 2 : state.turn ?? 0;
        folder.rotation.y += Math.atan2(Math.sin(face - folder.rotation.y), Math.cos(face - folder.rotation.y)) * Math.min(1, dt * 6);
        state.open += (state.openTo - state.open) * Math.min(1, dt * 4);
        cover.rotation.z = state.open * 3.06;
        state.sealNow = (state.sealNow ?? 0) + (state.seal - (state.sealNow ?? 0)) * Math.min(1, dt * 9);
        seal.scale.setScalar(Math.max(0.001, state.sealNow));
        strip.material.userData.own.uGlow.value.setScalar(1).multiply(target.set(0.25, 0.62, 1.6)).multiplyScalar(0.75 + 0.45 * Math.sin(time * (driving ? 7 : 2)));
        sample(place.x, place.y, up, side);
        own.uBakeUp.value.copy(up);
        own.uBakeSide.value.copy(side);
        return driving;
    }
    parked.set(place.x, 0.776, place.y);

    return {
        group, line, go, update,
        position: (v) => v.set(place.x, 0.6, place.y),
        folderAt: (v) => v.copy(folder.position),
        put(spot, turn = 0) { Object.assign(state, { held: false, spot, turn }); },
        take() { state.held = true; state.openTo = 0; state.seal = 0; },
        open(on) { state.openTo = on ? 1 : 0; },
        approve(on) { state.seal = on ? 1 : 0; },
        get at() { return here; },
        get driving() { return gone < total; },
    };
}
