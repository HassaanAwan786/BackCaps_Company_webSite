// The live office. It draws while something changes, gathers soft light for about a
// second once things settle, and then stops: there is no loop while nothing moves.
import {
    Color, DirectionalLight, HalfFloatType, HemisphereLight, Mesh, NoBlending, OrthographicCamera, PCFShadowMap,
    PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderMaterial, SpotLight, Vector2, Vector3,
    WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMaterials } from './materials.js';
import { buildRoom, buildWork, DESK_TOP, DESKS, TABLE } from './room.js';

const deg = Math.PI / 180;

// Where the camera looks (t), from which side (a, degrees left of straight on) and how
// high (e), and how much of the room has to fit (w by h, metres).
export const VIEWS = {
    wide: {
        overview: { t: [0.02, 0.47, -0.26], a: 38, e: 30, w: 12.9, h: 8.5 },
        intake: { t: [-2.55, 0.74, 0.9], a: 27, e: 32, w: 3.5, h: 2.25 },
        scheduling: { t: [-1.0, 0.86, -1.2], a: 21, e: 27, w: 2.8, h: 1.8 },
        review: { t: [2.3, 0.56, 0.55], a: 31, e: 36, w: 3.5, h: 2.25 },
    },
    tall: {
        overview: { t: [0, 0.56, -0.26], a: 40, e: 33, w: 11.7, h: 7.6 },
        intake: { t: [-2.55, 0.84, 1.0], a: 27, e: 36, w: 1.95, h: 1.9 },
        scheduling: { t: [-1.1, 0.95, -1.2], a: 19, e: 29, w: 1.75, h: 1.7 },
        review: { t: [2.28, 0.5, 0.7], a: 29, e: 40, w: 2.2, h: 2.1 },
    },
    // The portfolio looks at the same room from the reviewer's side of the table.
    desk: {
        overview: { t: [2.18, 0.5, 0.72], a: -24, e: 27, w: 2.3, h: 1.45 },
        intake: { t: [-2.6, 0.9, 1.05], a: 44, e: 24, w: 1.8, h: 1.15 },
        scheduling: { t: [-1.02, 0.98, -1.2], a: 34, e: 21, w: 1.7, h: 1.1 },
        review: { t: [2.26, 0.46, 0.78], a: -16, e: 43, w: 1.35, h: 0.88 },
    },
};
export const STEPS = ['overview', 'intake', 'scheduling', 'review'];

const onDesk = (i, x, z) => {
    const { x: ox, z: oz, turn } = DESKS[i];
    return [ox + x * Math.cos(turn) + z * Math.sin(turn), DESK_TOP, oz - x * Math.sin(turn) + z * Math.cos(turn)];
};
const TRAY = onDesk(0, 0.3, 0.06);
const REST = [
    { p: onDesk(0, -0.14, 0.2), r: DESKS[0].turn + 0.12 },
    { p: onDesk(1, 0.4, 0.17), r: DESKS[1].turn - 0.16 },
    { p: [TABLE.x + 0.06, TABLE.top + 0.002, TABLE.z + 0.02], r: 0.14 },
];

// Everything that can change, as plain numbers, so any move can be interrupted half way.
function poseFor(step, conflict, set) {
    const view = VIEWS[set][STEPS[step]];
    const place = REST[[0, 0, 1, 2][step]];
    const c = conflict ? 1 : 0;
    return {
        tx: view.t[0], ty: view.t[1], tz: view.t[2], a: view.a, e: view.e, w: view.w, h: view.h,
        fx: place.p[0], fy: place.p[1], fz: place.p[2], fr: place.r,
        open: step === 3 ? 1 : 0,
        slip: step === 0 ? 0 : 1,
        lamp0: step === 1 ? 1 : 0, lamp1: step === 2 ? 1 : 0, lamp2: step === 3 ? 1 : 0,
        slot: step >= 2 && !c ? 1 : 0,
        full: step >= 2 ? c : 0,
        card0: step === 3 ? 1 : 0, card1: step === 3 ? c : 0,
    };
}

const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

export async function createOffice(canvas, { assets = '/assets/office/', set = 'wide', step = 0, small = false, onLost } = {}) {
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.setClearColor(0x000000, 0);

    const scene = new Scene();
    const camera = new PerspectiveCamera(20, 1, 1, 80);
    const m = createMaterials();

    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    let gltf;
    try {
        gltf = await loader.loadAsync(`${assets}office.glb`);
    } catch (error) {
        renderer.dispose();
        throw error;
    }
    const models = Object.fromEntries(gltf.scene.children.map((node) => [node.name, node]));
    dress(models, m);
    const { room, week } = buildRoom(scene, m, models);
    const work = buildWork(room, m);

    const pmrem = new PMREMGenerator(renderer);
    const surroundings = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = surroundings.texture;
    scene.environmentIntensity = 0.24;
    pmrem.dispose();

    // Late morning sun through the glazing, and a sky that is sampled from all sides at rest.
    const SUN = new Vector3(7.6, 6.3, 2.5);
    const sun = new DirectionalLight(0xffead0, 3.9);
    const sky = new DirectionalLight(0xffffff, 1.5);
    const hemi = new HemisphereLight(0xf5f3ee, 0xd8b998, 0.95);
    const extent = 6.6;
    for (const [light, size] of [[sun, small ? 1024 : 2048], [sky, small ? 512 : 1024]]) {
        light.castShadow = true;
        light.shadow.mapSize.set(size, size);
        Object.assign(light.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 1, far: 30 });
        light.shadow.normalBias = 0.022;
        light.shadow.bias = -0.0004;
        scene.add(light, light.target);
    }
    scene.add(hemi);
    const lamps = DESKS.map(({ x, z, turn }, i) => {
        const [lx, lz] = i ? [-0.3, -0.26] : [0.3, -0.32];
        const light = new PointLight(0xffb066, 0, 2.6, 1.6);
        light.position.set(x + lx * Math.cos(turn) + lz * Math.sin(turn), DESK_TOP + 0.36, z - lx * Math.sin(turn) + lz * Math.cos(turn));
        scene.add(light);
        return light;
    });
    const pool = new SpotLight(0xffca8c, 0, 4, 0.44, 0.75, 1.2);
    pool.position.set(TABLE.x + 0.25, 2.5, TABLE.z - 0.35);
    pool.target.position.set(TABLE.x, TABLE.top, TABLE.z);
    scene.add(pool, pool.target);

    // Averaging buffers
    const size = new Vector2(1, 1);
    const target = () => new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
    const live = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
    const still = target();
    let sum = target();
    let spare = target();
    const flatCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new Mesh(new PlaneGeometry(2, 2));
    quad.frustumCulled = false;
    const flatScene = new Scene();
    flatScene.add(quad);
    const blend = new ShaderMaterial({
        blending: NoBlending, depthTest: false, depthWrite: false,
        uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } },
        vertexShader: QUAD,
        fragmentShader: 'uniform sampler2D a, b; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = mix(texture2D(a, vUv), texture2D(b, vUv), k); }',
    });
    const output = new ShaderMaterial({
        blending: NoBlending, depthTest: false, depthWrite: false,
        uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, exposure: { value: 0.92 } },
        vertexShader: QUAD,
        // Khronos neutral tone mapping, so the timber and copper keep their hue.
        fragmentShader: `uniform sampler2D a, b; uniform float k, exposure; varying vec2 vUv;
        vec3 neutral(vec3 c){
            float x = min(c.r, min(c.g, c.b));
            float offset = x < .08 ? x - 6.25 * x * x : .04;
            c -= offset;
            float peak = max(c.r, max(c.g, c.b));
            const float start = .76;
            if (peak < start) return c;
            float d = 1. - start;
            float to = 1. - d * d / (peak + d - start);
            c *= to / peak;
            return mix(c, vec3(to), 1. - 1. / (.15 * (peak - to) + 1.));
        }
        void main(){
            vec4 c = mix(texture2D(a, vUv), texture2D(b, vUv), k);
            vec3 rgb = c.a > .0001 ? c.rgb / c.a : vec3(0.);
            rgb = clamp(neutral(rgb * exposure), 0., 1.);
            rgb = mix(rgb * 12.92, 1.055 * pow(rgb, vec3(1. / 2.4)) - .055, step(.0031308, rgb));
            gl_FragColor = vec4(rgb * c.a, c.a);
        }`,
    });
    const pass = (material, to) => {
        quad.material = material;
        renderer.setRenderTarget(to);
        renderer.render(flatScene, flatCamera);
    };

    let current = poseFor(step, false, set);
    let from = current;
    let goal = current;
    let began = 0;
    let duration = 0;
    let samples = 0;
    let frame = 0;
    let visible = true;
    let dead = false;
    let moving = false;
    let drawn = 0;
    const enough = small ? 40 : 64;

    const halton = (i, base) => {
        let f = 1;
        let r = 0;
        for (let n = i; n > 0; n = Math.floor(n / base)) {
            f /= base;
            r += f * (n % base);
        }
        return r;
    };

    function apply(p, t) {
        const lift = moving ? Math.sin(Math.min(1, t) * Math.PI) : 0;
        const travel = Math.hypot(goal.fx - from.fx, goal.fz - from.fz);
        work.folder.position.set(p.fx, p.fy + lift * Math.min(0.55, travel * 0.24), p.fz);
        work.folder.rotation.set(0, p.fr, -lift * Math.min(0.12, travel * 0.04));
        work.cover.rotation.z = p.open * 176 * deg;
        work.sheet.visible = p.open > 0.02;
        work.slip.position.set(TRAY[0], TRAY[1] + 0.022 + (1 - p.slip) * 0.42, TRAY[2] + (1 - p.slip) * 0.12);
        work.slip.rotation.set((1 - p.slip) * 0.5, DESKS[0].turn + 0.05, (1 - p.slip) * 0.24);
        work.slip.visible = p.slip > 0.02;
        work.slip.scale.setScalar(0.4 + 0.6 * Math.min(1, p.slip * 2.4));

        work.cards.forEach((card, i) => {
            const on = p[`card${i}`];
            // Side by side when there are two to choose from; alone otherwise.
            card.position.set(TABLE.x + 0.4 + i * 0.03, TABLE.top + (1 - on) * 0.3, TABLE.z - 0.06 + i * 0.15 - p.card1 * 0.07);
            card.rotation.y = 0.16 - i * 0.1;
            card.visible = on > 0.02;
            card.scale.setScalar(Math.max(0.001, on));
        });
        work.pen.visible = true;

        week.taken.visible = p.full > 0.02;
        week.taken.position.z = 0.008 + (1 - p.full) * 0.12;
        week.others.forEach((tile) => { tile.visible = p.full < 0.5; });
        week.choices.forEach((tile) => { tile.visible = p.full >= 0.5; });
        m.choice.opacity = Math.min(1, p.full * 2);
        m.slot.emissiveIntensity = p.slot * 0.55;
        m.choice.emissiveIntensity = p.full * 0.5;
        m.glow.forEach((shadeMaterial, i) => { shadeMaterial.emissiveIntensity = p[`lamp${i}`] * 1.7; });
        lamps.forEach((light, i) => { light.intensity = p[`lamp${i}`] * 1.5; });
        pool.intensity = p.lamp2 * 15;

        const { x: width, y: height } = size;
        const aspect = width / height;
        const reach = Math.tan((camera.fov * deg) / 2);
        const distance = Math.max(p.h / 2 / reach, p.w / 2 / (reach * aspect));
        const [a, e] = [p.a * deg, p.e * deg];
        camera.aspect = aspect;
        camera.near = Math.max(0.5, distance - 9);
        camera.far = distance + 16;
        camera.position.set(
            p.tx - Math.sin(a) * Math.cos(e) * distance,
            p.ty + Math.sin(e) * distance,
            p.tz + Math.cos(a) * Math.cos(e) * distance,
        );
        camera.lookAt(p.tx, p.ty, p.tz);
        camera.updateProjectionMatrix();
    }

    const warm = new Color(0xffe9d2);
    const cool = new Color(0xe9f1f7);
    function light(i) {
        if (i === null) {
            sun.position.copy(SUN);
            sky.position.set(1.4, 12, 1.6);
            sky.color.set(0xf6f3ee);
            sky.intensity = 0.62;
            hemi.intensity = 0.98;
            return;
        }
        // A soft-edged sun, and one direction of sky per frame. Averaged, that is real occlusion.
        const angle = halton(i + 1, 2) * Math.PI * 2;
        const radius = Math.sqrt(halton(i + 1, 3)) * 0.3;
        sun.position.copy(SUN).add(new Vector3(Math.cos(angle) * radius * 0.4, Math.sin(angle) * radius, Math.cos(angle) * radius));
        const up = 0.12 + 0.88 * halton(i + 1, 5);
        const around = halton(i + 1, 7) * Math.PI * 2;
        const out = Math.sqrt(1 - up * up);
        sky.position.set(Math.cos(around) * out * 12, up * 12, Math.sin(around) * out * 12);
        sky.color.copy(warm).lerp(cool, 0.5 + Math.cos(around) * out * 0.5);
        sky.intensity = 1.85;
        hemi.intensity = 0.5;
    }

    function renderScene(i) {
        light(i);
        if (i === null) camera.clearViewOffset();
        else camera.setViewOffset(size.x, size.y, halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5, size.x, size.y);
        renderer.setRenderTarget(live);
        renderer.clear();
        renderer.render(scene, camera);
    }

    function gather() {
        renderScene(samples);
        blend.uniforms.a.value = sum.texture;
        blend.uniforms.b.value = live.texture;
        blend.uniforms.k.value = 1 / (samples + 1);
        pass(blend, spare);
        [sum, spare] = [spare, sum];
        samples += 1;
    }

    function show(k) {
        output.uniforms.a.value = still.texture;
        output.uniforms.b.value = sum.texture;
        output.uniforms.k.value = k;
        pass(output, null);
    }

    const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

    function tick(now) {
        frame = 0;
        if (dead || !visible) return;
        drawn += 1;
        canvas.dataset.frames = drawn;
        if (moving) {
            const t = duration ? Math.min(1, (now - began) / duration) : 1;
            const k = ease(t);
            current = Object.fromEntries(Object.keys(goal).map((key) => [key, from[key] + (goal[key] - from[key]) * k]));
            if (t >= 1) moving = false;
            apply(current, t);
            samples = 0;
        }
        if (samples === 0) {
            renderScene(null);
            blend.uniforms.b.value = live.texture;
            blend.uniforms.k.value = 1;
            pass(blend, still);
        }
        if (moving) {
            show(0);
        } else {
            gather();
            // The first few samples are uneven, so they stay behind the moving picture.
            const k = Math.min(1, Math.max(0, (samples - 5) / 18));
            show(k * k * (3 - 2 * k));
        }
        canvas.dataset.state = moving ? 'moving' : samples < enough ? 'settling' : 'idle';
        if (moving || samples < enough) request();
    }
    function request() {
        if (!frame && !dead && visible) frame = requestAnimationFrame(tick);
    }

    function resize(width = canvas.clientWidth, height = canvas.clientHeight, ratio) {
        if (!width || !height || dead) return;
        const budget = small ? 750_000 : 1_900_000;
        const dpr = ratio ?? Math.min(devicePixelRatio, small ? 1.25 : 1.5, Math.sqrt(budget / (width * height)));
        const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)];
        if (w === size.x && h === size.y) return;
        size.set(w, h);
        renderer.setPixelRatio(1);
        renderer.setSize(w, h, false);
        [live, still, sum, spare].forEach((t) => t.setSize(w, h));
        apply(current, 1);
        samples = 0;
        request();
    }

    const lost = (event) => {
        event.preventDefault();
        dispose();
        onLost?.();
    };
    canvas.addEventListener('webglcontextlost', lost);
    const watcher = new ResizeObserver(() => resize());
    watcher.observe(canvas);
    const hush = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', hush);
    let onScreen = true;
    const seen = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        setVisible(onScreen);
    });
    seen.observe(canvas);

    function setVisible(on) {
        visible = on && onScreen && !document.hidden;
        if (visible && (moving || samples < enough)) request();
        else if (!visible && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    }

    function go(next, { conflict = false, instant = false } = {}) {
        from = current;
        goal = poseFor(next, conflict, set);
        began = performance.now();
        duration = instant ? 0 : 880;
        moving = true;
        request();
    }

    function dispose() {
        if (dead) return;
        dead = true;
        cancelAnimationFrame(frame);
        watcher.disconnect();
        seen.disconnect();
        document.removeEventListener('visibilitychange', hush);
        canvas.removeEventListener('webglcontextlost', lost);
        scene.traverse((o) => {
            o.geometry?.dispose();
            o.shadow?.dispose?.();
            for (const material of [o.material].flat()) {
                if (!material) continue;
                Object.values(material).forEach((value) => value?.isTexture && value.dispose());
                material.dispose();
            }
        });
        quad.geometry.dispose();
        blend.dispose();
        output.dispose();
        [live, still, sum, spare, surroundings].forEach((t) => t.dispose());
        renderer.dispose();
    }

    /** Draw one finished picture. Used to make the still images from the same scene. */
    function still_(next, { conflict = false, width, height, count = 256 }) {
        current = from = goal = poseFor(next, conflict, set);
        moving = false;
        visible = false;
        size.set(0, 0);
        resize(width, height, 1);
        apply(current, 1);
        samples = 0;
        while (samples < count) gather();
        show(1);
    }

    apply(current, 1);
    renderer.compile(scene, camera);
    resize();
    return { go, dispose, picture: still_, useSet(next) { set = next; } };
}

// Small corrections, so furniture from different sources belongs to one room.
function dress(models, m) {
    const recolour = (name, glsl) => models[name].traverse((o) => {
        if (!o.isMesh) return;
        o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${glsl}`);
        };
        o.material.customProgramCacheKey = () => name;
    });
    recolour('chair', `
        float cloth = smoothstep(.02, .16, diffuseColor.b - diffuseColor.r);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.40, .37, .31) * (diffuseColor.b * 1.15 + .12), cloth);`);
    // Oiled leather becomes warm off-white wool. The table shares its textures, so work on a copy.
    models.armchair.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();
        o.material.roughness = 1;
        o.material.metalness = 0;
    });
    recolour('armchair', `
        float tone = dot(diffuseColor.rgb, vec3(.5, .4, .1));
        diffuseColor.rgb = vec3(.83, .775, .68) * (.42 + .58 * smoothstep(0., .5, pow(tone, .42)));`);
    models.desk.traverse((o) => {
        if (!o.isMesh) return;
        const { r, b } = o.material.color;
        o.material.color.set(r > b * 1.4 ? 0xa87d56 : 0xd9d1c2);
    });
}
