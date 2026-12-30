// The live headquarters. It is lit by the bake, so a frame is mostly drawing.
import {
    BufferAttribute, Color, CubeCamera, DirectionalLight, HalfFloatType, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshStandardMaterial,
    PCFShadowMap, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, PointLight, Points, Quaternion, Scene, ShaderMaterial, Texture, Vector2, Vector3, Vector4,
    WebGLCubeRenderTarget, WebGLRenderer, WebGLRenderTarget, AdditiveBlending, BufferGeometry, DoubleSide,
} from 'three';
import { assemble, GRID } from './assemble.js';
import { createCity, createDust, createShafts } from './city.js';
import { createCourier } from './courier.js';
import { gather } from './files.js';
import { furnish } from './furniture.js';
import { createLens } from './lens.js';
import { createScreens } from './screens.js';
import { createSurfaces, dress } from './surfaces.js';

const SUN = new Vector3(0.42, 0.52, 0.86).normalize();
const ROUND = ['director', 'intake', 'reception', 'scheduling', 'servers'];
const breathe = () => new Promise((done) => setTimeout(done));

export async function createHeadquarters(canvas, { assets = '/assets/', small = false, evening = 1, onLost, onSlow, still = false, plain = false } = {}) {
    const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: still });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.info.autoReset = false;

    const [bin, info, floorImage, painted] = await gather(assets).catch((error) => { renderer.dispose(); throw error; });
    const floorPicture = new Texture(floorImage);
    floorPicture.needsUpdate = true;
    const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
    const baked = bin;
    const grid = bytes(info.grid);
    const light = { range: new Vector3(...info.scale) };
    floorPicture.flipY = false;
    floorPicture.anisotropy = 4;
    await breathe();

    const shared = {
        small, uSqueeze: { value: 1 },
        uTime: { value: 0 }, uEvening: { value: evening }, uRain: { value: 0 }, uPixel: { value: 1 }, uGlowPower: { value: 1 },
        uSky: { value: new Vector3() }, uLamp: { value: new Vector3() }, uSun: { value: new Vector3() },
        tFloor: { value: floorPicture }, tMirror: { value: null }, uView: { value: new Vector2(1, 1) }, uMirror: { value: 1 },
    };
    const scene = new Scene();
    const surfaces = createSurfaces(shared, light, painted);
    await breathe();
    const plan = await assemble();
    if (plan.points * 3 !== baked.length) { renderer.dispose(); throw new Error('The baked light belongs to another version of the plan.'); }
    await breathe();

    const cast = new Set(['frame', 'white', 'oak', 'walnut', 'black', 'metal', 'stone', 'leaf', 'slat', 'wall', 'fabric']);
    for (const { material, geometry, start, count } of plan.meshes) {
        geometry.setAttribute('bake', new BufferAttribute(baked.subarray(start * 3, (start + count) * 3), 3, true));
        const mesh = new Mesh(geometry, surfaces.made[material]);
        mesh.castShadow = cast.has(material);
        mesh.receiveShadow = !['glow', 'warm', 'sign'].includes(material);
        scene.add(mesh);
    }
    const floor = new Mesh(new PlaneGeometry(24, 12).rotateX(-Math.PI / 2), surfaces.made.floor);
    const uv = floor.geometry.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * 24, uv.getY(i) * 12);
    floor.receiveShadow = true;
    scene.add(floor);

    // Light at any place in the room, for things that repeat or move.
    const pick = (dir, x, z, out) => {
        const gx = Math.min(GRID.w - 1.001, Math.max(0, x + 12));
        const gz = Math.min(GRID.h - 1.001, Math.max(0, z + 6));
        const [i, j] = [Math.floor(gx), Math.floor(gz)];
        const [fx, fz] = [gx - i, gz - j];
        const get = (a, b, c) => grid[(dir * GRID.w * GRID.h + b * GRID.w + a) * 3 + c] / 255;
        return out.set(...[0, 1, 2].map((c) => (get(i, j, c) * (1 - fx) + get(i + 1, j, c) * fx) * (1 - fz) + (get(i, j + 1, c) * (1 - fx) + get(i + 1, j + 1, c) * fx) * fz));
    };
    const sum = new Vector3();
    const sample = (x, z, up, side) => {
        pick(0, x, z, up);
        side.set(0, 0, 0);
        for (let d = 1; d < 5; d++) side.add(pick(d, x, z, sum));
        side.multiplyScalar(0.25);
    };

    // Furniture that appears more than once is drawn in one go.
    const chairs = [];
    const furniture = furnish();
    await breathe();
    for (const [name, parts] of Object.entries(furniture)) {
        const items = plan.list.filter((item) => item.model === name);
        const open = bytes(info.open[name]);
        if (open.length !== parts.reduce((sum, { geometry }) => sum + geometry.attributes.position.count, 0)) { renderer.dispose(); throw new Error(`The baked light belongs to another ${name}.`); }
        const [up, side] = [new Float32Array(items.length * 3), new Float32Array(items.length * 3)];
        const [a, b] = [new Vector3(), new Vector3()];
        items.forEach((item, i) => {
            sample(item.x, item.z, a, b);
            a.toArray(up, i * 3);
            b.toArray(side, i * 3);
        });
        let first = 0;
        for (const { look, geometry: g } of parts) {
            const n = g.attributes.position.count;
            g.setAttribute('open', new BufferAttribute(open.slice(first, first + n), 1, true));
            first += n;
            g.setAttribute('bakeUp', new InstancedBufferAttribute(up, 3));
            g.setAttribute('bakeSide', new InstancedBufferAttribute(side, 3));
            const mesh = new InstancedMesh(g, surfaces.copy(look), items.length);
            items.forEach((item, i) => mesh.setMatrixAt(i, stand(item)));
            mesh.castShadow = mesh.receiveShadow = true;
            mesh.frustumCulled = false;
            if (name === 'chair') chairs.push({ mesh, items });
            scene.add(mesh);
        }
        await breathe();
    }

    const glass = new MeshStandardMaterial({ color: 0xa9bfd2, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.07, depthWrite: false, side: DoubleSide });
    glass.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float edge = pow(1. - abs(dot(normalize(vViewPosition), normal)), 3.);
            diffuseColor.a = .05 + edge * .42; outgoingLight = reflectedLight.indirectSpecular * (1.2 + edge * 7.) + vec3(.012, .017, .022);\n#include <opaque_fragment>`);
    };
    for (const pane of plan.glass) {
        const mesh = new Mesh(new PlaneGeometry(...pane.size), glass);
        mesh.position.set(...pane.at);
        mesh.rotation.y = pane.turn;
        mesh.renderOrder = 3;
        scene.add(mesh);
    }

    const pictures = { operations: `${assets}site/work/hezzni-desk-760.webp`, dispatch: `${assets}site/work/loaders-desk.webp` };
    const screens = createScreens(plan.spots, shared, { pictures });
    scene.add(screens.mesh);
    const city = createCity(shared, { small });
    scene.add(city);
    const dust = createDust(shared, small ? 220 : 620);
    const shafts = createShafts(shared, SUN);
    const steam = createSteam(shared, plan.spots.steam);
    scene.add(dust, shafts, steam);
    scene.add(createLeds(shared, plan.spots));
    const courier = createCourier(shared, light, sample);
    scene.add(courier.group, courier.line);
    const board = createBoard(plan.spots, surfaces);
    scene.add(board.group);

    const sun = new DirectionalLight(0xffe6c4, 0);
    sun.position.copy(SUN).multiplyScalar(26);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 9, bottom: -9, near: 4, far: 48 });
    sun.shadow.normalBias = 0.03;
    sun.shadow.bias = -0.0006;
    sun.shadow.radius = 2.4;
    scene.add(sun, sun.target);
    // One moving light marks where work is happening.
    const beacon = new PointLight(0x6ea8ff, 0, 3.6, 1.7);
    scene.add(beacon);

    const camera = new PerspectiveCamera(40, 1, 0.12, 900);
    const lens = createLens(renderer, { samples: 4, small });
    squeeze(scene, shared);

    // Things too small to matter in a floor that is only half a mirror.
    const minor = [];
    scene.traverse((o) => { if (o.isMesh && ['leaf', 'book1', 'book2', 'book3', 'paper', 'ceramic', 'soil', 'bark', 'brass', 'art'].some((name) => o.material === surfaces.made[name])) minor.push(o); });
    if (small) {
        // On a phone the courier has its painted shade; the sun's shadows are drawn once.
        courier.group.traverse((o) => { o.castShadow = false; });
        minor.push(...chairs.map(({ mesh }) => mesh));
    }

    // A flipped camera draws what the floor reflects.
    const mirror = new WebGLRenderTarget(4, 4, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, samples: 0 });
    shared.tMirror.value = mirror.texture;
    const below = new PerspectiveCamera();
    const clip = new Plane(new Vector3(0, 1, 0), 0);
    const flip = new Matrix4().makeScale(1, -1, 1);
    function drawMirror() {
        below.projectionMatrix.copy(camera.projectionMatrix);
        below.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
        below.matrixAutoUpdate = false;
        // Mirror the eye, then flip the picture so it keeps the right winding.
        const e = camera.matrixWorld.clone().premultiply(flip).multiply(flip);
        below.matrix.copy(e);
        below.matrixWorld.copy(e);
        below.matrixWorldInverse.copy(e).invert();
        // Near plane on the floor, so nothing under it shows.
        const p = new Plane().copy(clip).applyMatrix4(below.matrixWorldInverse);
        const c = new Vector4(p.normal.x, p.normal.y, p.normal.z, p.constant);
        const m = below.projectionMatrix.elements;
        const q = new Vector4((Math.sign(c.x) + m[8]) / m[0], (Math.sign(c.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
        c.multiplyScalar(2 / c.dot(q));
        m[2] = c.x;
        m[6] = c.y;
        m[10] = c.z + 1;
        m[14] = c.w;
        const hidden = [floor, courier.line, dust, steam, shafts, ...minor];
        hidden.forEach((o) => { o.visible = false; });
        shared.uSqueeze.value = 0;
        renderer.setRenderTarget(mirror);
        renderer.clear();
        renderer.render(scene, below);
        shared.uSqueeze.value = 1;
        hidden.forEach((o) => { o.visible = true; });
    }

    // Reflections for metal, glass and varnish come from the room itself.
    const cube = new WebGLCubeRenderTarget(small ? 64 : 128, { type: HalfFloatType });
    const probe = new CubeCamera(0.2, 800, cube);
    probe.position.set(-1.5, 1.6, 0.2);
    const pmrem = new PMREMGenerator(renderer);
    let surroundings = null;
    // Changing the time of day redraws the reflections one side per frame, so nothing stutters.
    let side = -1;
    function reflectSoon() {
        if (side < 0) side = 0;
    }
    function reflectSide() {
        if (side < 0) return;
        if (side < 6) {
            const hidden = [dust, steam, shafts, courier.group, courier.line, city.getObjectByName('traffic')];
            hidden.forEach((o) => { o.visible = false; });
            shared.uMirror.value = 0;
            shared.uSqueeze.value = 0;
            if (!side) {
                probe.coordinateSystem = renderer.coordinateSystem;
                probe.updateCoordinateSystem();
                probe.updateMatrixWorld();
            }
            renderer.setRenderTarget(cube, side);
            renderer.clear();
            renderer.render(scene, probe.children[side]);
            shared.uMirror.value = plain ? 0 : 1;
            shared.uSqueeze.value = 1;
            hidden.forEach((o) => { o.visible = true; });
            side += 1;
            return;
        }
        side = -1;
        const next = pmrem.fromCubemap(cube.texture);
        scene.environment = next.texture;
        surroundings?.dispose();
        surroundings = next;
    }
    function reflect() {
        const hidden = [dust, steam, shafts, courier.group, courier.line, city.getObjectByName('traffic')];
        hidden.forEach((o) => { o.visible = false; });
        shared.uMirror.value = 0;
        shared.uSqueeze.value = 0;
        probe.update(renderer, scene);
        shared.uMirror.value = plain ? 0 : 1;
        shared.uSqueeze.value = 1;
        hidden.forEach((o) => { o.visible = true; });
        const next = pmrem.fromCubemap(cube.texture);
        scene.environment = next.texture;
        surroundings?.dispose();
        surroundings = next;
    }

    const size = new Vector2(0, 0);
    let scale = 1;
    function resize(w = canvas.clientWidth, h = canvas.clientHeight, ratio) {
        if (!w || !h) return;
        const dpr = ratio ?? Math.min(devicePixelRatio, plain ? 1 : 2, Math.sqrt((plain ? 1.1e6 : small ? 1.35e6 : 4.2e6) / (w * h))) * scale;
        const [W, HH] = [Math.max(2, Math.round(w * dpr)), Math.max(2, Math.round(h * dpr))];
        if (W === size.x && HH === size.y) return;
        size.set(W, HH);
        renderer.setPixelRatio(1);
        renderer.setSize(W, HH, false);
        lens.resize(W, HH);
        mirror.setSize(Math.round(W * (small ? 0.3 : 0.42)), Math.round(HH * (small ? 0.3 : 0.42)));
        shared.uView.value.set(W, HH);
        shared.uPixel.value = HH / 800;
        camera.aspect = W / HH;
    }

    // Evening is 0 at noon and 1 after dark; everything follows from it.
    let mood = evening;
    let moodTo = evening;
    let rainTo = evening > 0.5 ? 1 : 0;
    const tone = new Color();
    function applyMood() {
        const e = mood;
        const mixTo = (v, day, dusk) => v.set(...day.map((x, i) => x + (dusk[i] - x) * e));
        mixTo(shared.uSky.value, [8.2, 9.2, 10.6], [0.34, 0.5, 1.02]);
        mixTo(shared.uLamp.value, [0.9, 0.82, 0.72], [2.2, 1.86, 1.52]);
        mixTo(shared.uSun.value, [20, 16.4, 11.5], [0, 0, 0]);
        shared.uGlowPower.value = 1.7 + e * 2.9;
        shared.uEvening.value = e;
        sun.intensity = 5.4 * Math.max(0, 1 - e * 1.6);
        sun.color.copy(tone.setRGB(1, 0.86 - e * 0.2, 0.68 - e * 0.3));
    }
    applyMood();

    // The eye. Goals arrive from the page; the camera follows with some weight.
    const goal = { p: new Vector3(-10.6, 1.8, 1.2), t: new Vector3(3, 1.2, -0.2), fov: 42, focus: 8, blur: 0 };
    const now = { p: goal.p.clone(), t: goal.t.clone(), fov: goal.fov, focus: goal.focus, blur: goal.blur };
    const pointer = new Vector2();
    const drift = new Vector2();
    let ease = 3.2;
    let exposure = 1;
    const right = new Vector3();
    function look(view, { instant = false, ease: e = 3.2 } = {}) {
        goal.p.set(...view.p);
        goal.t.set(...view.t);
        goal.fov = view.fov ?? 42;
        goal.focus = view.focus ?? goal.p.distanceTo(goal.t);
        goal.blur = view.blur ?? 0;
        ease = e;
        if (instant) {
            now.p.copy(goal.p);
            now.t.copy(goal.t);
            Object.assign(now, { fov: goal.fov, focus: goal.focus, blur: goal.blur });
        }
    }

    let time = 0;
    let patrol = !still;
    let restUntil = 0.8;
    let round = 0;
    let shadowed = false;
    let mirrorDue = 0;
    function step(dt) {
        time += dt;
        shared.uTime.value = time;
        const k = 1 - Math.exp(-dt * ease);
        now.p.lerp(goal.p, k);
        now.t.lerp(goal.t, k);
        for (const key of ['fov', 'focus', 'blur']) now[key] += (goal[key] - now[key]) * k;
        drift.lerp(pointer, 1 - Math.exp(-dt * 2.4));
        if (Math.abs(mood - moodTo) > 0.002) {
            mood += (moodTo - mood) * (1 - Math.exp(-dt * 1.7));
            if (Math.abs(mood - moodTo) <= 0.002) mood = moodTo;
            applyMood();
            if (mood === moodTo) reflectSoon();
        }
        shared.uRain.value += (rainTo - shared.uRain.value) * (1 - Math.exp(-dt * 1.2));
        // With nothing else to do, the courier keeps up its round.
        if (patrol && !courier.driving && time > restUntil) {
            restUntil = Infinity;
            courier.go(ROUND[round++ % ROUND.length]).then(() => { restUntil = time + 2.6; });
        }
        courier.update(dt, time);
        board.update(dt);
        beacon.intensity += ((beacon.userData.to ?? 0) - beacon.intensity) * (1 - Math.exp(-dt * 4));
        // Now and then someone's chair settles a little.
        for (const { mesh, items } of chairs) {
            const i = Math.floor(time / 5) % items.length;
            const swing = Math.sin(Math.min(1, (time % 5) / 2.6) * Math.PI * 2) * 0.05 * Math.max(0, 1 - (time % 5) / 2.6);
            mesh.setMatrixAt(i, stand(items[i], swing));
            mesh.instanceMatrix.needsUpdate = true;
        }

        camera.position.copy(now.p);
        const reach = now.p.distanceTo(now.t);
        right.subVectors(now.t, now.p).normalize().cross(camera.up).normalize();
        const life = Math.min(0.2, reach * 0.02);
        camera.position.addScaledVector(right, drift.x * life * 1.5 + Math.sin(time * 0.21) * life * 0.7);
        camera.position.y = Math.max(0.35, camera.position.y - drift.y * life * 0.8 + Math.sin(time * 0.17 + 1) * life * 0.35);
        camera.lookAt(now.t);
        // Tall windows need a wider view to keep the same things in frame.
        const wide = 2 * Math.atan(Math.tan((now.fov * Math.PI) / 360) * Math.max(1, Math.min(1.75, 1.35 / camera.aspect))) * 180 / Math.PI;
        camera.fov = Math.min(74, wide);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
    }
    function draw() {
        renderer.info.reset();
        reflectSide();
        const lit = sun.intensity > 0.01;
        if (!mirrorDue || (lit && (!shadowed || (!small && !plain && courier.driving && !(mirrorDue % 2))))) {
            renderer.shadowMap.needsUpdate = true;
            shadowed = true;
        }
        if (!lit) shadowed = false;
        if (!(mirrorDue++ % (small ? 2 : 1)) && !plain) drawMirror();
        renderer.setRenderTarget(lens.scene);
        renderer.clear();
        renderer.render(scene, camera);
        lens.draw(camera, { time, focus: now.focus, blur: now.blur, exposure: exposure * (1.02 + mood * 0.12) });
    }

    // The plain picture: no reflections, no dust in the air, no lens. Everything else stays.
    function simplify() {
        plain = true;
        shared.uMirror.value = 0;
        [dust, steam, shafts].forEach((o) => { o.visible = false; });
        courier.group.traverse((o) => { o.castShadow = false; });
        lens.plain = true;
        shadowed = false;
        scale = 1;
        size.set(0, 0);
        resize();
    }
    // The real cost of a frame: reading one pixel back waits until the picture is finished.
    const drop = new Uint8Array(4);
    function cost(frames) {
        const gl = renderer.getContext();
        const from = performance.now();
        for (let i = 0; i < frames; i++) {
            step(0.016);
            draw();
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, drop);
        }
        return (performance.now() - from) / frames;
    }

    // Slower computers get fewer pixels before they get fewer frames. A phone that saves power
    // shows 30 frames a second whatever we do, so if fewer pixels don't help, they come back.
    let frame = 0;
    let last = 0;
    let running = false;
    let dead = false;
    let shown = 0;
    let slow = 0;
    let quick = 0;
    let skip = false;
    let capped = 0;
    let before = 0;
    let heavy = 0;
    let active = performance.now();
    const stats = { frames: 0, ms: 0 };
    const seen = new Uint8Array(32 * 18 * 4);
    function tick(at) {
        frame = requestAnimationFrame(tick);
        const dt = Math.max(0.001, Math.min(0.05, (at - last) / 1000 || 0.016));
        const calm = at - active > (small ? 700 : 3500) && (small || !courier.driving) && Math.abs(mood - moodTo) < 0.002;
        // At rest, half the frames are enough for rain and dust.
        if (calm && (skip = !skip)) return;
        // The plain picture is content with thirty a second.
        if (plain && at - last < 28) return;
        const gap = at - last;
        last = at;
        step(dt);
        api.onframe?.();
        draw();
        if (!(shown % 8)) lens.peek(seen);
        shown += 1;
        stats.frames = shown;
        stats.ms += (gap - stats.ms) * 0.06;
        // Very long frames, whatever their cause: step down for good instead of struggling on.
        if (!still && !calm && gap < 3000 && !document.hidden) {
            heavy = gap > 62 ? heavy + Math.min(gap, 600) : Math.max(0, heavy - 90);
            if (heavy > 1500) {
                heavy = 0;
                if (!plain) {
                    simplify();
                    onSlow?.(1);
                } else {
                    dispose();
                    onSlow?.(0);
                    onLost?.();
                    return;
                }
            }
        }
        if (shown > 40 && !calm && !still && !plain && gap < 200) {
            const limit = Math.max(24, capped * 1.4);
            slow = gap > limit ? slow + 1 : Math.max(0, slow - 1);
            quick = gap < Math.max(17.5, capped * 1.1) ? quick + 1 : 0;
            if (slow > 45) {
                slow = 0;
                if (before && stats.ms > before * 0.88 && stats.ms < 42) {
                    capped = stats.ms;
                    scale = 1;
                    before = 0;
                    resize();
                } else if (scale > 0.62) {
                    before = stats.ms;
                    scale *= 0.8;
                    resize();
                }
            }
            if (quick > 600 && scale < 1) { scale = Math.min(1, scale * 1.12); quick = 0; before = 0; resize(); }
        }
    }
    function run(on) {
        if (dead || on === running) return;
        running = on;
        if (on) {
            last = performance.now();
            frame = requestAnimationFrame(tick);
        } else {
            cancelAnimationFrame(frame);
        }
    }

    const lost = (event) => {
        event.preventDefault();
        dispose();
        onLost?.();
    };
    canvas.addEventListener('webglcontextlost', lost);
    const watcher = new ResizeObserver(() => resize());
    if (!still) watcher.observe(canvas);
    function dispose() {
        if (dead) return;
        run(false);
        dead = true;
        watcher.disconnect();
        canvas.removeEventListener('webglcontextlost', lost);
        scene.traverse((o) => {
            o.geometry?.dispose();
            o.material?.dispose?.();
            o.shadow?.dispose?.();
        });
        for (const { map, detail } of surfaces.textures) { map.dispose(); detail.dispose(); }
        [floorPicture, screens.texture, mirror, cube, surroundings, pmrem, lens].forEach((t) => t?.dispose());
        renderer.dispose();
    }

    resize(still ? 1280 : undefined, still ? 720 : undefined, still ? 1 : undefined);
    step(0.016);
    renderer.shadowMap.needsUpdate = true;
    // An empty reflection first, so that every shader is prepared once, in its final form.
    renderer.setRenderTarget(cube);
    renderer.clear();
    surroundings = pmrem.fromCubemap(cube.texture);
    scene.environment = surroundings.texture;
    renderer.setRenderTarget(lens.scene);
    await renderer.compileAsync(scene, camera).catch(() => {});
    await breathe();
    if (still) reflect();
    else {
        // Then the real one, a side at a time.
        side = 0;
        while (side >= 0) { reflectSide(); await breathe(); }
        if (plain) simplify();
        // Try it out behind the curtain. Nobody should have to watch a computer struggle.
        let ms = cost(1);
        await breathe();
        if (ms < 500) ms = Math.min(cost(2), cost(1));
        if (ms > 36 && !plain) {
            simplify();
            onSlow?.(1);
            await breathe();
            cost(1);
            ms = ms > 900 ? cost(1) : Math.min(cost(1), cost(1));
        }
        await breathe();
        if (ms > 62) {
            dispose();
            onSlow?.(0);
            throw new Error(`${Math.round(ms)} ms a frame is too slow`);
        }
    }

    const api = {
        onframe: null,
        /** What the picture looks like, 32 by 18, from the top left. */
        seen,
        get plain() { return plain; },
        camera, courier, screens, board, spots: plan.spots, stats, look, run, resize, dispose, renderer,
        point(x, y) { pointer.set(x, y); active = performance.now(); },
        wake() { active = performance.now(); },
        setEvening(value, { instant = false } = {}) {
            moodTo = value;
            rainTo = value > 0.5 ? 1 : 0;
            active = performance.now();
            if (instant) { mood = value; shared.uRain.value = rainTo; shadowed = false; applyMood(); reflect(); }
        },
        light(position, power = 1.5, hex = 0x6ea8ff) {
            if (position) { beacon.position.copy(position); beacon.color.setHex(hex); }
            beacon.userData.to = position ? power : 0;
            active = performance.now();
        },
        set exposure(v) { exposure = v; },
        set patrol(on) { patrol = on; restUntil = time + 0.6; },
        /** Draw a finished frame by hand, for stills and film. */
        shoot(dt = 0.016) { step(dt); draw(); },
        get info() { return { ...renderer.info.render, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries, scale, width: size.x, height: size.y }; },
    };
    return api;
}

// Bright lights next to dark walls make jagged edges when their pixels are averaged. Every
// surface therefore hands over its brightness squeezed below one, and the lens lets it out again.
function squeeze(scene, shared) {
    const last = ' gl_FragColor.rgb /= 1. + uSqueeze * max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); }';
    const wrap = (code) => `uniform float uSqueeze;\n${code.slice(0, code.lastIndexOf('}'))}${last}`;
    const seen = new Set();
    scene.traverse(({ material: m }) => {
        if (!m || seen.has(m)) return;
        seen.add(m);
        if (m.isShaderMaterial) {
            m.uniforms.uSqueeze = shared.uSqueeze;
            m.fragmentShader = wrap(m.fragmentShader);
            return;
        }
        const [inner, key] = [m.onBeforeCompile, m.customProgramCacheKey()];
        m.onBeforeCompile = (s, r) => {
            inner.call(m, s, r);
            s.uniforms.uSqueeze = shared.uSqueeze;
            s.fragmentShader = wrap(s.fragmentShader);
        };
        m.customProgramCacheKey = () => `${key}+squeeze`;
    });
}

const [spot, spinner, sizes, axis] = [new Vector3(), new Quaternion(), new Vector3(), new Vector3(0, 1, 0)];
const stand = (item, extra = 0) => new Matrix4().compose(spot.set(item.x, item.y, item.z), spinner.setFromAxisAngle(axis, item.turn + extra), sizes.setScalar(item.s));

// Status lights in the server room. They blink like real ones: rarely, and out of step.
function createLeds(shared, spots) {
    const units = Object.entries(spots).filter(([name]) => name.startsWith('unit:'));
    const position = [];
    const seed = [];
    const v = new Vector3();
    units.forEach(([, m], i) => {
        for (let j = 0; j < 7; j++) {
            v.set(-0.2 + j * 0.022 + (j > 3 ? 0.2 : 0), ((i * 7 + j) % 3) * 0.016 - 0.012, 0.004).applyMatrix4(m);
            position.push(v.x, v.y, v.z);
            seed.push(((i * 31 + j * 17) % 97) / 97);
        }
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    g.setAttribute('aSeed', new BufferAttribute(new Float32Array(seed), 1));
    const points = new Points(g, new ShaderMaterial({
        uniforms: shared, transparent: true, depthWrite: false, blending: AdditiveBlending,
        vertexShader: 'attribute float aSeed; uniform float uTime, uPixel; varying vec3 vC; void main(){ float beat = step(.32, fract(sin(floor(uTime * (1.5 + aSeed * 6.) + aSeed * 40.) * 12.98 + aSeed * 78.) * 43758.5)); vec3 c = aSeed < .62 ? vec3(.2, .55, 1.6) : aSeed < .93 ? vec3(.2, 1.3, .65) : vec3(1.5, .7, .2); vC = c * (.25 + beat * 1.2); vec4 v = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uPixel * 13. / -v.z, 1.3, 9.); }',
        fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vC * smoothstep(.5, .15, d), 1.); }',
    }));
    points.frustumCulled = false;
    return points;
}

function createSteam(shared, spotMatrix) {
    const g = new PlaneGeometry(0.12, 0.3, 1, 1);
    const mesh = new Mesh(g, new ShaderMaterial({
        uniforms: shared, transparent: true, depthWrite: false, side: DoubleSide,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; vec4 c = modelViewMatrix * vec4(0., position.y + .13, 0., 1.); c.x += position.x; gl_Position = projectionMatrix * c; }',
        fragmentShader: `uniform float uTime; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(41., 289.))) * 45758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
            void main(){ vec2 p = vUv; p.x += (n(vec2(p.y * 3. - uTime * .6, 1.)) - .5) * .5 * p.y; float a = n(vec2(p.x * 7., p.y * 4. - uTime * .7)) * n(vec2(p.x * 13. + 4., p.y * 7. - uTime * 1.1)); a *= smoothstep(.5, .1, abs(p.x - .5)) * smoothstep(0., .12, p.y) * smoothstep(1., .35, p.y); gl_FragColor = vec4(vec3(1.), a * .5); }`,
    }));
    mesh.position.setFromMatrixPosition(spotMatrix);
    mesh.renderOrder = 6;
    return mesh;
}

// The wooden week at the scheduling desk: Friday's place is open, or taken.
function createBoard(spots, surfaces) {
    const group = new Scene();
    const own = () => ({ uBakeUp: { value: new Vector3(0.6, 0.6, 0.4) }, uBakeSide: { value: new Vector3(0.5, 0.55, 0.35) } });
    const tile = (name, def) => {
        const g = new PlaneGeometry(0.086, 0.068);
        g.setAttribute('open', new BufferAttribute(new Float32Array(4).fill(1), 1));
        const mesh = new Mesh(g, surfaces.dressed({ ...def, own: own() }, 'mover'));
        mesh.applyMatrix4(spots[`tile:${name}`]);
        group.add(mesh);
        return mesh;
    };
    const open = tile('42', { color: 0x2f6df0, roughness: 0.4 });
    const others = [tile('11', { color: 0x2f6df0, roughness: 0.4 }), tile('33', { color: 0x2f6df0, roughness: 0.4 })];
    let full = false;
    let beat = 0;
    return {
        group,
        full(on) { full = on; },
        update(dt) {
            beat += dt;
            const pulse = 1 + Math.sin(beat * 3) * 0.05;
            open.visible = !full;
            open.scale.setScalar(pulse);
            others.forEach((mesh) => { mesh.visible = full; mesh.scale.setScalar(pulse); });
        },
    };
}
