// The land the road runs through: heights, ground, road, sky and what grows beside it.
// The road only ever runs towards -z, so every place on it is one number.
import {
    BackSide, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DynamicDrawUsage, Group, IcosahedronGeometry,
    InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Points, PointsMaterial, Quaternion,
    ShaderMaterial, SphereGeometry, Vector3,
} from 'three';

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

export function height(x, z) {
    const away = Math.abs(x - roadX(z));
    const rise = smooth(14, 130, away) * (hills(x, z) - 0.24) * 58;
    // The Margalla Hills, where the road ends.
    const ridge = smooth(1090, 1300, -z) * (55 + 95 * hills(x * 0.8 + 40, z * 1.4));
    return roadY(z) - 0.3 + rise + ridge;
}

const SHARED = /* glsl */`
    uniform vec3 uFog; uniform float uDensity;
    vec3 haze(vec3 c, float depth) { float f = 1. - exp(-uDensity * uDensity * depth * depth); return mix(c, uFog, f); }
`;
const OUT = '#include <colorspace_fragment>';

function ground(uniforms, plain) {
    const [w, l] = [760, 1500];
    const geometry = new PlaneGeometry(w, l, plain ? 96 : 170, plain ? 200 : 360).rotateX(-Math.PI / 2);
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
            uniform vec3 uGround, uLight, uSun, uLine; uniform float uMap; uniform vec4 uTruck;
            varying vec3 vP, vN; varying float vD;
            float contour(float gap, float width) { float h = vP.y / gap; float w = fwidth(h); return (1. - smoothstep(0., w * width, abs(fract(h - .5) - .5))) * (1. - smoothstep(.25, .6, w)); }
            void main() {
                vec3 n = normalize(vN);
                float sun = max(dot(n, uSun), 0.);
                vec3 c = uGround * (.42 + .3 * n.y) + uGround * uLight * sun * 1.7;
                // Headlights, spilling onto the verge.
                vec2 to = vP.xz - uTruck.xy; vec2 dir = vec2(sin(uTruck.z), -cos(uTruck.z));
                float along = dot(to, dir); float side = abs(to.x * dir.y - to.y * dir.x);
                float beam = smoothstep(0., 7., along) * exp(-along * .034) * (1. - smoothstep(.25, .62, side / (along + 5.)));
                c += vec3(.62, .48, .28) * beam * uTruck.w * .55;
                float lines = contour(3., 1.4) * mix(.12, .5, uMap) + contour(15., 1.9) * mix(.16, .8, uMap);
                c = mix(c, uLine, clamp(lines, 0., 1.) * mix(.5, .72, uMap));
                c *= mix(1., .62, uMap);
                float edge = smoothstep(290., 375., abs(vP.x)) + smoothstep(-1330., -1400., vP.z);
                c = haze(c, vD);
                gl_FragColor = vec4(mix(c, uFog, clamp(edge, 0., 1.)), 1.);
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
            uniform vec3 uGround, uLight, uRoute; uniform float uMap; uniform vec4 uTruck;
            varying vec2 vU; varying vec3 vP; varying float vD;
            float band(float at, float half_) { float w = fwidth(vU.x) * 1.2; return 1. - smoothstep(half_, half_ + w, abs(vU.x - at)); }
            void main() {
                vec3 asphalt = vec3(.018, .021, .026) + uGround * .3 + uLight * .025;
                float dash = step(fract(vU.y / 12.), .45);
                float paint = band(0., .018) * dash + band(-.9, .014) + band(.9, .014);
                vec2 to = vP.xz - uTruck.xy; vec2 dir = vec2(sin(uTruck.z), -cos(uTruck.z));
                float along = dot(to, dir); float side = abs(to.x * dir.y - to.y * dir.x);
                float beam = smoothstep(-1., 8., along) * exp(-along * .03) * (1. - smoothstep(.3, .7, side / (along + 5.))) * uTruck.w;
                float tail = exp(-dot(to + dir * 6.5, to + dir * 6.5) * .05) * uTruck.w;
                vec3 c = asphalt + vec3(.7, .54, .32) * beam * .5 + vec3(.5, .03, .015) * tail * .2;
                c = mix(c, vec3(.6, .62, .6) * (.28 + uLight * .7 + beam * 1.3), clamp(paint, 0., 1.) * .85);
                c = haze(c, vD);
                gl_FragColor = vec4(mix(c, uRoute, uMap), 1.);
                ${OUT}
            }`,
    }));
    return mesh;
}

function sky(uniforms) {
    const mesh = new Mesh(new SphereGeometry(1700, 32, 20), new ShaderMaterial({
        uniforms, side: BackSide, depthWrite: false,
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */`
            uniform vec3 uFog, uZenith, uGlow, uSun; varying vec3 vP;
            float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
            void main() {
                vec3 v = normalize(vP);
                vec3 c = mix(uFog, uZenith, smoothstep(-.02, .46, v.y));
                float near = max(dot(normalize(vec3(v.x, v.y * 1.8, v.z)), normalize(vec3(uSun.x, .02, uSun.z))), 0.);
                c += uGlow * (pow(near, 5.) * .55 + pow(near, 40.) * .5) * smoothstep(-.06, .04, v.y);
                c += (grain(gl_FragCoord.xy) - .5) * .006;
                gl_FragColor = vec4(c, 1.);
                ${OUT}
            }`,
    }));
    mesh.renderOrder = -2;
    mesh.frustumCulled = false;
    return mesh;
}

function stars() {
    const random = seeded(41);
    const at = [];
    for (let i = 0; i < 900; i++) {
        const [a, y] = [random() * Math.PI * 2, 0.06 + random() * 0.9];
        const r = Math.sqrt(1 - y * y);
        at.push(Math.cos(a) * r * 1500, y * 1500, Math.sin(a) * r * 1500);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
    const mesh = new Points(geometry, new PointsMaterial({ color: 0xdfe9f5, size: 1.6, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false }));
    mesh.renderOrder = -1;
    mesh.frustumCulled = false;
    return mesh;
}

/** Trees and reflector posts. They give the drive its sense of speed. */
function verge(plain, keepClear) {
    const group = new Group();
    const random = seeded(7);
    const [m, q, up, s, v] = [new Matrix4(), new Quaternion(), new Vector3(0, 1, 0), new Vector3(), new Vector3()];

    const posts = new InstancedMesh(new CylinderGeometry(0.06, 0.06, 1, 5), new MeshLambertMaterial({ color: 0xc9d0d4 }), 106);
    const eyes = new InstancedMesh(new PlaneGeometry(0.16, 0.24), new MeshBasicMaterial({ color: 0xf3b23a }), 106);
    for (let i = 0; i < 106; i++) {
        const z = START - 20 - (i >> 1) * 21;
        const x = roadX(z) + (i % 2 ? 1 : -1) * 6.1;
        q.setFromAxisAngle(up, roadYaw(z));
        posts.setMatrixAt(i, m.compose(v.set(x, roadY(z) + 0.2, z), q, s.set(1, 1, 1)));
        eyes.setMatrixAt(i, m.compose(v.set(x, roadY(z) + 0.55, z + 0.08), q, s.set(1, 1, 1)));
    }
    group.add(posts, eyes);

    const count = plain ? 130 : 420;
    const trunk = new InstancedMesh(new CylinderGeometry(0.12, 0.2, 2.4, 5).translate(0, 1.2, 0), new MeshLambertMaterial({ color: 0x3a322a }), count);
    const crown = new InstancedMesh(new IcosahedronGeometry(1.7, 1).scale(1, 0.72, 1).translate(0, 3.1, 0), new MeshLambertMaterial({ color: 0x31473b, flatShading: true }), count);
    const pine = new InstancedMesh(new ConeGeometry(1.5, 5.4, 6).translate(0, 3.2, 0), new MeshLambertMaterial({ color: 0x2a4038, flatShading: true }), count);
    let n = 0;
    while (n < count) {
        const z = mix(60, -1260, random());
        const side = random() < 0.5 ? -1 : 1;
        const off = 17 + random() ** 1.7 * 150;
        if (keepClear.some(([at, where, reach]) => where === side && z < at + reach && z > at - 14 && off < 44)) continue;
        const x = roadX(z) + side * off;
        const k = 0.8 + random() * 1.1;
        m.compose(v.set(x, height(x, z) - 0.2, z), q.setFromAxisAngle(up, random() * 6), s.set(k, k * (0.9 + random() * 0.4), k));
        trunk.setMatrixAt(n, m);
        // Broadleaf on the plateau, pine as the hills come closer.
        const isPine = random() < smooth(500, 1100, -z);
        const none = new Matrix4().makeScale(0, 0, 0);
        crown.setMatrixAt(n, isPine ? none : m);
        pine.setMatrixAt(n, isPine ? m : none);
        n++;
    }
    group.add(trunk, crown, pine);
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
    const parts = { sky: sky(uniforms), stars: stars() };
    const group = new Group();
    group.add(parts.sky, parts.stars, ground(uniforms, plain), road(uniforms), verge(plain, keepClear), embers(embersAt));
    return { group, ...parts };
}
