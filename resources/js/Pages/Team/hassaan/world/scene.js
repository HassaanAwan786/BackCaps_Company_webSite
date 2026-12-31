// The engine: one renderer, one camera, one world. It draws only while something moves.
import { Color, DirectionalLight, FogExp2, Group, HemisphereLight, MathUtils, PerspectiveCamera, Scene, SpotLight, Sprite, SpriteMaterial, CanvasTexture, TextureLoader, Vector3, Vector4, WebGLRenderer } from 'three';
import { clamp, height, land, mix, roadX, roadY, roadYaw, smooth } from './land.js';
import { beside, containers, gantry, hoarding, milestone, truck } from './things.js';
import { boardSide, path, PLACES } from './journey.js';

// Three times of day: night, first light, sunrise.
const DAY = {
    zenith: ['#050912', '#12243d', '#2c5078'],
    fog: ['#101b2b', '#38526b', '#d39a78'],
    ground: ['#22303a', '#37494c', '#3b4c4e'],
    light: ['#4a6a94', '#6e8ba6', '#e9b184'],
    glow: ['#07101c', '#3d3a42', '#d98a4e'],
    line: ['#6d8aa3', '#8fa9b5', '#d9c7a6'],
    fill: ['#5e7ea6', '#9db6c8', '#c3cbd6'],
};
const LIGHTS = { sun: [0.7, 1.1, 2.4], fill: [0.75, 1.35, 1.7], beam: [1, 0.75, 0.15], stars: [0.95, 0.25, 0], density: [0.0062, 0.0044, 0.0024] };
const day = Object.fromEntries(Object.entries(DAY).map(([key, list]) => [key, list.map((c) => new Color(c))]));
const three = (list, t) => (t < 0.5 ? mix(list[0], list[1], t * 2) : mix(list[1], list[2], t * 2 - 1));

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
    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.3, 2400);
    scene.fog = new FogExp2(0x101b2b, 0.006);

    const uniforms = {
        uFog: { value: new Color() }, uZenith: { value: new Color() }, uGlow: { value: new Color() }, uGround: { value: new Color() },
        uLight: { value: new Color() }, uLine: { value: new Color() }, uRoute: { value: new Color('#ffc43d') },
        uSun: { value: new Vector3(0.42, 0.3, -0.86).normalize() }, uDensity: { value: 0.006 }, uMap: { value: 0 }, uTruck: { value: new Vector4() },
    };
    const sides = PLACES.boards.map((z, i) => [z, boardSide(i), 32]);
    const world = land(uniforms, { plain, embersAt: PLACES.boards[0] - 4, keepClear: [...sides, [PLACES.yard, 1, 36], ...PLACES.stones.map(([z, off]) => [z, Math.sign(off), 14])] });
    scene.add(world.group);

    const sun = new DirectionalLight(0xffffff, 1);
    sun.position.set(0.42, 0.9, 0.35);
    const fill = new HemisphereLight(0xffffff, 0x1a2024, 1);
    const beam = new SpotLight(0xffdca6, 0, 75, 0.5, 0.7, 1.1);
    scene.add(sun, fill, beam, beam.target);

    const lorry = truck();
    scene.add(lorry.group);
    PLACES.stones.forEach(([z, off, i]) => scene.add(beside(milestone(content.stones[i]), z, off, off > 0 ? -0.22 : 0.22)));
    scene.add(beside(containers(content.containers), PLACES.yard, 20, -0.42));
    scene.add(beside(gantry(content.signs), PLACES.gantry, 0));

    const loader = new TextureLoader();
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
        beam.intensity = 60 * three(LIGHTS.beam, k.time);

        uniforms.uZenith.value.copy(tone('zenith', k.time));
        uniforms.uGlow.value.copy(tone('glow', k.time));
        uniforms.uGround.value.copy(tone('ground', k.time));
        uniforms.uLight.value.copy(tone('light', k.time));
        uniforms.uLine.value.copy(tone('line', k.time));
        uniforms.uFog.value.copy(tone('fog', k.time));
        uniforms.uMap.value = clamp(k.map);
        uniforms.uDensity.value = mix(three(LIGHTS.density, k.time), 0.00075, smooth(0, 1, k.map));
        scene.fog.color.copy(uniforms.uFog.value);
        scene.fog.density = uniforms.uDensity.value;
        sun.color.copy(uniforms.uLight.value);
        sun.intensity = three(LIGHTS.sun, k.time) * 1.5;
        fill.color.copy(tone('fill', k.time));
        fill.intensity = three(LIGHTS.fill, k.time) * 1.5;
        world.sky.position.copy(eye);
        world.stars.position.copy(eye);
        world.stars.material.opacity = three(LIGHTS.stars, k.time);
        world.stars.visible = world.stars.material.opacity > 0.01;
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
                for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.emissiveMap?.dispose(); m.alphaMap?.dispose(); m.dispose(); }
                if (o.isInstancedMesh) o.dispose();
            });
            gl.dispose();
        },
    };
}
