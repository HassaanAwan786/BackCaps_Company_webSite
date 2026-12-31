// The land the road runs through: heights, ground, road, sky and what grows beside it.
// The road only ever runs towards -z, so every place on it is one number.
import {
    BackSide, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DynamicDrawUsage, Group, InstancedMesh, Matrix4,
    Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, Vector3,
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

const LEAST = (a, b) => { let low = Infinity; for (let z = a; z >= b; z -= 6) low = Math.min(low, roadY(z)); return low; };
/** Lakes: where the middle is down the road and beside it, how long and wide, and the water level. */
export const LAKES = [[-112, 74, 84, 61], [-385, -82, 66, 48], [-664, -92, 70, 50], [-985, 74, 62, 46]]
    .map(([z, off, long, wide]) => ({ z, off, long, wide, level: LEAST(z + long, z - long) - 2.3 }));

/** 1 in the middle of a lake, 0 on its shore, less than 0 on land. The shore wanders in and out. */
function inside(lake, x, z) {
    const [a, b] = [(z - lake.z) / lake.long, (x - roadX(z) - lake.off) / lake.wide];
    if (a * a + b * b > 5) return -1.3;
    return 1 - Math.hypot(a, b) + (noise(x * 0.045 + lake.z, z * 0.045) - 0.5) * 0.42 + (noise(x * 0.19, z * 0.19 + lake.z) - 0.5) * 0.09;
}

export function height(x, z) {
    const off = x - roadX(z);
    const away = Math.abs(off);
    const roll = smooth(14, 150, away) * (hills(x, z) - 0.36) * 24;
    // Foothills on either side of the shelf the road follows. They fall away before the land ends, so the real peaks stand behind them.
    const crest = noise(z * 0.0062 + (off > 0 ? 40 : 7), 3.3) * 0.75 + noise(z * 0.017 + (off > 0 ? 9 : 81), 8.1) * 0.25;
    const foot = smooth(95, 290, away) * (4 + 42 * crest * crest + (hills(x * 1.7, z * 1.7) - 0.4) * 16) * (1 - smooth(300, 380, away) * 1.5);
    const end = smooth(1100, 1290, -z) * (12 + 26 * hills(x * 0.8 + 40, z * 1.4)) * (1 - smooth(1300, 1400, -z) * 1.6);
    let y = roadY(z) - 0.3 + roll + foot + end;
    for (const lake of LAKES) {
        const m = inside(lake, x, z);
        if (m < -0.6) continue;
        const dry = Math.max(y, lake.level + 0.5);
        const wet = m > 0 ? lake.level - Math.min(7, m * 16) : mix(lake.level, dry, smooth(0, 0.6, -m)) + Math.min(0.35, -m * 3);
        y = mix(y, wet, smooth(7, 14, away));
    }
    return y;
}

/** Water level of the lake at a place, or far below when there is none. */
export const lakeAt = (x, z) => LAKES.find((lake) => inside(lake, x, z) > -0.45)?.level ?? -1e3;

/** How thick the forest is at a place, 0 to 1. */
export function forest(x, z) {
    const away = Math.abs(x - roadX(z));
    if (LAKES.some((lake) => inside(lake, x, z) > -0.1)) return 0;
    const patch = noise(x * 0.016 + 60, z * 0.016) * 0.65 + noise(x * 0.05, z * 0.05 + 30) * 0.35;
    return smooth(0.5, 0.66, patch + smooth(70, 230, away) * 0.3 - smooth(60, 20, away) * 0.12);
}

const SHARED = /* glsl */`
    uniform vec3 uFog; uniform float uDensity;
    vec3 haze(vec3 c, float depth) { float f = 1. - exp(-uDensity * uDensity * depth * depth); return mix(c, uFog, f); }
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
`;
// The real skyline: Eiger, Moench and Jungfrau, as seen from above Kleine Scheidegg. 190 degrees wide, from 7 below the horizon to 20 above.
const VISTA = /* glsl */`
    uniform sampler2D uAlps; uniform vec3 uZenith, uTint;
    vec3 heaven(vec3 v) {
        float up = max(v.y, 0.);
        vec3 c = mix(uZenith, uFog, .55 * exp(-up * 4.2) + .3 * exp(-up * 13.));
        // High, thin ice cloud, drawn out by the wind.
        vec2 s = v.xz / (up + .22);
        s = vec2(s.x * .8 + s.y * .6, s.y * .8 - s.x * .6);
        float w = fbm(s * 1.1 + 3.);
        float wisps = fbm(vec2(s.x * .9 + w * 1.5, s.y * 4.2 + w * 2.6));
        float veil = smoothstep(.46, .86, wisps) * smoothstep(.38, .62, fbm(s * .55 + 11.));
        c = mix(c, vec3(.93, .95, .98) * uTint, veil * .5 * smoothstep(.03, .22, up));
        return c;
    }
    vec3 vista(vec3 v) {
        vec3 c = heaven(v);
        float e = degrees(asin(clamp(v.y, -1., 1.)));
        vec4 far = texture2D(uAlps, vec2(atan(v.x, -v.z) / 3.3161 + .5, (max(e, -6.8) + 7.) / 27.));
        c = mix(c, far.rgb * uTint, far.a * (1. - smoothstep(19.6, 19.9, e)));
        return mix(c, uFog, smoothstep(-3., -6.5, e));
    }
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
    // The truck's shadow: its outline pushed along the ground, higher parts further.
    uniform vec3 uKey;
    float truckShade(vec2 p) {
        float s = 1.;
        for (int i = 0; i < 9; i++) {
            float h = float(i) * .41;
            vec2 t = truckSpace(p + uKey.xz / uKey.y * h);
            vec2 mid = h < 1.1 ? vec2(0., 0.) : vec2(h < 2.3 ? 1.4 : .4, 0.), half_ = h < 1.1 ? vec2(4., 1.2) : vec2(h < 2.3 ? 2.5 : 1.5, 1.12);
            vec2 q = abs(t - mid) - half_;
            s = min(s, smoothstep(-.06 - h * .03, .1 + h * .05, max(q.x, q.y)));
        }
        return s;
    }
`;
// Soft shadows of everything that stands still, painted once from above.
const SHADE = 'uniform sampler2D uShade; float still(vec2 p) { return 1. - texture2D(uShade, vec2((p.x + 400.) / 800., (p.y + 1410.) / 1500.)).r; }';
const OUT = '#include <colorspace_fragment>';

function ground(uniforms, plain) {
    const [w, l] = [760, 1500];
    const geometry = new PlaneGeometry(w, l, plain ? 130 : 250, plain ? 260 : 480).rotateX(-Math.PI / 2);
    const p = geometry.attributes.position;
    const look = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i) - l / 2 + START;
        // Follow the road, so its verge always has points where it needs them.
        const x = p.getX(i) + roadX(z) * (1 - Math.abs(p.getX(i)) / (w / 2));
        p.setXYZ(i, x, height(x, z), z);
        look[i * 2] = forest(x, z);
        look[i * 2 + 1] = Math.max(...LAKES.map((lake) => 1 - smooth(0, 0.13, Math.abs(inside(lake, x, z) + 0.03))));
    }
    geometry.setAttribute('look', new BufferAttribute(look, 2));
    geometry.computeVertexNormals();
    return new Mesh(geometry, new ShaderMaterial({
        uniforms,
        vertexShader: 'attribute vec2 look; varying vec3 vP; varying vec3 vN; varying float vD, vWood, vShore; void main(){ vWood = look.x; vShore = look.y; vP = position; vN = normal; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
        fragmentShader: /* glsl */`
            ${SHARED}
            ${BEAM}
            ${SHADE}
            uniform vec3 uGround, uLight, uLine, uFill; uniform float uMap;
            varying vec3 vP, vN; varying float vD, vWood, vShore;
            float contour(float gap, float width) { float h = vP.y / gap; float w = fwidth(h); return (1. - smoothstep(0., w * width, abs(fract(h - .5) - .5))) * (1. - smoothstep(.25, .6, w)); }
            float relief(vec2 p, float near) { return fbm(p * .16) * 2.4 + fbm(p * .9) * .55 * near + noise(p * 5.) * .07 * near; }
            void main() {
                vec2 p = vP.xz;
                float near = 1. - smoothstep(25., 120., vD);
                vec3 base = normalize(vN);
                float e = mix(.9, .16, near);
                float h0 = relief(p, near);
                vec3 n = normalize(base + vec3(h0 - relief(p + vec2(e, 0.), near), 0., h0 - relief(p + vec2(0., e), near)) / e * .24);
                // Mown meadow and rougher pasture, forest floor, limestone where it is steep, gravel by the asphalt and along the water.
                float patch_ = fbm(p * .03 + 7.), fine = fbm(p * 1.7), blade = mix(.5, noise(p * vec2(23., 17.)) * .6 + noise(p * 47.) * .4, near), grit = mix(.5, noise(p * 11.) * .45 + noise(p * 31.) * .35 + noise(p * 67.) * .3, near);
                float slope = 1. - base.y;
                vec3 grass = mix(vec3(.05, .098, .018), vec3(.105, .148, .034), smoothstep(.3, .7, patch_));
                grass = mix(grass, vec3(.15, .145, .055), smoothstep(.55, .8, fbm(p * .11 + 40.)) * .55);
                float tall_ = smoothstep(.42, .7, fbm(p * .2 + 60.));
                grass = mix(grass, vec3(.052, .078, .02), tall_ * .6);
                grass *= (.42 + fine * .62 + (blade - .5) * 1.25) * (.8 + .45 * fbm(p * .011 + 3.));
                vec2 cell = floor(p * 7.), petal = fract(p * 7.) - .3 - .4 * vec2(hash(cell + 9.), hash(cell + 5.));
                float bloom = step(.95, hash(cell)) * (1. - smoothstep(.12, .26, length(petal))) * smoothstep(.5, .7, fbm(p * .09 + 21.)) * near;
                grass = mix(grass, hash(cell + 3.) > .45 ? vec3(.62, .6, .5) : vec3(.55, .42, .04), bloom * .7);
                grass = mix(grass, vec3(.028, .038, .016) * (.5 + fine), vWood * .8);
                vec3 soil = vec3(.13, .1, .066) * (.5 + fine * .9);
                float strata = fbm(vec2((p.x + p.y) * .5, vP.y * 3.) * .5);
                vec3 rock = vec3(.235, .23, .215) * (.4 + strata * 1.1) * (.8 + grit * .4);
                vec3 c = mix(grass, soil, smoothstep(.62, .8, fine * .7 + slope * 1.4 + (patch_ - .5) * .2));
                c = mix(c, rock, smoothstep(.2, .34, slope + (fine - .5) * .22));
                float side = abs(vP.x - (34. * sin(vP.z * .0075) + 12. * sin(vP.z * .019 + 1.3)));
                float shoulder = 1. - smoothstep(4.9, 6.6, side + (fine - .5) * 2.2);
                vec3 stones = vec3(.23, .22, .205) * (.15 + grit * 1.35);
                c = mix(c, stones, max(shoulder * .92, vShore * smoothstep(.45, .7, fine + vShore * .3)));
                c *= uGround;
                float shade = still(p) * truckShade(p);
                float key = max(dot(n, uKey), 0.) * mix(shade, 1., uMap * .6);
                vec2 t = truckSpace(p);
                vec3 lit = c * (uFill * (.55 + .45 * n.y) * mix(.62, 1., shade) + uLight * key);
                lit += c * vec3(1., .83, .6) * headlights(t) * 4.6 * (.55 + .45 * n.y);
                lit += c * vec3(1., .07, .03) * taillights(t) * 1.6;
                float lines = contour(3., 1.4) * .5 + contour(15., 1.9) * .8;
                lit = mix(lit, uLine, clamp(lines, 0., 1.) * .72 * uMap);
                lit *= mix(1., .7, uMap);
                float edge = smoothstep(330., 380., abs(vP.x)) + smoothstep(-1350., -1405., vP.z);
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
            ${SHADE}
            uniform vec3 uLight, uRoute, uFill, uZenith; uniform float uMap;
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
                vec3 tar = vec3(.074, .074, .073) * (.72 + wear * .5 + (g - .5) * .75 * near) * (1. + track * .16 - oil * .16 * stain * 2.);
                float crack = (1. - smoothstep(.0, .035, abs(fbm(p * .55 + 3.) - .5))) * smoothstep(.5, .75, noise(p * .09)) * near;
                tar *= 1. - crack * .26;
                float dash = smoothstep(0., .012, fract(vU.y / 12.)) * (1. - smoothstep(.438, .45, fract(vU.y / 12.)));
                float paint = clamp(band(0., .018) * dash + band(-.9, .014) + band(.9, .014), 0., 1.);
                paint *= .9 - smoothstep(.5, .85, noise(p * 7.) * .5 + wear * .6) * .5 * mix(.5, 1., near);
                vec3 c = mix(tar, vec3(.6, .6, .57) * (.8 + g * .3 * near), paint);
                // Dust and gravel creep over the edge of the asphalt.
                float dust = smoothstep(.9, 1., abs(vU.x) + (fbm(p * 1.6) - .5) * .16);
                c = mix(c, vec3(.21, .2, .18) * (.5 + g * .8), dust * .8);

                vec2 t = truckSpace(p);
                vec2 under = max(abs(t - vec2(.0, 0.)) - vec2(3.7, .85), 0.);
                float shade = 1. - .8 * exp(-dot(under, under) * 3.2) * (1. - uMap);
                float sunlit = mix(still(p) * truckShade(p), 1., uMap);
                float beam = headlights(t), tail = taillights(t);
                vec3 lit = c * (uFill * shade + uLight * max(dot(n, uKey), 0.) * sunlit);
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
                gl_FragColor = vec4(mix(lit, uRoute, smoothstep(.12, .8, uMap)), 1.);
                ${OUT}
            }`,
    }));
    return mesh;
}

export function sky(uniforms, below = '') {
    const mesh = new Mesh(new SphereGeometry(1700, 48, 32), new ShaderMaterial({
        uniforms, side: BackSide, depthWrite: false,
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */`
            ${SHARED}
            ${VISTA}
            varying vec3 vP;
            void main() {
                vec3 v = normalize(vP);
                vec3 c = vista(v);
                ${below}
                c += (hash(gl_FragCoord.xy) - .5) * .004;
                gl_FragColor = vec4(max(c, 0.), 1.);
                ${OUT}
            }`,
    }));
    mesh.renderOrder = -4;
    mesh.frustumCulled = false;
    return mesh;
}

/** Glacier water: milky turquoise from rock dust, darker where it is deep, a mirror when seen from low down. */
function lakes(uniforms, plain) {
    const group = new Group();
    for (const lake of LAKES) {
        const n = plain ? 48 : 90;
        const geometry = new PlaneGeometry(lake.wide * 2.8, lake.long * 2.8, n, n).rotateX(-Math.PI / 2);
        const p = geometry.attributes.position;
        const deep = new Float32Array(p.count);
        for (let i = 0; i < p.count; i++) {
            const z = p.getZ(i) + lake.z;
            const x = p.getX(i) + roadX(z) + lake.off;
            p.setXYZ(i, x, lake.level, z);
            deep[i] = inside(lake, x, z) * 16;
        }
        geometry.setAttribute('deep', new BufferAttribute(deep, 1));
        geometry.computeBoundingSphere();
        const mesh = new Mesh(geometry, new ShaderMaterial({
            uniforms, transparent: true,
            vertexShader: 'attribute float deep; varying vec3 vP; varying float vD, vDeep; void main(){ vP = position; vDeep = deep; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
            fragmentShader: /* glsl */`
                ${SHARED}
                ${VISTA}
                ${SHADE}
                uniform vec3 uLight, uFill, uKey; uniform float uMap;
                varying vec3 vP; varying float vD, vDeep;
                float wave(vec2 p) { return fbm(p * vec2(.5, .9)) * .6 + noise(p * vec2(2.1, 3.4)) * .16 + noise(p * 7.) * .03; }
                void main() {
                    if (vDeep < -1.2) discard;
                    vec2 p = vP.xz;
                    vec3 see = normalize(vP - cameraPosition);
                    // Breezes ruffle some of the water and leave the rest calm.
                    float breeze = mix(.25, 1., smoothstep(.4, .65, fbm(p * .035 + 5.)));
                    float e = .12 + vD * .004, h = wave(p);
                    vec2 tilt = vec2(h - wave(p + vec2(e, 0.)), h - wave(p + vec2(0., e))) / e;
                    vec3 n = normalize(vec3(tilt.x * .16 * breeze, 1., tilt.y * .16 * breeze));
                    vec3 back = reflect(see, n);
                    back.y = abs(back.y);
                    vec3 mirror = vista(normalize(back + vec3(0., .012, 0.)));
                    // The wooded shore, upside down.
                    float bank = atan(back.x, -back.z) * 60.;
                    float trees = .05 + .035 * noise(vec2(bank * .5, 2.)) + .03 * noise(vec2(bank * 2.7, 5.));
                    mirror = mix(mirror, vec3(.035, .06, .03) * (.7 + .6 * noise(vec2(bank * 3., back.y * 60.))), (1. - smoothstep(trees * .75, trees, back.y)) * .85);
                    float glance = .03 + .97 * pow(1. - max(dot(-see, n), 0.), 5.);
                    float d = max(vDeep, 0.);
                    vec3 body = mix(vec3(.13, .36, .31), vec3(.012, .17, .19), 1. - exp(-d * .42));
                    body = mix(vec3(.2, .22, .17), body, smoothstep(0., 1.1, d));
                    vec3 c = body * (uFill * .8 + uLight * .42 * still(p));
                    c = mix(c, mirror, glance * .92);
                    c += uLight * pow(max(dot(back, uKey), 0.), 420.) * .8;
                    c = mix(c, vec3(.10, .34, .40), uMap);
                    float edge = smoothstep(-.1, .55, vDeep + (noise(p * 2.) - .5) * .25);
                    gl_FragColor = vec4(haze(c, vD), edge);
                    ${OUT}
                }`,
        }));
        group.add(mesh);
    }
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

export function land(uniforms, { gl, plain, keepClear, embersAt, standing }) {
    // Far enough away to travel with the camera.
    const far = sky(uniforms);
    const group = new Group();
    const grown = plants(plain, keepClear, gl);
    uniforms.uShade.value = shadows([...grown.shade, ...standing], uniforms.uKey.value);
    group.add(far, ground(uniforms, plain), road(uniforms), lakes(uniforms, plain), posts(), grown.group, embers(embersAt));
    return { group, far };
}

/** Everything that stands still casts its shadow into one picture of the land from above. */
function shadows(list, key) {
    const [w, h] = [1024, 2048];
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const pen = canvas.getContext('2d');
    pen.fillStyle = '#000'; pen.fillRect(0, 0, w, h);
    const [sx, sz] = [w / 800, h / 1500];
    const way = [-key.x / key.y, -key.z / key.y];
    for (const { x, z, tall, wide, solid } of list) {
        const steps = 7;
        for (let i = 0; i < steps; i++) {
            const t = i / (steps - 1);
            const r = solid ? wide : wide * (1.05 - t * 0.95);
            pen.fillStyle = `rgba(255,255,255,${solid ? 0.4 : 0.32})`;
            pen.beginPath();
            pen.ellipse((x + way[0] * tall * t + 400) * sx, (z + way[1] * tall * t + 1410) * sz, r * sx, (solid ? 0.7 : r) * sz, 0, 0, 7);
            pen.fill();
        }
    }
    const map = new CanvasTexture(canvas);
    map.flipY = false;
    map.anisotropy = 8;
    return map;
}
