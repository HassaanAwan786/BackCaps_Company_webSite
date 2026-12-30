// Physically based materials. Their fine detail is drawn once at start-up, and each one
// takes its soft light from the bake: per point, from the floor picture, or from a grid.
import {
    Color, DataTexture, DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, RGBAFormat, SRGBColorSpace, Vector2, Vector3,
} from 'three';
import { SIZE } from './paint.js';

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

export function createSurfaces(shared, light, painted) {
    const { oak, walnut, cloth, pile, rug, stone, plaster, brushed, poured } = Object.fromEntries(Object.entries(painted).map(([name, { colour, bump }]) => [name, { map: texture(colour, true), detail: texture(bump) }]));

    const v2 = (x, y = x) => new Vector2(x, y);
    const defs = {
        ceiling: { color: 0xf1f3f5, tex: plaster, scale: v2(1.6), roughness: 1 },
        wall: { color: 0xdde3eb, tex: plaster, scale: v2(1.4), roughness: 1 },
        dark: { color: 0x2a323d, tex: plaster, scale: v2(1), roughness: 0.7 },
        frame: { color: 0x1c2229, tex: brushed, scale: v2(0.5), roughness: 1.1, metalness: 0.7 },
        metal: { color: 0xb9c0c8, tex: brushed, scale: v2(0.5), roughness: 1, metalness: 1 },
        oak: { color: 0xffffff, tex: oak, scale: v2(1.1, 0.55), roughness: 1 },
        walnut: { color: 0xffffff, tex: walnut, scale: v2(1.3, 0.6), roughness: 1 },
        slat: { color: 0xb8a493, tex: walnut, scale: v2(1.2, 0.5), roughness: 1.3, fine: true },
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
        // Upholstery and the lamp shade of the furniture
        chair: { color: 0x86a8dc, tex: cloth, scale: v2(0.2), roughness: 1 },
        armchair: { color: 0xe4ebf3, tex: cloth, scale: v2(0.24), roughness: 1 },
        shade: { color: 0xe6d6bd, roughness: 0.95, side: DoubleSide },
        floor: { color: 0xc9cdd3, tex: poured, scale: v2(2.4), roughness: 1, floor: true },
    };
    const made = {};
    for (const [name, def] of Object.entries(defs)) made[name] = dress(def, shared, light, def.floor ? 'floor' : 'point');
    // The same surfaces for things that stand in more than one place.
    const copies = {};
    const copy = (name) => copies[name] ??= dress(defs[name], shared, light, 'copy');
    return { made, copy, dressed: (def, how) => dress(def, shared, light, how), textures: [oak, walnut, cloth, pile, rug, stone, plaster, brushed, poured] };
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
    m.defines = { [`HQ_${how.toUpperCase()}`]: 1,  ...(def.tex ? { HQ_TEX: 1 } : {}), ...(def.leaf ? { HQ_LEAF: 1 } : {}), ...(def.glow ? { HQ_GLOW: 1 } : {}), ...(def.fine ? { HQ_FINE: 1 } : {}) };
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
                #ifdef HQ_FINE
                // The shadow map can't resolve gaps this narrow; the bake already knows them.
                reflectedLight.directDiffuse *= 0.; reflectedLight.directSpecular *= 0.;
                #endif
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
                    // A soft mirror: rougher places read a smaller copy of the reflection, so it is smooth without any noise.
                    vec2 at = gl_FragCoord.xy / uView + (normal.xy - normalize(vNormal).xy) * .02; float spread = .002 + hqRough * .026;
                    float lod = log2(max(1., spread * float(textureSize(tMirror, 0).y) * 1.1)); vec3 sum = vec3(0.);
                    for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .4; sum += min(textureLod(tMirror, at + vec2(cos(a) * .5, sin(a) * 1.3) * spread, lod).rgb, 6.); }
                    float f = .07 + .8 * pow(1. - max(0., dot(normalize(vViewPosition), normal)), 4.);
                    outgoingLight = outgoingLight * (1. - f * .45 * uMirror) + sum / 6. * f * uMirror * (1. - hqRough * .8) * 1.9;
                }
                #endif
                #include <opaque_fragment>`);
    };
    const key = JSON.stringify(m.defines);
    m.customProgramCacheKey = () => key;
    return m;
}
