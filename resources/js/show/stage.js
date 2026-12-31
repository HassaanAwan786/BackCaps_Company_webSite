// One small renderer shared by the project films. It draws a scene, copies it onto that
// project's own canvas, and does nothing at all while no film is on screen.
import { Color, DirectionalLight, Fog, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer } from 'three';
import { power } from '../power.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
export const part = (p, a, b) => ease((p - a) / (b - a));
export const mix = (a, b, t) => a + (b - a) * t;

/** Give the page a turn, so building a scene is never felt while scrolling. */
export const pause = () => new Promise((done) => { setTimeout(done, 12); });

/** Follow a list of camera stops: [when, position, target, field of view]. */
export function track(camera, stops, p) {
    let i = 0;
    while (i < stops.length - 2 && p > stops[i + 1][0]) i++;
    const [a, b] = [stops[i], stops[i + 1]];
    const t = part(p, a[0], b[0]);
    camera.position.set(...a[1].map((v, k) => mix(v, b[1][k], t)));
    aim.set(...a[2].map((v, k) => mix(v, b[2][k], t)));
    camera.fov = mix(a[3], b[3], t);
    return aim;
}
const aim = new Vector3();

let shared = null;
let making = null;
// Several stages can ask at the same moment; they all get the same one.
const renderer = () => (making ??= create());
async function create() {
    const gl = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    gl.toneMapping = NeutralToneMapping;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = PCFShadowMap;
    await pause();
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    await gl.compileAsync(room, new PerspectiveCamera()).catch(() => {});
    await pause();
    const surroundings = generator.fromScene(room, 0.03).texture;
    room.dispose?.();
    generator.dispose();
    shared = { gl, surroundings, lost: false, w: 0, h: 0 };
    gl.domElement.addEventListener('webglcontextlost', () => { shared.lost = true; });
    return shared;
}

const running = new Set();
let clock = 0;
let odd = false;
let heavy = 0;
function loop(now) {
    if (!running.size) { clock = 0; return; }
    requestAnimationFrame(loop);
    // Fast screens refresh 120 times a second; sixty pictures are enough and cost half as much.
    if (clock && now - clock < 12) return;
    const dt = clamp((now - (clock || now - 16)) / 1000, 0.001, 0.05);
    odd = !odd;
    // Full speed while scrolling, half speed while someone reads.
    const busy = [...running].some((s) => Math.abs(s.goal - s.progress) > 0.0004);
    if (odd && (!busy || (power.level < 2 && [...running].every((s) => s.small)))) return;
    const gap = clock ? now - clock : 0;
    clock = now;
    for (const s of running) s.frame(dt);
    // Long frames that keep coming: draw plainly first, then leave it to the pictures.
    if (busy && gap < 3000 && !document.hidden) {
        heavy = gap > 66 ? heavy + Math.min(gap, 600) : Math.max(0, heavy - 90);
        if (heavy > 1500) {
            heavy = 0;
            power.lower(power.level - 1, 'a project film took too long to draw');
        }
    }
}

/** @param {HTMLCanvasElement} canvas  @param build (ctx) => update(progress, seconds, dt) */
export async function stage(canvas, { colour, build, wide, light = {}, centred = false }) {
    const { gl, surroundings } = await renderer();
    await pause();
    const scene = new Scene();
    scene.background = new Color(colour);
    scene.environment = surroundings;
    scene.environmentIntensity = light.room ?? 0.5;
    const camera = new PerspectiveCamera(30, 1, 0.3, 160);
    const sky = new HemisphereLight(light.sky ?? 0xffffff, light.floor ?? colour, light.fill ?? 1.1);
    const sun = new DirectionalLight(light.sun ?? 0xfff1dc, light.power ?? 2.6);
    let plain = power.level < 2;
    sun.castShadow = !plain;
    const sharp = wide && !centred ? 2048 : 1024;
    sun.shadow.mapSize.set(sharp, sharp);
    sun.shadow.radius = 3;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    const reach = light.reach ?? 17;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: light.deep ?? 80 });
    scene.add(sky, sun, sun.target);
    const from = new Vector3(...(light.from ?? [-9, 15, 10]));
    const view = { centre: [0.5, 0.5], aim: new Vector3(), near: 18, far: 60 };
    scene.fog = new Fog(colour, view.near, view.far);
    const update = await build({ scene, camera, view, wide });

    const pen = canvas.getContext('2d', { alpha: false });
    let time = 0;
    let turn = 0;
    let [w, h] = [0, 0];
    const size = () => {
        const ratio = Math.min(devicePixelRatio, plain ? 0.85 : wide ? 1.6 : 1.75) * (wide && !centred ? Math.min(1, 1500 / innerWidth + 0.15) : 1);
        w = Math.round(canvas.clientWidth * ratio);
        h = Math.round(canvas.clientHeight * ratio);
        if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    };
    const watcher = new ResizeObserver(size);
    watcher.observe(canvas);
    size();

    const film = {
        goal: 0, progress: 0, scene, small: centred,
        draw(p, seconds, dt = 0) {
            if (shared.lost || !w || !h) return;
            update(p, seconds, dt);
            camera.aspect = w / h;
            camera.lookAt(view.aim);
            const [cx, cy] = centred ? [0.5, view.centre[1]] : view.centre;
            camera.setViewOffset(w, h, (0.5 - cx) * w, (0.5 - cy) * h, w, h);
            Object.assign(scene.fog, { near: view.near, far: view.far });
            sun.target.position.copy(view.aim).setY(0);
            sun.position.copy(sun.target.position).add(from);
            // One drawing buffer that only ever grows, so changing films costs nothing.
            if (shared.w < w || shared.h < h) {
                shared.w = Math.max(shared.w, w);
                shared.h = Math.max(shared.h, h);
                gl.setSize(shared.w, shared.h, false);
            }
            gl.setViewport(0, 0, w, h);
            gl.setScissor(0, 0, w, h);
            gl.setScissorTest(true);
            // In a small window nobody sees that shadows are one picture behind.
            gl.shadowMap.autoUpdate = !centred || running.size !== 1 || !((turn += 1) % 2);
            gl.render(scene, camera);
            pen.drawImage(gl.domElement, 0, shared.h - h, w, h, 0, 0, w, h);
        },
        frame(dt) {
            time += dt;
            film.progress += (film.goal - film.progress) * (1 - Math.exp(-dt * 22));
            film.draw(film.progress, time, dt);
        },
        run(on) {
            if (on === running.has(film)) return;
            if (!on) { running.delete(film); return; }
            running.add(film);
            if (running.size === 1) requestAnimationFrame(loop);
        },
        dispose() {
            film.run(false);
            watcher.disconnect();
            sun.shadow.dispose();
            scene.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); });
        },
        get info() { return { ...gl.info.render, w, h }; },
    };
    // Prepare the shaders without holding up the page.
    await pause();
    await gl.compileAsync(scene, camera).catch(() => {});
    await pause();
    film.draw(0, 0);
    if (shared.lost) throw new Error('no picture');
    const simplify = () => {
        if (plain) return;
        plain = true;
        sun.castShadow = false;
        size();
    };
    power.changed(simplify);
    // How long does one frame really take? Reading a pixel back waits for it.
    const drop = new Uint8Array(4);
    const cost = () => {
        const start = performance.now();
        film.draw(0.5, 1, 0.016);
        const raw = gl.getContext();
        raw.readPixels(0, 0, 1, 1, raw.RGBA, raw.UNSIGNED_BYTE, drop);
        return performance.now() - start;
    };
    cost();
    await pause();
    let ms = Math.min(cost(), cost());
    if (ms > 40 && !plain) {
        power.lower(1, `${Math.round(ms)} ms for one frame of a film`);
        await pause();
        cost();
        ms = Math.min(cost(), cost());
    }
    if (ms > 70) {
        power.lower(0, `${Math.round(ms)} ms for one plain frame of a film`);
        throw new Error('too slow');
    }
    film.draw(0, 0);
    return film;
}

/** Grows from nothing and settles with a small overshoot. */
export const pop = (t) => (t <= 0 ? 0.0001 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);

/** The usual camera for a scene: follow the stops, keep the subject beside the words. */
export function follow(camera, view, stops, q, wide, near = 6, far = 40) {
    view.aim.copy(track(camera, stops, q));
    view.centre = wide ? [0.67, 0.52] : [0.5, 0.42];
    const away = camera.position.distanceTo(view.aim);
    view.near = away + near;
    view.far = away + far;
}
/** Stops written as [when, target, distance from it]. */
export const path = (list, k) => list.map(([when, aim, far, fov = 32]) => [when, aim.map((v, i) => v + far[i] * k), aim, fov]);
