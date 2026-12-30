// What the windows look out on: sky, towers, traffic and rain. All of it lives outside the glass.
import {
    AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, LineSegments, Matrix4, Mesh, PlaneGeometry, Points, ShaderMaterial, SphereGeometry,
} from 'three';
import { random } from './shapes.js';

const SKY = /* glsl */`
    uniform float uEvening, uTime;
    vec3 skyAt(vec3 d) {
        float h = clamp(d.y, -.2, 1.);
        vec3 day = mix(vec3(.83, .9, .97), vec3(.24, .47, .83), pow(max(h, 0.), .55)) * 1.75;
        float west = pow(max(0., dot(normalize(vec3(d.x, 0., d.z)), normalize(vec3(.75, 0., 1.)))), 3.);
        vec3 dusk = mix(mix(vec3(.1, .17, .36), vec3(.95, .46, .26), west * .55), vec3(.016, .042, .125), smoothstep(-.02, .3, h)) * .66;
        return mix(day, dusk, uEvening);
    }`;

export function createCity(shared, { small }) {
    const group = new Group();
    const rnd = random(404);
    const uniforms = shared;

    const dome = new Mesh(new SphereGeometry(700, 32, 20), new ShaderMaterial({
        side: BackSide, depthWrite: false, uniforms,
        vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `${SKY} varying vec3 vD;
            float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }
            float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
            void main(){ vec3 d = normalize(vD); vec3 c = skyAt(d);
              if (d.y > .015) { vec2 p = d.xz / (d.y + .12) * 1.5 + uTime * .006; float n = vn(p) * .5 + vn(p * 2.1) * .28 + vn(p * 4.3) * .14; float k = smoothstep(.42, .8, n) * smoothstep(.015, .2, d.y);
                c = mix(c, mix(vec3(1.9), vec3(.11, .11, .19), uEvening), k * .6); }
              gl_FragColor = vec4(c, 1.); }`,
    }));
    dome.renderOrder = -2;
    group.add(dome);

    // Towers, thickest in the middle distance.
    const count = small ? 220 : 420;
    const towers = new InstancedMesh(new BoxGeometry(1, 1, 1), new ShaderMaterial({
        uniforms,
        vertexShader: `attribute vec4 aSize; varying vec3 vP; varying vec3 vN; varying vec4 vS; varying float vFar;
            void main(){ vec4 w = instanceMatrix * vec4(position, 1.); vP = position * aSize.xyz; vN = normal; vS = aSize; vec4 v = modelViewMatrix * w; vFar = -v.z; gl_Position = projectionMatrix * v; }`,
        fragmentShader: `${SKY} varying vec3 vP; varying vec3 vN; varying vec4 vS; varying float vFar;
            float h3(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.54); }
            void main(){ vec2 q = abs(vN.x) > .5 ? vP.zy : vP.xy; float roof = step(.5, abs(vN.y));
              vec2 cell = vec2(2.6 + vS.w * 1.6, 3.4); vec2 id = floor(q / cell), f = fract(q / cell);
              float aa = clamp(vFar * .0035, .02, .5); float win = smoothstep(.1 - aa * .2, .1 + aa, f.x) * smoothstep(.1 - aa * .2, .1 + aa, 1. - f.x) * smoothstep(.2 - aa * .2, .2 + aa, f.y) * smoothstep(.12 - aa * .2, .12 + aa, 1. - f.y) * (1. - roof);
              float r = h3(vec3(id, vS.w * 91.)); float floorOn = h3(vec3(id.y, vS.w * 17., 4.));
              float on = step(.58 + .22 * vS.w, r * .65 + floorOn * .35);
              float side = abs(vN.x) > .5 ? .78 : 1.;
              vec3 wall = mix(vec3(.5, .54, .6), vec3(.68, .66, .63), vS.w) * side;
              vec3 day = mix(wall, vec3(.42, .56, .72) * (.75 + .5 * r) * side, win * .8) * 1.25;
              vec3 lit = mix(vec3(1., .7, .4), vec3(.78, .88, 1.), step(.62, h3(vec3(id.x, vS.w, id.y))));
              vec3 night = wall * vec3(.03, .042, .075) + win * on * lit * (.35 + .9 * r) * .85;
              vec3 c = mix(day, night, uEvening);
              float haze = 1. - exp(-vFar * mix(.0021, .0015, uEvening)); haze = clamp(haze, 0., .93);
              gl_FragColor = vec4(mix(c, mix(skyAt(normalize(vec3(.4, .02, 1.))), vec3(.05, .09, .2), uEvening * .8), haze), 1.); }`,
    }), count);
    const size = new Float32Array(count * 4);
    const matrix = new Matrix4();
    for (let i = 0; i < count; i++) {
        const far = 95 + rnd() ** 1.25 * 430;
        const x = (rnd() - 0.42) * (170 + far * 1.75);
        const w = 14 + rnd() * 22;
        const d = 14 + rnd() * 22;
        const top = -26 + rnd() ** 2.7 * (62 + far * 0.2);
        const h = top + 75;
        matrix.makeScale(w, h, d).setPosition(x, top - h / 2, far + d / 2);
        towers.setMatrixAt(i, matrix);
        size.set([w, h, d, rnd()], i * 4);
    }
    towers.geometry.setAttribute('aSize', new InstancedBufferAttribute(size, 4));
    towers.frustumCulled = false;
    group.add(towers);

    // Streets far below, with traffic that keeps moving.
    const cars = small ? 260 : 620;
    const road = new Float32Array(cars * 4);
    for (let i = 0; i < cars; i++) road.set([Math.floor(rnd() * 11), rnd(), 0.35 + rnd() * 0.65, rnd()], i * 4);
    const traffic = new BufferGeometry();
    traffic.setAttribute('position', new BufferAttribute(new Float32Array(cars * 3), 3));
    traffic.setAttribute('aRoad', new BufferAttribute(road, 4));
    const lights = new Points(traffic, new ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
        vertexShader: `attribute vec4 aRoad; uniform float uTime, uEvening, uPixel; varying vec3 vC;
            void main(){ float dir = aRoad.w > .5 ? 1. : -1.; float t = fract(aRoad.y + dir * uTime * .011 * aRoad.z); vec3 p; float far;
              if (aRoad.x < 6.) { far = 70. + aRoad.x * 46.; p = vec3((t - .42) * (200. + far * 1.7), -41., far + dir * 1.8); }
              else { p = vec3(-70. + (aRoad.x - 6.) * 52. + dir * 1.8, -41., 45. + t * 360.); }
              vC = (dir > 0. ? vec3(1., .86, .66) : vec3(1., .14, .08)) * mix(.0, 1.5, uEvening);
              vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uPixel * 420. / -v.z, 1.2, 9.); }`,
        fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vC * smoothstep(.5, .05, d), 1.); }',
    }));
    lights.name = 'traffic';
    lights.frustumCulled = false;
    group.add(lights);
    const ground = new Mesh(new PlaneGeometry(1600, 900).rotateX(-Math.PI / 2), new ShaderMaterial({
        uniforms,
        vertexShader: 'varying vec3 vP; varying float vFar; void main(){ vP = position; vec4 v = modelViewMatrix * vec4(position, 1.); vFar = -v.z; gl_Position = projectionMatrix * v; }',
        fragmentShader: `${SKY} varying vec3 vP; varying float vFar; void main(){ vec3 c = mix(vec3(.4, .43, .46), vec3(.018, .022, .04), uEvening); gl_FragColor = vec4(mix(c, skyAt(vec3(.4, .02, .9)), clamp(1. - exp(-vFar * .002), 0., .93)), 1.); }`,
    }));
    ground.position.set(0, -42.5, 460);
    group.add(ground);

    // Rain falls outside, never across the page.
    const drops = small ? 500 : 1500;
    const line = new Float32Array(drops * 6);
    const seed = new Float32Array(drops * 8);
    for (let i = 0; i < drops; i++) {
        const s = [rnd(), rnd(), rnd(), rnd()];
        seed.set([...s, ...s], i * 8);
        line.set([0, 0, 0, 0, 1, 0], i * 6);
    }
    const fall = new BufferGeometry();
    fall.setAttribute('position', new BufferAttribute(line, 3));
    fall.setAttribute('aSeed', new BufferAttribute(seed, 4));
    const rain = new LineSegments(fall, new ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
        vertexShader: `attribute vec4 aSeed; uniform float uTime, uRain; varying float vA;
            void main(){ float far = 6.4 + aSeed.z * aSeed.z * 20.; float y = mix(9., -9., fract(aSeed.y + uTime * (.62 + aSeed.w * .25)));
              vec3 p = vec3((aSeed.x - .5) * 46. + position.y * .035, y + position.y * (.34 + aSeed.w * .3), far); vA = uRain * (.22 - aSeed.z * .13) * (1. - position.y * .75); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
        fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(vec3(.62, .74, .95) * vA, 1.); }',
    }));
    rain.frustumCulled = false;
    group.add(rain);

    // Drops that sit and run on the outside of the panes.
    const panes = new Mesh(new PlaneGeometry(24, 3.1), new ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, side: DoubleSide,
        vertexShader: 'varying vec2 vP; varying vec3 vW; void main(){ vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `${SKY} uniform float uRain; varying vec2 vP; varying vec3 vW;
            vec3 h33(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .103, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
            vec3 drop(vec2 p, float s, float run){ p *= s; float col = floor(p.x); p.y += run * uTime * (.25 + h33(vec2(col, 3.)).x * .9) * s * .12; vec2 i = floor(p), f = fract(p) - .5; vec3 r = h33(i); f -= (r.xy - .5) * .6; f.y *= mix(1., .62, run); float rad = .06 + r.z * .2; float d = length(f); float on = step(.52, r.x); return vec3(f / rad, smoothstep(rad, rad * .72, d) * on); }
            void main(){ vec3 a = drop(vP, 13., 0.), b = drop(vP + 7.3, 5.5, 1.), c = drop(vP + 3.1, 27., 0.); vec3 k = b.z > .01 ? b : (a.z > .01 ? a : c);
              vec3 v = normalize(vW - cameraPosition); float fres = pow(1. - abs(v.z), 4.);
              vec3 sheen = mix(vec3(1.), vec3(.5, .55, .7), uEvening) * fres * .1;
              // Each drop shows the view behind it upside down, with one bright edge.
              vec3 inside = skyAt(normalize(vec3(v.x + k.x * .5, .1 - k.y * .55, 1.))) * mix(.9, 1.7, uEvening) + pow(max(0., dot(normalize(vec3(k.xy, .8)), normalize(vec3(-.5, .75, .5)))), 14.) * .8;
              float w = k.z * uRain * smoothstep(17., 5., length(vW - cameraPosition)); gl_FragColor = vec4(mix(sheen, inside, w), max(w * .85, fres * .14 + .015)); }`,
    }));
    panes.position.set(0, 1.78, 6.1);
    panes.renderOrder = 4;
    group.add(panes);
    return group;
}

/** Fine dust, brighter where lamps and sun reach it. */
export function createDust(shared, count) {
    const rnd = random(5150);
    const position = new Float32Array(count * 3);
    const seed = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
        position.set([(rnd() - 0.5) * 24, 0.2 + rnd() * 2.9, -2 + rnd() * 7.8], i * 3);
        seed.set([rnd(), rnd()], i * 2);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setAttribute('aSeed', new BufferAttribute(seed, 2));
    const points = new Points(g, new ShaderMaterial({
        uniforms: shared, transparent: true, depthWrite: false, blending: AdditiveBlending,
        vertexShader: `attribute vec2 aSeed; uniform float uTime, uEvening, uPixel; varying float vA; varying float vSoft;
            void main(){ vec3 p = position; float t = uTime * (.05 + aSeed.x * .06);
              p += vec3(sin(t + aSeed.y * 40.), sin(t * .8 + aSeed.x * 30.) * .6 + fract(aSeed.y + uTime * .004) * .4, cos(t * .9 + aSeed.x * 50.)) * .55;
              vec4 v = viewMatrix * vec4(p, 1.); float far = -v.z; gl_Position = projectionMatrix * v;
              float lamp = exp(-pow((p.z - 3.05) / .8, 2.)) * exp(-pow((p.y - 2.1) / .9, 2.)); float sun = smoothstep(0., 6., p.z) * smoothstep(3.2, .4, p.y - p.z * .25);
              vSoft = clamp(abs(far - 4.) / 4., 0., 1.); vA = mix(sun * .5, .1 + lamp * .55, uEvening) * (.35 + aSeed.x) * smoothstep(.35, 1.2, far) * (.55 + .45 * sin(uTime * (.4 + aSeed.y) + aSeed.x * 60.));
              gl_PointSize = clamp(uPixel * (5. + vSoft * 16.) * (.5 + aSeed.y) / max(far, .7), 1., 26. * uPixel); vA /= 1. + vSoft * 2.2; }`,
        fragmentShader: 'uniform float uEvening; varying float vA; varying float vSoft; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = mix(smoothstep(1., 0., d), smoothstep(1., .82, d) * .55, vSoft); gl_FragColor = vec4(mix(vec3(1., .95, .86), vec3(1., .8, .56), uEvening) * a * vA, 1.); }',
    }));
    points.frustumCulled = false;
    points.renderOrder = 6;
    return points;
}

/** Shafts of daylight, one per window bay. */
export function createShafts(shared, sun) {
    const length = 6.2;
    const g = new BufferGeometry();
    const position = [];
    const uv = [];
    const index = [];
    const d = sun.clone().multiplyScalar(-length / Math.abs(sun.z));
    for (let b = 0; b < 12; b++) for (let layer = 0; layer < 3; layer++) {
        const x = -11.92 + b * 2 + 0.32 + layer * 0.62;
        const k = position.length / 3;
        position.push(x, 0.25, 5.9, x, 3.25, 5.9, x + d.x, 0.25 + d.y, 5.9 + d.z, x + d.x, 3.25 + d.y, 5.9 + d.z);
        uv.push(0, 0, 0, 1, 1, 0, 1, 1);
        index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(index);
    const mesh = new Mesh(g, new ShaderMaterial({
        uniforms: shared, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
        vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform float uEvening, uTime; varying vec2 vUv; varying vec3 vW;
            void main(){ if (vW.y < .02) discard; float a = pow(1. - vUv.x, 1.6) * smoothstep(0., .2, vUv.x) * smoothstep(0., .18, vUv.y) * smoothstep(1., .75, vUv.y);
              a *= .8 + .2 * sin(vW.x * 5. + vW.y * 3. + uTime * .3); gl_FragColor = vec4(vec3(1., .9, .74) * a * .07 * (1. - uEvening), 1.); }`,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    return mesh;
}

