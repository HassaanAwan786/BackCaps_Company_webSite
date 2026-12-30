// Physically based materials. Their fine detail is drawn once at start-up, and each one
// takes its soft light from the bake: per point, from the floor picture, or from a grid.
import {
    Color, DataTexture, DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, RGBAFormat, SRGBColorSpace, Vector2, Vector3,
} from 'three';
import { random } from './shapes.js';

const SIZE = 512;

// Tiling value noise.
function noise(seed) {
    const rnd = random(seed);
    const grid = Float32Array.from({ length: 65536 }, rnd);
    return (x, y, period) => {
        const [xi, yi] = [Math.floor(x), Math.floor(y)];
        const [fx, fy] = [x - xi, y - yi];
        const s = (t) => t * t * (3 - 2 * t);
        const g = (a, b) => grid[((((a % period) + period) % period) + (((b % period) + period) % period) * 256) & 65535];
        const [u, v] = [s(fx), s(fy)];
        return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v;
    };
}

/** paint(u, v) returns [red, green, blue, height, roughness], each 0 to 1. */
function surface(paint, depth) {
    const colour = new Uint8Array(SIZE * SIZE * 4);
    const bump = new Uint8Array(SIZE * SIZE * 4);
    const heights = new Float32Array(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        const [r, g, b, h, rough] = paint(x / SIZE, y / SIZE);
        colour.set([r * 255, g * 255, b * 255, 255], i * 4);
        heights[i] = h;
        bump[i * 4 + 3] = rough * 255;
    }
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        const dx = (heights[y * SIZE + ((x + 1) % SIZE)] - heights[y * SIZE + ((x + SIZE - 1) % SIZE)]) * depth;
        const dy = (heights[((y + 1) % SIZE) * SIZE + x] - heights[((y + SIZE - 1) % SIZE) * SIZE + x]) * depth;
        const l = Math.hypot(dx, dy, 1);
        bump[i * 4] = (-dx / l * 0.5 + 0.5) * 255;
        bump[i * 4 + 1] = (-dy / l * 0.5 + 0.5) * 255;
        bump[i * 4 + 2] = (0.5 / l + 0.5) * 255;
    }
    const texture = (data, srgb) => {
        const t = new DataTexture(data, SIZE, SIZE, RGBAFormat);
        t.wrapS = t.wrapT = RepeatWrapping;
        t.generateMipmaps = true;
        t.minFilter = LinearMipmapLinearFilter;
        t.magFilter = LinearFilter;
        t.anisotropy = 8;
        if (srgb) t.colorSpace = SRGBColorSpace;
        t.needsUpdate = true;
        return t;
    };
    return { map: texture(colour, true), detail: texture(bump) };
}

const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const timber = (light, dark, seed, gloss) => {
    const n = noise(seed);
    return surface((u, v) => {
        const wave = n(u * 2, v * 6, 256) * 0.5 + n(u * 4, v * 12, 256) * 0.25;
        const ring = Math.abs(Math.sin((v * 9 + wave * 2.4) * Math.PI));
        const pore = n(u * 12, v * 256, 256);
        const t = Math.min(1, ring ** 0.7 * 0.62 + pore * 0.38);
        const c = tint(dark, light, t);
        return [...c, 0.5 + pore * 0.4 + ring * 0.1, gloss + (1 - pore) * 0.16];
    }, 1.1);
};
const woven = (base, seed, threads) => {
    const n = noise(seed);
    return surface((u, v) => {
        const [x, y] = [u * threads, v * threads];
        const over = (Math.floor(x) + Math.floor(y)) % 2;
        const h = over ? Math.sin((x % 1) * Math.PI) : Math.sin((y % 1) * Math.PI);
        const k = 0.74 + h * 0.2 + n(u * 128, v * 128, 128) * 0.16;
        return [base[0] * k, base[1] * k, base[2] * k, h, 0.95];
    }, 2);
};

export function createSurfaces(shared, light) {
    const oak = timber([0.78, 0.62, 0.45], [0.6, 0.44, 0.3], 3, 0.42);
    const walnut = timber([0.42, 0.27, 0.18], [0.22, 0.13, 0.085], 9, 0.36);
    const cloth = woven([0.5, 0.53, 0.57], 5, 96);
    const pile = (() => {
        const n = noise(21);
        return surface((u, v) => {
            const f = n(u * 220, v * 220, 220);
            const g = n(u * 64, v * 64, 64);
            const k = 0.6 + f * 0.34 + g * 0.12;
            return [0.31 * k, 0.345 * k, 0.4 * k, f, 0.98];
        }, 2.4);
    })();
    const rug = (() => {
        const n = noise(22);
        return surface((u, v) => {
            const f = n(u * 180, v * 60, 180);
            const k = 0.72 + f * 0.3;
            return [0.66 * k, 0.67 * k, 0.69 * k, f, 0.98];
        }, 2.2);
    })();
    const stone = (() => {
        const n = noise(31);
        const turbulence = (u, v) => n(u * 4, v * 4, 4) * 0.5 + n(u * 8, v * 8, 8) * 0.25 + n(u * 16, v * 16, 16) * 0.125 + n(u * 32, v * 32, 32) * 0.06;
        return surface((u, v) => {
            const t = turbulence(u, v);
            const vein = 1 - Math.min(1, Math.abs(Math.sin((u + v + t * 0.9) * Math.PI * 2)) * 6);
            const k = 0.8 + t * 0.14;
            const c = tint([k, k * 0.995, k * 0.98], [0.42, 0.45, 0.5], Math.max(0, vein) * 0.38);
            return [...c, 0.5, 0.2 + t * 0.12];
        }, 0.2);
    })();
    const plaster = (() => {
        const n = noise(41);
        return surface((u, v) => {
            const f = n(u * 90, v * 90, 90) * 0.6 + n(u * 24, v * 24, 24) * 0.4;
            const k = 0.95 + f * 0.05;
            return [k, k, k, f, 0.9];
        }, 0.7);
    })();
    const brushed = (() => {
        const n = noise(51);
        return surface((u, v) => {
            const f = n(u * 6, v * 256, 256);
            const k = 0.82 + f * 0.18;
            return [k, k, k, f, 0.28 + f * 0.22];
        }, 0.6);
    })();
    // Poured floor: large joints, fine aggregate, a worn polish.
    const poured = (() => {
        const n = noise(61);
        const rnd = random(8);
        const chips = Array.from({ length: 700 }, () => [rnd(), rnd(), 0.001 + rnd() * 0.0034, rnd()]);
        const cells = new Map();
        for (const c of chips) {
            const key = `${Math.floor(c[0] * 32)}:${Math.floor(c[1] * 32)}`;
            cells.set(key, [...(cells.get(key) ?? []), c]);
        }
        return surface((u, v) => {
            const cloud = n(u * 5, v * 5, 5) * 0.6 + n(u * 14, v * 14, 14) * 0.4;
            const grit = n(u * 200, v * 200, 200);
            let k = 0.5 + cloud * 0.1 + grit * 0.035;
            for (const [x, y, r, tone] of cells.get(`${Math.floor(u * 32)}:${Math.floor(v * 32)}`) ?? []) {
                if (Math.hypot(u - x, v - y) < r) k = mix(k, 0.3 + tone * 0.6, 0.55);
            }
            const joint = Math.min(u, v) < 0.0022 ? 1 : 0;
            k *= 1 - joint * 0.55;
            return [k * 0.985, k, k * 1.025, 0.5 - joint * 0.5, 0.1 + cloud * 0.18 + joint * 0.5];
        }, 0.5);
    })();

    const v2 = (x, y = x) => new Vector2(x, y);
    const defs = {
        ceiling: { color: 0xf1f3f5, tex: plaster, scale: v2(1.6), roughness: 1 },
        wall: { color: 0xdde3eb, tex: plaster, scale: v2(1.4), roughness: 1 },
        dark: { color: 0x2a323d, tex: plaster, scale: v2(1), roughness: 0.7 },
        frame: { color: 0x1c2229, tex: brushed, scale: v2(0.5), roughness: 1.1, metalness: 0.7 },
        metal: { color: 0xb9c0c8, tex: brushed, scale: v2(0.5), roughness: 1, metalness: 1 },
        oak: { color: 0xffffff, tex: oak, scale: v2(1.1, 0.55), roughness: 1 },
        walnut: { color: 0xffffff, tex: walnut, scale: v2(1.3, 0.6), roughness: 1 },
        slat: { color: 0xb8a493, tex: walnut, scale: v2(1.2, 0.5), roughness: 1.3 },
        stone: { color: 0xffffff, tex: stone, scale: v2(1.9), roughness: 1 },
        carpet: { color: 0xffffff, tex: pile, scale: v2(0.55), roughness: 1 },
        rug: { color: 0xffffff, tex: rug, scale: v2(0.6), roughness: 1 },
        white: { color: 0xe9ecef, roughness: 0.42 },
        fabric: { color: 0xd5dbe3, tex: cloth, scale: v2(0.24), roughness: 1 },
        blue: { color: 0x3f6fd0, tex: cloth, scale: v2(0.24), roughness: 1 },
        navy: { color: 0x17305f, roughness: 0.4 },
        paper: { color: 0xf5f4f0, roughness: 0.95 },
        ceramic: { color: 0xeceae4, roughness: 0.22 },
        leaf: { color: 0x44693c, roughness: 0.46, side: DoubleSide, leaf: true },
        bark: { color: 0x6b5a49, roughness: 0.95 },
        soil: { color: 0x2b211b, roughness: 1 },
        leather: { color: 0x25282c, roughness: 0.55 },
        brass: { color: 0xc49a62, roughness: 0.3, metalness: 1 },
        black: { color: 0x0c0f13, roughness: 0.3 },
        rack: { color: 0x20262e, tex: brushed, scale: v2(0.4), roughness: 1.2, metalness: 0.6 },
        sign: { color: 0xffffff, glow: [0.27, 0.31, 0.38] },
        art: { color: 0xa9b7cc, roughness: 0.8 },
        book1: { color: 0xc4c9cf, roughness: 0.85 },
        book2: { color: 0x2b333e, roughness: 0.8 },
        book3: { color: 0x6e8199, roughness: 0.85 },
        glow: { color: 0xffffff, glow: [1, 0.9, 0.78] },
        warm: { color: 0xffffff, glow: [1, 0.74, 0.46] },
        floor: { color: 0xc9cdd3, tex: poured, scale: v2(2.4), roughness: 1, floor: true },
    };
    const made = {};
    for (const [name, def] of Object.entries(defs)) made[name] = dress(def, shared, light, def.floor ? 'floor' : 'point');
    return { made, dressed: (def, how) => dress(def, shared, light, how), textures: [oak, walnut, cloth, pile, rug, stone, plaster, brushed, poured] };
}

const LIGHT = /* glsl */`
    uniform vec3 uSky, uLamp, uSun, uRange;
    vec3 hqLight(vec3 e) { e *= e * uRange; return uSky * e.r + uLamp * e.g + uSun * e.b; }`;

/** Adds baked light, drawn detail and the few special effects to a standard material. */
export function dress(def, shared, light, how = 'point') {
    const m = new MeshStandardMaterial({ color: new Color(def.color ?? 0xffffff), roughness: def.roughness ?? 0.6, metalness: def.metalness ?? 0, side: def.side ?? FrontSide });
    if (def.map) m.map = def.map;
    if (def.from) {
        // A material that came with a model: keep its pictures.
        for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'normalScale']) if (def.from[key]) m[key] = def.from[key];
        m.roughness = def.roughness ?? def.from.roughness;
        m.metalness = def.metalness ?? def.from.metalness;
        m.color.copy(def.color === undefined ? def.from.color : new Color(def.color));
    }
    m.defines = { [`HQ_${how.toUpperCase()}`]: 1, ...(def.tex ? { HQ_TEX: 1 } : {}), ...(def.leaf ? { HQ_LEAF: 1 } : {}), ...(def.glow ? { HQ_GLOW: 1 } : {}) };
    m.userData.own = { uGlow: { value: new Vector3(...(def.glow ?? [0, 0, 0])) }, ...(def.own ?? {}) };
    m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, shared, m.userData.own);
        s.uniforms.uRange = { value: light.range };
        if (def.tex) Object.assign(s.uniforms, { tMap: { value: def.tex.map }, tDetail: { value: def.tex.detail }, uScale: { value: def.scale } });
        s.vertexShader = s.vertexShader
            .replace('#include <common>', `#include <common>
                varying vec3 vWorld; varying vec3 vBake; varying vec2 vMetres; uniform float uTime;
                #ifdef HQ_POINT
                attribute vec3 bake;
                #endif
                #ifdef HQ_COPY
                attribute float open; attribute vec3 bakeUp, bakeSide;
                #endif
                #ifdef HQ_MOVER
                attribute float open; uniform vec3 uBakeUp, uBakeSide;
                #endif`)
            .replace('#include <begin_vertex>', `#include <begin_vertex>
                vMetres = uv;
                #ifdef HQ_LEAF
                float sway = sin(uTime * .9 + position.x * 3.1 + position.z * 2.3) + .5 * sin(uTime * 1.7 + position.x * 7.);
                transformed.xz += vec2(sway, sway * .6) * .0035 * smoothstep(.2, 1.6, position.y);
                #endif`)
            .replace('#include <project_vertex>', `#include <project_vertex>
                vec4 hqWorld = vec4(transformed, 1.);
                #ifdef USE_INSTANCING
                hqWorld = instanceMatrix * hqWorld;
                #endif
                vWorld = (modelMatrix * hqWorld).xyz;
                #ifdef HQ_POINT
                vBake = bake;
                #endif
                #if defined(HQ_COPY) || defined(HQ_MOVER)
                vec3 hqN = normalize(mat3(modelMatrix) * objectNormal);
                #ifdef HQ_COPY
                hqN = normalize(mat3(instanceMatrix) * objectNormal);
                vec3 bUp = bakeUp, bSide = bakeSide;
                #else
                vec3 bUp = uBakeUp, bSide = uBakeSide;
                #endif
                vBake = mix(bSide * (.72 + .28 * min(1., hqN.y + 1.)), bUp, max(0., hqN.y)) * sqrt(open);
                #endif`);
        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', `#include <common>
                varying vec3 vWorld; varying vec3 vBake; varying vec2 vMetres; ${LIGHT}
                uniform float uTime, uEvening, uGlowPower; uniform vec3 uGlow;
                #ifdef HQ_TEX
                uniform sampler2D tMap, tDetail; uniform vec2 uScale;
                #endif
                #ifdef HQ_FLOOR
                uniform sampler2D tFloor, tMirror; uniform vec2 uView; uniform float uMirror;
                float hqHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
                #endif
                float hqRough;`)
            .replace('#include <map_fragment>', `#include <map_fragment>
                #ifdef HQ_TEX
                vec2 hqUv = vMetres / uScale;
                diffuseColor.rgb *= texture2D(tMap, hqUv).rgb;
                vec4 hqDetail = texture2D(tDetail, hqUv);
                #endif
                #ifdef HQ_LEAF
                float vein = smoothstep(.0, .06, abs(vMetres.x - .5));
                diffuseColor.rgb *= mix(1.5, .8 + .35 * vMetres.y, vein) * (.8 + .5 * fract(sin(floor(vWorld.x * 9.) + floor(vWorld.z * 7.) * 3.) * 43.));
                #endif`)
            .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
                #ifdef HQ_TEX
                roughnessFactor = clamp(roughnessFactor * hqDetail.a, .04, 1.);
                #endif
                hqRough = roughnessFactor;`)
            .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
                #ifdef HQ_TEX
                {
                    vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(hqUv), s1 = dFdy(hqUv);
                    vec3 a = cross(q1, normal), b = cross(normal, q0);
                    vec3 t = a * s0.x + b * s1.x, bt = a * s0.y + b * s1.y; float l = max(dot(t, t), dot(bt, bt));
                    if (l > 0.) { float k = inversesqrt(l); vec3 d = hqDetail.xyz * 2. - 1.; normal = normalize(mat3(t * k, bt * k, normal) * d); }
                }
                #endif`)
            .replace('#include <lights_fragment_maps>', `
                vec3 hqE = vBake;
                #ifdef HQ_FLOOR
                hqE = texture2D(tFloor, vec2(vWorld.x / 24. + .5, vWorld.z / 12. + .5)).rgb;
                #endif
                vec3 hqIrr = hqLight(hqE);
                irradiance += hqIrr;
                #ifdef HQ_LEAF
                irradiance += hqIrr * .5 * vec3(.9, 1.1, .5);
                #endif
                #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
                float hqLum = dot(hqIrr, vec3(.3, .55, .15));
                radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * clamp(hqLum * 1.5 + .12, 0., 1.);
                #endif`)
            .replace('#include <opaque_fragment>', `
                #ifdef HQ_GLOW
                outgoingLight = uGlow * uGlowPower;
                #endif
                #ifdef HQ_FLOOR
                {
                    // A soft mirror: the further something is from the floor, the more it spreads.
                    vec2 at = gl_FragCoord.xy / uView; vec3 sum = vec3(0.); float spread = .002 + hqRough * .026; float turn = hqHash(gl_FragCoord.xy + fract(uTime) * 61.) * 6.283;
                    for (int i = 0; i < 8; i++) { float r = sqrt((float(i) + .5) / 8.) * spread, a = turn + float(i) * 2.4; sum += min(texture2D(tMirror, vec2(at.x, at.y) + vec2(cos(a) * .55, sin(a) * 1.5) * r + (normal.xy - normalize(vNormal).xy) * .02).rgb, 6.); }
                    float f = .07 + .8 * pow(1. - max(0., dot(normalize(vViewPosition), normal)), 4.);
                    outgoingLight = outgoingLight * (1. - f * .45 * uMirror) + sum / 8. * f * uMirror * (1. - hqRough * .8) * 1.9;
                }
                #endif
                #include <opaque_fragment>`);
    };
    const key = JSON.stringify(m.defines);
    m.customProgramCacheKey = () => key;
    return m;
}
