// The engine: one renderer, one camera, one world. It draws only while something moves.
import { ACESFilmicToneMapping, Color, DirectionalLight, FogExp2, Group, HemisphereLight, MathUtils, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PMREMGenerator, MirroredRepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, SpotLight, Sprite, SpriteMaterial, CanvasTexture, TextureLoader, Vector3, Vector4, WebGLRenderer } from 'three';
import { clamp, height, land, mix, roadX, roadY, roadYaw, sky, smooth } from './land.js';
import { beside, containers, gantry, hoarding, milestone } from './things.js';
import { truck } from './truck.js';
import { boardSide, path, PLACES } from './journey.js';

// A clear summer day in the Alps: early afternoon, late afternoon, golden evening.
const DAY = {
    zenith: ['#1f58a4', '#2860a4', '#41689c'],
    fog: ['#a9c8e6', '#b4cae0', '#d6cfc8'],
    ground: ['#ffffff', '#fffaf0', '#fff6e6'],
    light: ['#fff0d8', '#ffe9ca', '#ffdcae'],
    line: ['#e9f0f2', '#eef0ea', '#fff3dc'],
    fill: ['#8db4e8', '#94b4de', '#a9b4cc'],
    tint: ['#ffffff', '#fffaf2', '#fff0dc'],
};
// sun and fill light the land; key and wrap light everything built, which is drawn through a film curve.
const LIGHTS = { sun: [1.95, 1.9, 1.75], fill: [0.5, 0.52, 0.55], key: [4.4, 4.3, 4], wrap: [1.5, 1.5, 1.5], room: [0.85, 0.85, 0.85], beam: [0.1, 0.12, 0.2], density: [0.0009, 0.001, 0.0012] };
const day = Object.fromEntries(Object.entries(DAY).map(([key, list]) => [key, list.map((c) => new Color(c))]));
const three = (list, t) => (t < 0.5 ? mix(list[0], list[1], t * 2) : mix(list[1], list[2], t * 2 - 1));

/** What chrome, lacquer and glass reflect: the same sky and mountains, a sunlit meadow, the road, and the sun itself. */
function surroundings(gl, uniforms) {
    const room = new Scene();
    const dome = sky(uniforms, 'if (v.y < 0.) c = mix(vec3(.11, .15, .05), vec3(.1, .1, .1), smoothstep(.12, .5, -v.y)) * (1.5 - .8 * smoothstep(.0, .8, -v.y));');
    dome.scale.setScalar(0.03);
    const sun = new Mesh(new SphereGeometry(2.6, 16, 12), new MeshBasicMaterial({ color: new Color('#fff0d4').multiplyScalar(60) }));
    sun.position.copy(uniforms.uKey.value).multiplyScalar(40);
    room.add(dome, sun);
    const maker = new PMREMGenerator(gl);
    const { texture } = maker.fromScene(room, 0.006);
    maker.dispose();
    room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    return texture;
}

function dot() {
    const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
    const pen = canvas.getContext('2d');
    pen.fillStyle = '#0d1620'; pen.beginPath(); pen.arc(32, 32, 28, 0, 7); pen.fill();
    pen.fillStyle = '#fff'; pen.beginPath(); pen.arc(32, 32, 18, 0, 7); pen.fill();
    return new CanvasTexture(canvas);
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param options names: the stops in page order; level: 1 plain, 2 everything; content: words and pictures for the world
 */
export async function createWorld(canvas, { names, level, content, onSlow }) {
    // Signs are painted once, so their typeface has to be here first.
    await Promise.race([
        Promise.all([document.fonts.load('800 80px Overpass', 'N-5'), document.fonts.load('600 60px Overpass', 'N-5')]),
        new Promise((done) => { setTimeout(done, 2500); }),
    ]).catch(() => {});

    let plain = level < 2;
    const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    gl.toneMapping = ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
    gl.shadowMap.enabled = !plain;
    gl.shadowMap.type = PCFShadowMap;
    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.3, 2400);
    scene.fog = new FogExp2(0x101b2b, 0.006);

    const uniforms = {
        uFog: { value: new Color() }, uZenith: { value: new Color() }, uTint: { value: new Color(1, 1, 1) }, uAlps: { value: null }, uShade: { value: null }, uGround: { value: new Color() },
        uLight: { value: new Color() }, uLine: { value: new Color() }, uRoute: { value: new Color('#ffc43d') },
        uDensity: { value: 0.006 }, uMap: { value: 0 }, uKey: { value: new Vector3(0.48, 0.58, 0.66).normalize() }, uFill: { value: new Color() }, uTruck: { value: new Vector4() },
    };
    const sides = PLACES.boards.map((z, i) => [z, boardSide(i), 32]);
    // The skyline is a picture made from survey data (see docs/site.md). Its light comes from the same side as uKey.
    const loader = new TextureLoader();
    const small = plain || innerWidth < 900 || gl.capabilities.maxTextureSize < 8192;
    const alps = await loader.loadAsync(`${content.pictures}alps${small ? '-small' : ''}.webp`);
    alps.colorSpace = SRGBColorSpace;
    alps.wrapS = MirroredRepeatWrapping;
    alps.anisotropy = 4;
    uniforms.uAlps.value = alps;
    uniforms.uZenith.value.set(DAY.zenith[0]);
    uniforms.uFog.value.set(DAY.fog[0]);
    scene.environment = surroundings(gl, uniforms);
    const at3 = (z, off, tall, wide) => ({ x: roadX(z) + off, z, tall, wide, solid: true });
    const standing = [
        ...PLACES.stones.map(([z, off]) => at3(z, off, 2.1, 0.9)), at3(PLACES.yard, 20, 9, 6.5), ...PLACES.boards.map((z, i) => at3(z, boardSide(i) * 17, 11, 6.5)),
        ...Array.from({ length: 106 }, (_, i) => { const z = 70 - (i >> 1) * 21; return at3(z, i % 2 ? 6.1 : -6.1, 0.7, 0.12); }),
    ];
    const world = land(uniforms, { gl, plain, standing, embersAt: PLACES.boards[0] - 4, keepClear: [...sides, [PLACES.yard, 1, 36], ...PLACES.stones.map(([z, off]) => [z, Math.sign(off), 14])] });
    scene.add(world.group);

    const sun = new DirectionalLight(0xffffff, 1);
    // The sun stands over the viewer's right shoulder.
    sun.castShadow = !plain;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 40 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    const fill = new HemisphereLight(0xffffff, 0x4a5a30, 1);
    const beam = new SpotLight(0xffdca6, 0, 75, 0.5, 0.7, 1.1);
    scene.add(sun, sun.target, fill, beam, beam.target);

    const lorry = truck();
    scene.add(lorry.group);
    PLACES.stones.forEach(([z, off, i]) => scene.add(beside(milestone(content.stones[i]), z, off, off > 0 ? -0.22 : 0.22)));
    scene.add(beside(containers(content.containers), PLACES.yard, 20, -0.42));
    scene.add(beside(gantry(content.signs), PLACES.gantry, 0));

    const boards = PLACES.boards.map((z, i) => {
        const board = hoarding(loader, content.boards[i], () => wake());
        scene.add(beside(board.group, z, boardSide(i) * 17, -boardSide(i) * 0.42));
        return board;
    });

    // On the map at the end, every place passed on the way is marked.
    const pins = new Group();
    const pin = dot();
    for (const z of [-34, ...PLACES.stones.map(([at]) => at), PLACES.yard, ...PLACES.boards, PLACES.gantry]) {
        const mark = new Sprite(new SpriteMaterial({ map: pin, sizeAttenuation: false, transparent: true, depthTest: false, fog: false }));
        mark.position.set(roadX(z), roadY(z) + 2, z);
        mark.scale.setScalar(0.017);
        pins.add(mark);
    }
    scene.add(pins);

    const sample = path(names);
    const firstBoard = names.indexOf('emberlog');
    const [eye, aim, tint] = [new Vector3(), new Vector3(), new Color()];
    let [w, h, tall, ratio] = [1, 1, false, 1];
    let [goal, at] = [0, 0];
    const lean = { x: 0, y: 0, gx: 0, gy: 0 };
    let [frame, before, slow, running, dead] = [0, 0, 0, true, false];

    const tone = (key, t) => (t < 0.5 ? tint.copy(day[key][0]).lerp(day[key][1], t * 2) : tint.copy(day[key][1]).lerp(day[key][2], t * 2 - 1));

    function pose() {
        const k = sample(at);
        eye.set(roadX(k.z) + k.x + lean.x * 0.5, roadY(k.z) + k.y - lean.y * 0.25, k.z);
        eye.y = Math.max(eye.y, height(eye.x, eye.z) + 1.3);
        aim.set(roadX(k.tz) + k.tx, roadY(k.tz) + k.ty, k.tz);
        camera.position.copy(eye);
        camera.lookAt(aim);
        // A narrow screen sees as much from side to side as a wide one would need, and keeps the subject in its upper half.
        const across = MathUtils.degToRad(tall ? 33 : 40);
        const need = MathUtils.radToDeg(2 * Math.atan(Math.tan(across / 2) / camera.aspect));
        camera.fov = Math.min(74, Math.max(k.fov, need));
        if (tall) camera.setViewOffset(w, h, 0, h * 0.225, w, h);
        else camera.setViewOffset(w, h, -k.shift * w, 0, w, h);
        camera.updateProjectionMatrix();

        lorry.drive(k.truck);
        const yaw = roadYaw(k.truck);
        const cab = lorry.group.position;
        uniforms.uTruck.value.set(cab.x, cab.z, -yaw, three(LIGHTS.beam, k.time) * (1 - k.map));
        beam.position.set(cab.x - Math.sin(yaw) * 5, cab.y + 1.6, cab.z - Math.cos(yaw) * 5);
        beam.target.position.set(cab.x - Math.sin(yaw) * 40, cab.y + 0.6, cab.z - Math.cos(yaw) * 40);
        beam.intensity = 150 * three(LIGHTS.beam, k.time);

        uniforms.uZenith.value.copy(tone('zenith', k.time));
        uniforms.uTint.value.copy(tone('tint', k.time));
        uniforms.uGround.value.copy(tone('ground', k.time));
        uniforms.uLight.value.copy(tone('light', k.time));
        uniforms.uLine.value.copy(tone('line', k.time));
        uniforms.uFog.value.copy(tone('fog', k.time));
        uniforms.uMap.value = clamp(k.map);
        uniforms.uDensity.value = mix(three(LIGHTS.density, k.time), 0.00075, smooth(0, 1, k.map));
        uniforms.uFill.value.copy(tone('fill', k.time)).multiplyScalar(three(LIGHTS.fill, k.time) * 1.9);
        scene.fog.color.copy(uniforms.uFog.value);
        scene.fog.density = uniforms.uDensity.value;
        sun.color.copy(uniforms.uLight.value);
        uniforms.uLight.value.multiplyScalar(three(LIGHTS.sun, k.time) * 1.7);
        sun.intensity = three(LIGHTS.key, k.time);
        sun.target.position.copy(cab).setY(cab.y + 1.6);
        sun.position.copy(sun.target.position).addScaledVector(uniforms.uKey.value, 20);
        fill.color.copy(tone('fill', k.time));
        fill.intensity = three(LIGHTS.wrap, k.time);
        scene.environmentIntensity = three(LIGHTS.room, k.time);
        lorry.glow.opacity = three(LIGHTS.beam, k.time) * (1 - k.map);
        world.far.position.copy(eye);
        pins.visible = k.map > 0.35;
        for (const mark of pins.children) mark.material.opacity = smooth(0.35, 0.9, k.map);

        boards.forEach((board, i) => { if (Math.abs(at - firstBoard - i) < 2.6) board.show(); });
    }

    function draw(now) {
        frame = 0;
        if (dead || !running) return;
        const gap = before ? now - before : 16;
        const dt = Math.min(gap, 60) / 1000;
        before = now;
        at += (goal - at) * (1 - Math.exp(-dt * 5.5));
        lean.x += (lean.gx - lean.x) * (1 - Math.exp(-dt * 3));
        lean.y += (lean.gy - lean.y) * (1 - Math.exp(-dt * 3));
        const moving = Math.abs(goal - at) > 0.0004 || Math.abs(lean.gx - lean.x) + Math.abs(lean.gy - lean.y) > 0.004;
        if (!moving) at = goal;
        pose();
        gl.render(scene, camera);
        // Frames that stay slow: draw fewer pixels, then hand over to the still pictures.
        if (gap < 2000 && !document.hidden) {
            slow = gap > 48 ? slow + Math.min(gap, 400) : Math.max(0, slow - 60);
            if (slow > 1600) {
                slow = 0;
                if (ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.7); size(); } else { onSlow('the road took too long to draw'); return; }
            }
        }
        if (moving) wake(); else before = 0;
    }
    function wake() { if (!frame && !dead && running) frame = requestAnimationFrame(draw); }

    function size() {
        w = canvas.clientWidth || innerWidth;
        h = canvas.clientHeight || innerHeight;
        tall = w < 900;
        gl.setPixelRatio(ratio);
        gl.setSize(w, h, false);
        camera.aspect = w / h;
        wake();
    }
    ratio = Math.min(devicePixelRatio || 1, plain ? 1 : innerWidth < 900 ? 1.5 : 1.75);
    size();
    pose();
    // Prepare every shader before anyone sees the first frame.
    await gl.compileAsync(scene, camera).catch(() => {});

    const lost = (event) => { event.preventDefault(); onSlow('the graphics context was lost'); };
    canvas.addEventListener('webglcontextlost', lost);
    const visible = () => { running = !document.hidden; before = 0; wake(); };
    document.addEventListener('visibilitychange', visible);

    return {
        go(value, now = false) { goal = value; if (now) at = value; wake(); },
        lean(x, y) { lean.gx = x; lean.gy = y; wake(); },
        size,
        /** Used by the tests: where the camera is heading and what the last frame cost. */
        state: () => ({ at, goal, idle: !frame, calls: gl.info.render.calls, triangles: gl.info.render.triangles, ratio }),
        dispose() {
            dead = true;
            cancelAnimationFrame(frame);
            document.removeEventListener('visibilitychange', visible);
            canvas.removeEventListener('webglcontextlost', lost);
            scene.traverse((o) => {
                o.geometry?.dispose();
                for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.emissiveMap?.dispose(); m.alphaMap?.dispose(); m.normalMap?.dispose(); m.bumpMap?.dispose(); m.dispose(); }
                if (o.isInstancedMesh) o.dispose();
            });
            for (const map of [scene.environment, uniforms.uAlps.value, uniforms.uShade.value]) map.dispose();
            sun.shadow.map?.dispose();
            gl.dispose();
        },
    };
}
