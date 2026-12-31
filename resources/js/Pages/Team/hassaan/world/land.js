// The land the road runs through: heights, ground, road, sky and what grows beside it.
// The road only ever runs towards -z, so every place on it is one number.
import {
    AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedMesh, Matrix4,
    Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Points, Quaternion, ShaderMaterial, SphereGeometry, Vector3,
} from 'three';
import { plants } from './plants.js';

export const START = 90;
export const END = -1080;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export const roadX = (z) => 34 * Math.sin(z * 0.0075) + 12 * Math.sin(z * 0.019 + 1.3);
export const roadY = (z) => 5 * Math.sin(z * 0.007) - z * 0.02;
/** The way the road faces at z, as a turn around the vertical axis. */
export const roadYaw = (z) => Math.atan2(-(roadX(z - 1) - roadX(z + 1)), 2);

/** The same numbers every time, so the land never changes between visits. */
export function seeded(seed) {
    return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [f, g] = [x - i, y - j];
    const [u, v] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)];
    return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const hills = (x, z) => noise(x * 0.011, z * 0.011) * 0.62 + noise(x * 0.029 + 9, z * 0.029) * 0.27 + noise(x * 0.08, z * 0.08 + 4) * 0.11;

/** Sharp crests with worn sides, the way old rock erodes. */
function crags(x, z) {
    let [sum, size, gain] = [0, 0.0085, 0.56];
    for (let i = 0; i < 5; i++) {
        const n = 1 - Math.abs(noise(x * size + i * 17, z * size - i * 9) * 2 - 1);
        sum += n * n * gain;
        size *= 2.03;
        gain *= 0.47;
    }
    return sum;
}

export function height(x, z) {
    const away = Math.abs(x - roadX(z));
    const rise = smooth(14, 130, away) * (hills(x, z) - 0.24) * 58;
    const rock = smooth(60, 230, away) * crags(x, z) * 34;
    // The Margalla Hills, where the road ends.
    const ridge = smooth(1090, 1300, -z) * (30 + 60 * hills(x * 0.8 + 40, z * 1.4) + 78 * crags(x * 0.7, z * 0.9));
    return roadY(z) - 0.3 + rise + rock + ridge;
}

const SHARED = /* glsl */`
    uniform vec3 uFog; uniform float uDensity;
    vec3 haze(vec3 c, float depth) { float f = 1. - exp(-uDensity * uDensity * depth * depth); return mix(c, uFog, f); }
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
`;
// Headlights on low beam: a bright pool with a soft top edge, falling off with distance. uTruck is x, z, heading, strength.
const BEAM = /* glsl */`
    uniform vec4 uTruck;
    vec2 truckSpace(vec2 p) { vec2 to = p - uTruck.xy, dir = vec2(sin(uTruck.z), -cos(uTruck.z)); return vec2(dot(to, dir), dot(to, vec2(-dir.y, dir.x))); }
    float headlights(vec2 t) {
        float d = t.x - 4.; if (d < 0.) return 0.;
        float l = 0.;
        for (int i = 0; i < 2; i++) { float side = t.y - (i == 0 ? -1. : 1.); l += exp(-pow(side / (.7 + d * .3), 2.) * 1.4); }
        return l * smoothstep(0., 5., d) * (.85 * exp(-d * .045) + .3 * exp(-d * .014)) * uTruck.w;
    }
    float taillights(vec2 t) {
        float l = 0.;
        for (int i = 0; i < 2; i++) { vec2 v = vec2(t.x + 4.15, t.y - (i == 0 ? -.95 : .95)); l += 1. / (1. + dot(v, v) * 1.5); }
        return l * smoothstep(-2.9, -4.6, t.x) * uTruck.w;
    }
`;
const OUT = '#include <colorspace_fragment>';

function ground(uniforms, plain) {
    const [w, l] = [760, 1500];
    const geometry = new PlaneGeometry(w, l, plain ? 110 : 210, plain ? 220 : 400).rotateX(-Math.PI / 2);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i) - l / 2 + START;
        // Follow the road, so its verge always has points where it needs them.
        const x = p.getX(i) + roadX(z) * (1 - Math.abs(p.getX(i)) / (w / 2));
        p.setXYZ(i, x, height(x, z), z);
    }
    geometry.computeVertexNormals();
    return new Mesh(geometry, new ShaderMaterial({
        uniforms,
        vertexShader: 'varying vec3 vP; varying vec3 vN; varying float vD; void main(){ vP = position; vN = normal; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
        fragmentShader: /* glsl */`
            ${SHARED}
            ${BEAM}
            uniform vec3 uGround, uLight, uLine, uKey, uFill; uniform float uMap;
            varying vec3 vP, vN; varying float vD;
            float contour(float gap, float width) { float h = vP.y / gap; float w = fwidth(h); return (1. - smoothstep(0., w * width, abs(fract(h - .5) - .5))) * (1. - smoothstep(.25, .6, w)); }
            float relief(vec2 p, float near) { return fbm(p * .16) * 2.4 + fbm(p * .9) * .55 * near + noise(p * 5.) * .07 * near; }
            void main() {
                vec2 p = vP.xz;
                float near = 1. - smoothstep(25., 120., vD);
                vec3 base = normalize(vN);
                float e = mix(.9, .16, near);
                float h0 = relief(p, near);
                vec3 n = normalize(base + vec3(h0 - relief(p + vec2(e, 0.), near), 0., h0 - relief(p + vec2(0., e), near)) / e * .24);
                // Dry grass, bare earth where it is trodden or steep, pale limestone on the crags, gravel beside the asphalt.
                float patch_ = fbm(p * .045 + 7.), fine = fbm(p * 1.7), grit = mix(.5, noise(p * 11.), near);
                float slope = 1. - base.y;
                vec3 grass = mix(vec3(.105, .115, .058), vec3(.21, .185, .098), smoothstep(.3, .68, patch_)) * (.62 + fine * .8);
                vec3 soil = vec3(.215, .16, .108) * (.6 + fine * .75);
                vec3 rock = vec3(.27, .255, .235) * (.45 + fbm(vec2(p.x + p.y, vP.y * 2.4) * .22) * 1.05);
                vec3 c = mix(grass, soil, smoothstep(.52, .72, fine * .6 + patch_ * .5 + slope * .5));
                c = mix(c, rock, smoothstep(.16, .42, slope + (fine - .5) * .22));
                float side = abs(vP.x - (34. * sin(vP.z * .0075) + 12. * sin(vP.z * .019 + 1.3)));
                float shoulder = 1. - smoothstep(5.2, 7.4, side + (fine - .5) * 2.4);
                c = mix(c, vec3(.2, .185, .165) * (.5 + grit * .9), shoulder * .9);
                c *= uGround;
                float key = max(dot(n, uKey), 0.);
                vec2 t = truckSpace(p);
                vec3 lit = c * (uFill * (.55 + .45 * n.y) + uLight * key);
                lit += c * vec3(1., .83, .6) * headlights(t) * 4.6 * (.55 + .45 * n.y);
                lit += c * vec3(1., .07, .03) * taillights(t) * 1.6;
                float lines = contour(3., 1.4) * .5 + contour(15., 1.9) * .8;
                lit = mix(lit, uLine, clamp(lines, 0., 1.) * .72 * uMap);
                lit *= mix(1., .7, uMap);
                float edge = smoothstep(290., 375., abs(vP.x)) + smoothstep(-1330., -1400., vP.z);
                lit = haze(lit, vD);
                gl_FragColor = vec4(mix(lit, uFog, clamp(edge, 0., 1.)), 1.);
                ${OUT}
            }`,
    }));
}

function road(uniforms) {
    const steps = 420;
    const [points, uv, index] = [[], [], []];
    for (let i = 0; i <= steps; i++) {
        const z = mix(START, END, i / steps);
        const yaw = roadYaw(z);
        for (const s of [-1, 1]) {
            points.push(roadX(z) + s * 4.6 * Math.cos(yaw), roadY(z), z - s * 4.6 * Math.sin(yaw));
            uv.push(s, START - z);
        }
        if (i < steps) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    geometry.setIndex(index);
    const mesh = new Mesh(geometry, new ShaderMaterial({
        uniforms,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: 'varying vec2 vU; varying vec3 vP; varying float vD; void main(){ vU = uv; vP = position; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
        fragmentShader: /* glsl */`
            ${SHARED}
            ${BEAM}
            uniform vec3 uLight, uRoute, uKey, uFill, uZenith; uniform float uMap;
            varying vec2 vU; varying vec3 vP; varying float vD;
            float band(float at, float half_) { float w = fwidth(vU.x) * 1.2; return 1. - smoothstep(half_, half_ + w, abs(vU.x - at)); }
            float grain(vec2 p) { return noise(p * 34.) * .6 + noise(p * 71.) * .4; }
            void main() {
                vec2 p = vP.xz;
                vec3 see = normalize(cameraPosition - vP);
                float near = 1. - smoothstep(6., 42., vD);
                // Stones in tar: bumps that catch the light close up and blur into a sheen further away.
                float g = grain(p);
                vec2 slant = vec2(g - grain(p + vec2(.012, 0.)), g - grain(p + vec2(0., .012))) * near;
                vec3 n = normalize(vec3(slant.x * 1.1, 1., slant.y * 1.1));
                float wear = fbm(p * vec2(.5, .5)), stain = fbm(vec2(vU.x * 5., vU.y * .05));
                // Tyres polish two tracks in each lane; oil darkens the strip between them.
                float lane = abs(abs(vU.x) - .45);
                float track = exp(-pow((lane - .2) / .085, 2.)), oil = exp(-pow(lane / .1, 2.));
                vec3 tar = vec3(.062, .063, .066) * (.72 + wear * .5 + (g - .5) * .75 * near) * (1. + track * .16 - oil * .16 * stain * 2.);
                float crack = (1. - smoothstep(.0, .035, abs(fbm(p * .55 + 3.) - .5))) * smoothstep(.5, .75, noise(p * .09)) * near;
                tar *= 1. - crack * .55;
                float dash = smoothstep(0., .012, fract(vU.y / 12.)) * (1. - smoothstep(.438, .45, fract(vU.y / 12.)));
                float paint = clamp(band(0., .018) * dash + band(-.9, .014) + band(.9, .014), 0., 1.);
                paint *= .9 - smoothstep(.5, .85, noise(p * 7.) * .5 + wear * .6) * .5 * mix(.5, 1., near);
                vec3 c = mix(tar, vec3(.6, .6, .57) * (.8 + g * .3 * near), paint);
                // Dust and gravel creep over the edge of the asphalt.
                float dust = smoothstep(.9, 1., abs(vU.x) + (fbm(p * 1.6) - .5) * .16);
                c = mix(c, vec3(.17, .15, .125) * (.5 + g * .8), dust * .8);

                vec2 t = truckSpace(p);
                vec2 under = max(abs(t - vec2(.0, 0.)) - vec2(3.7, .85), 0.);
                float shade = 1. - .93 * exp(-dot(under, under) * 3.2) * (1. - uMap);
                float beam = headlights(t), tail = taillights(t);
                vec3 lit = c * (uFill * shade + uLight * max(dot(n, uKey), 0.) * mix(1., shade, .8));
                lit += c * vec3(1., .83, .6) * beam * 5.;
                lit += c * vec3(1., .06, .025) * tail * 3.2;
                // Sheen: the sky, the lamps and the headlights, glancing off polished stone.
                float glance = pow(1. - max(dot(n, see), 0.), 5.);
                lit += (uFog * .6 + uZenith * .4) * glance * (.16 + track * .14) * shade * (1. - dust);
                vec2 v = truckSpace(cameraPosition.xz); vec2 back = vec2(-4.15, 0.);
                vec2 way = normalize(v - back);
                for (int i = 0; i < 2; i++) {
                    vec2 q = t - vec2(-4.15, i == 0 ? -.95 : .95);
                    float run = dot(q, way), off = abs(q.x * way.y - q.y * way.x);
                    lit += vec3(1., .05, .02) * uTruck.w * step(0., run) * exp(-run * .3) * exp(-off * off * 9.) * (.05 + .16 * g * near) * (.6 + track) * (1. - uMap);
                }
                lit = haze(lit, vD);
                gl_FragColor = vec4(mix(lit, uRoute, uMap), 1.);
                ${OUT}
            }`,
    }));
    return mesh;
}

function sky(uniforms) {
    const mesh = new Mesh(new SphereGeometry(1700, 48, 32), new ShaderMaterial({
        uniforms, side: BackSide, depthWrite: false,
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */`
            ${SHARED}
            uniform vec3 uZenith, uGlow, uSun; uniform float uStars; varying vec3 vP;
            void main() {
                vec3 v = normalize(vP);
                float up = max(v.y, 0.);
                // Air is thickest at the horizon, so the blue pales in two steps: a thin bright band, then a long fade.
                vec3 c = mix(uZenith, uFog, .7 * exp(-up * 3.6) + .3 * exp(-up * 15.));
                float near = max(dot(normalize(vec3(v.x, v.y * 1.8, v.z)), normalize(vec3(uSun.x, .02, uSun.z))), 0.);
                c += uGlow * (pow(near, 5.) * .55 + pow(near, 40.) * .5) * smoothstep(-.06, .04, v.y);
                // Towns beyond the hills, and the faint band of the galaxy.
                float town = pow(max(dot(normalize(vec3(v.x, 0., v.z)), normalize(vec3(-.5, 0., -.86))), 0.), 14.);
                c += vec3(.06, .042, .028) * town * exp(-up * 13.) * uStars;
                vec3 pole = normalize(vec3(.78, .5, .37));
                float band = dot(v, pole);
                vec2 g = vec2(atan(v.x, -v.z) * 3., band * 6.);
                float dust = fbm(g * 1.6 + 4.);
                c += vec3(.03, .034, .046) * exp(-band * band * 26.) * smoothstep(.25, .8, dust) * smoothstep(.04, .4, up) * uStars;
                // Thin cloud, low down, stretched by distance.
                vec2 s = v.xz / (up + .16);
                float cloud = smoothstep(.5, .82, fbm(s * vec2(.9, 1.7) + fbm(s * 1.6) * .8)) * smoothstep(.015, .1, up) * (1. - smoothstep(.2, .5, up));
                c = mix(c, uFog * 1.18 + uGlow * near * .5, cloud * .4);
                c += (hash(gl_FragCoord.xy) - .5) * .0035;
                gl_FragColor = vec4(max(c, 0.), 1.);
                ${OUT}
            }`,
    }));
    mesh.renderOrder = -4;
    mesh.frustumCulled = false;
    return mesh;
}

/** Stars as the eye meets them: a few bright, very many faint, slightly different colours, dimmer near the horizon. */
function stars(uniforms, plain) {
    const random = seeded(41);
    const [at, look, colour] = [[], [], []];
    const [pole, v] = [new Vector3(0.78, 0.5, 0.37).normalize(), new Vector3()];
    const count = plain ? 1500 : 3400;
    while (at.length < count * 3) {
        const [a, y] = [random() * Math.PI * 2, random()];
        const r = Math.sqrt(1 - y * y);
        v.set(Math.cos(a) * r, y, Math.sin(a) * r);
        // More of them along the galaxy, and gaps elsewhere.
        const crowd = 0.34 + 0.66 * Math.exp(-(v.dot(pole) ** 2) * 14);
        if (random() > crowd * (0.55 + 0.9 * noise(v.x * 7 + 20, v.z * 7 + 20))) continue;
        const bright = Math.min(1, 0.12 * random() ** -0.6);
        const seen = smooth(0.015, 0.3, y);
        at.push(v.x * 1500, v.y * 1500, v.z * 1500);
        look.push(1.35 + bright * 2.1, (0.28 + bright * 1.1) * seen);
        const heat = random();
        colour.push(...(heat < 0.16 ? [1, 0.84, 0.68] : heat < 0.55 ? [1, 0.97, 0.92] : [0.8, 0.88, 1]));
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    geometry.setAttribute('look', new BufferAttribute(new Float32Array(look), 2));
    geometry.setAttribute('tint', new BufferAttribute(new Float32Array(colour), 3));
    const mesh = new Points(geometry, new ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
        vertexShader: 'attribute vec2 look; attribute vec3 tint; uniform float uPixel, uStars; varying vec4 vC; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = max(look.x * uPixel, 1.) * 2.; vC = vec4(tint, look.y * uStars); }',
        fragmentShader: `varying vec4 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = exp(-d * d * 5.5) * vC.a; if (a < .004) discard; gl_FragColor = vec4(vC.rgb, a);
${OUT}
}`,
    }));
    mesh.renderOrder = -3;
    mesh.frustumCulled = false;
    return mesh;
}

/** Ranges too far away to ever reach: three outlines, each paler with distance. */
function ranges(uniforms) {
    const group = new Group();
    [[1450, 150, 3, 0.9], [1280, 112, 11, 0.66], [1120, 74, 23, 0.36]].forEach(([r, tall, seed, air], layer) => {
        const steps = 420;
        const [points, up, index] = [[], [], []];
        for (let i = 0; i <= steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const [x, z] = [Math.cos(a), Math.sin(a)];
            const h = tall * (0.24 + 0.95 * crags(x * 260 + seed * 40, z * 260 + seed * 90)) * (0.5 + noise(x * 2.4 + seed, z * 2.4 + seed) * 0.85);
            points.push(x * r, -90, z * r, x * r, h, z * r);
            up.push(0, 1);
            if (i < steps) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
        }
        const geometry = new BufferGeometry();
        geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
        geometry.setAttribute('up', new BufferAttribute(new Float32Array(up), 1));
        geometry.setIndex(index);
        const mesh = new Mesh(geometry, new ShaderMaterial({
            uniforms: { ...uniforms, uAir: { value: air } }, side: DoubleSide, transparent: true, depthWrite: false,
            vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
            fragmentShader: /* glsl */`
                ${SHARED}
                uniform vec3 uZenith, uGround, uLight; uniform float uAir, uMap; varying vec3 vP;
                void main() {
                    float a = atan(vP.z, vP.x);
                    float folds = fbm(vec2(a * 46. + vP.y * .035, vP.y * .022));
                    vec3 rock = vec3(.05, .055, .06) * uGround + uLight * .05 * smoothstep(.35, .75, folds);
                    float mist = clamp(uAir + (1. - uAir) * exp(-max(vP.y, 0.) * .035), 0., 1.);
                    gl_FragColor = vec4(mix(rock * .7 + uZenith * .45, uFog, mist * .66), 1. - smoothstep(0., .4, uMap));
                    ${OUT}
                }`,
        }));
        mesh.renderOrder = -2 + layer * 0.1;
        mesh.frustumCulled = false;
        group.add(mesh);
    });
    return group;
}

/** Reflector posts, in the places they have always been. */
function posts() {
    const group = new Group();
    const [m, q, up, s, v] = [new Matrix4(), new Quaternion(), new Vector3(0, 1, 0), new Vector3(1, 1, 1), new Vector3()];
    const poles = new InstancedMesh(new CylinderGeometry(0.055, 0.065, 1, 10), new MeshStandardMaterial({ color: 0xb9bdbd, roughness: 0.6 }), 106);
    const bands = new InstancedMesh(new CylinderGeometry(0.059, 0.06, 0.26, 10), new MeshStandardMaterial({ color: 0x0d0e10, roughness: 0.6 }), 106);
    const eyes = new InstancedMesh(new PlaneGeometry(0.075, 0.17), new MeshBasicMaterial({ color: 0xf0a12c, toneMapped: false }), 106);
    for (let i = 0; i < 106; i++) {
        const z = START - 20 - (i >> 1) * 21;
        const x = roadX(z) + (i % 2 ? 1 : -1) * 6.1;
        q.setFromAxisAngle(up, roadYaw(z));
        poles.setMatrixAt(i, m.compose(v.set(x, roadY(z) + 0.2, z), q, s));
        bands.setMatrixAt(i, m.compose(v.set(x, roadY(z) + 0.52, z), q, s));
        eyes.setMatrixAt(i, m.compose(v.set(x, roadY(z) + 0.52, z + 0.066), q, s));
    }
    group.add(poles, bands, eyes);
    for (const mesh of group.children) mesh.frustumCulled = false;
    return group;
}

/** The forecast grid beside the Emberlog hoarding: one square per place, hotter where the risk is higher. */
function embers(z0) {
    const [cols, rows] = [16, 20];
    const mesh = new InstancedMesh(new PlaneGeometry(3.5, 3.5).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, opacity: 0.85 }), cols * rows);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    const [low, high, colour, m] = [new Color(0x3a2c22), new Color(0xe5482a), new Color(), new Matrix4()];
    for (let i = 0; i < cols * rows; i++) {
        const [c, r] = [i % cols, Math.floor(i / cols)];
        const z = z0 - r * 4.2;
        const x = roadX(z0) - 24 - c * 4.2;
        const heat = clamp(noise(c * 0.23 + 3, r * 0.23) * 1.9 - 0.55);
        const show = heat > 0.08 ? 1 : 0;
        m.makeScale(show, show, show).setPosition(x, height(x, z) + 0.7, z);
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, colour.copy(low).lerp(high, heat ** 1.3));
    }
    mesh.frustumCulled = false;
    return mesh;
}

export function land(uniforms, { plain, keepClear, embersAt }) {
    // Far enough away to travel with the camera.
    const far = new Group();
    far.add(sky(uniforms), stars(uniforms, plain), ranges(uniforms));
    const group = new Group();
    group.add(far, ground(uniforms, plain), road(uniforms), posts(), plants(plain, keepClear), embers(embersAt));
    return { group, far };
}
