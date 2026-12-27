// The 3D hero: the logo's peak with app screens circling it. Loaded by site.js once the page is idle.
import {
    AmbientLight, CanvasTexture, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
    PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, ShapeGeometry, SRGBColorSpace,
    TextureLoader, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const COUNT = 5;
const HOLD = 2.6; // seconds a phone stays in front
const MAX_PIXELS = 1.8e6; // keeps big, sharp screens smooth
const MOVE = 1.3; // seconds to bring the next one round

// Path data from mark.svg, centred and with y pointing up.
const X = (x) => (x - 537) / 100;
const Y = (y) => (463 - y) / 100;

function shape(commands) {
    const s = new Shape();
    for (const [type, ...n] of commands) {
        const p = n.map((v, i) => (i % 2 ? Y(v) : X(v)));
        if (type === 'M') s.moveTo(...p);
        if (type === 'L') s.lineTo(...p);
        if (type === 'Q') s.quadraticCurveTo(...p);
        if (type === 'C') s.bezierCurveTo(...p);
    }
    return s;
}

const PEAK = shape([
    ['M', 512, 165], ['Q', 537, 136, 562, 165], ['L', 616, 255], ['Q', 625, 270, 616, 285], ['L', 530, 430], ['Q', 513, 486, 560, 486],
    ['L', 638, 486], ['Q', 680, 490, 664, 535], ['L', 646, 565], ['Q', 600, 612, 530, 652], ['C', 440, 700, 340, 670, 257, 776],
    ['L', 206, 776], ['Q', 168, 770, 184, 734],
]);
const SMALL_PEAK = shape([
    ['M', 618, 310], ['Q', 632, 294, 647, 310], ['L', 726, 446], ['Q', 735, 472, 708, 472], ['L', 558, 472], ['Q', 530, 470, 541, 444],
]);
const CLOUD = shape([
    ['M', 257, 776], ['C', 356, 652, 470, 716, 560, 634], ['Q', 606, 603, 646, 565], ['Q', 652, 592, 680, 592], ['L', 755, 592],
    ['Q', 797, 592, 781, 637], ['Q', 764, 683, 805, 683], ['L', 843, 683], ['Q', 859, 683, 867, 696], ['L', 890, 736], ['Q', 903, 776, 866, 776],
]);

function roundedRect(w, h, r) {
    const s = new Shape();
    const [x, y] = [w / 2, h / 2];
    s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0);
    s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return s;
}

function canvasTexture(w, h, draw) {
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    draw(canvas.getContext('2d'));
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
}

function solid(outline, depth, z, material) {
    const geometry = new ExtrudeGeometry(outline, {
        depth, bevelThickness: 0.16, bevelSize: 0.1, bevelOffset: -0.08, bevelSegments: 6, curveSegments: 20,
    });
    // Map the gradient from the bottom to the top of the whole logo.
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) uv.setXY(i, 0.5, (position.getY(i) + 3.2) / 6.4);
    const mesh = new Mesh(geometry, material);
    mesh.position.z = z;
    return mesh;
}

function buildLogo() {
    const gradient = canvasTexture(4, 256, (c) => {
        const g = c.createLinearGradient(0, 256, 0, 0);
        [[0, '#ff0a6c'], [0.5, '#ff5438'], [1, '#ff9a14']].forEach(([at, colour]) => g.addColorStop(at, colour));
        c.fillStyle = g;
        c.fillRect(0, 0, 4, 256);
    });
    const sunrise = new MeshStandardMaterial({ map: gradient, roughness: 0.32 });
    const snow = new MeshStandardMaterial({ color: '#f3ece6', roughness: 0.5 });
    const logo = new Group();
    logo.add(solid(PEAK, 0.9, -0.5, sunrise), solid(SMALL_PEAK, 0.6, -0.7, snow), solid(CLOUD, 1.3, -0.5, snow));
    return logo;
}

function buildPhones(screens) {
    const [w, h] = [1.72, 3.66];
    const body = new ExtrudeGeometry(roundedRect(w, h, 0.27), {
        depth: 0.1, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 12,
    });
    const metal = new MeshStandardMaterial({ color: '#15171c', roughness: 0.28, metalness: 0.75 });
    const glass = new MeshBasicMaterial({ map: screens });

    return Array.from({ length: COUNT }, (_, i) => {
        const screen = new ShapeGeometry(roundedRect(w - 0.05, h - 0.05, 0.25), 12);
        const { position, uv } = screen.attributes;
        for (let v = 0; v < position.count; v++) {
            uv.setXY(v, (i + 0.5 + (position.getX(v) / w) * 0.99) / COUNT, 0.5 + position.getY(v) / h);
        }
        const face = new Mesh(screen, glass);
        face.position.z = 0.156;
        const phone = new Group();
        phone.add(new Mesh(body, metal), face);
        return phone;
    });
}

export async function start(stage, { onChange = () => {} } = {}) {
    const canvas = document.createElement('canvas');
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.debug.checkShaderErrors = import.meta.env.DEV;

    const screens = await new TextureLoader().loadAsync(stage.dataset.screens);
    screens.colorSpace = SRGBColorSpace;
    screens.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new Scene();
    const room = new PMREMGenerator(renderer);
    scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    room.dispose();

    const sun = new DirectionalLight('#fff4e6', 1.75);
    sun.position.set(-4, 7, 9);
    const rim = new DirectionalLight('#ff8fb4', 0.8);
    rim.position.set(7, 1, 3);
    scene.add(sun, rim, new AmbientLight('#ffffff', 0.5));

    const camera = new PerspectiveCamera(24.5, 1.1, 1, 60);
    camera.position.set(0, 0.9, 19);
    camera.lookAt(0, -0.25, 0);

    const world = new Group();
    const logo = buildLogo();
    const phones = buildPhones(screens);
    const shade = new Mesh(new PlaneGeometry(8.2, 4.6), new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: canvasTexture(256, 128, (c) => {
            c.scale(1, 0.5);
            const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
            g.addColorStop(0, 'rgba(94, 20, 48, .42)');
            g.addColorStop(1, 'rgba(94, 20, 48, 0)');
            c.fillStyle = g;
            c.fillRect(0, 0, 256, 256);
        }),
    }));
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = -3.35;
    world.add(logo, shade, ...phones);
    scene.add(world);

    let turn = 0; // which phone is in front; fractions are in between
    let clock = 0;
    let wait = HOLD;
    let from = 0;
    let to = 0;
    let moving = 0;
    let shown = -1;
    let paused = false;
    let drag = null;
    const aim = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };

    const pose = () => {
        phones.forEach((phone, i) => {
            const a = ((i - turn) / COUNT) * Math.PI * 2;
            const bob = Math.sin(clock * 1.1 + i * 1.7) - Math.sin(i * 1.7);
            phone.position.set(Math.sin(a) * 3.35, -0.95 + (1 - Math.cos(a)) * 0.95 + bob * 0.07, Math.cos(a) * 3 + 0.3);
            phone.rotation.set(-0.04, Math.sin(a) * 0.55 - 0.12, Math.sin(a) * -0.06 + 0.03);
        });
        logo.position.y = Math.sin(clock * 0.8) * 0.05;
        logo.rotation.y = -0.16 + Math.sin(clock * 0.5) * 0.08;
        world.rotation.set(look.y * 0.1, look.x * 0.22, 0);
        const front = ((Math.round(turn) % COUNT) + COUNT) % COUNT;
        if (front !== shown) onChange((shown = front));
    };

    const go = (target) => {
        from = turn;
        to = target;
        moving = 0.0001;
    };

    const step = (dt) => {
        look.x += (aim.x - look.x) * Math.min(1, dt * 4);
        look.y += (aim.y - look.y) * Math.min(1, dt * 4);
        if (paused && !drag && !moving) return;
        if (!paused) clock += dt;
        if (drag) return;
        if (moving) {
            moving = Math.min(1, moving + dt / MOVE);
            const eased = moving < 0.5 ? 4 * moving ** 3 : 1 - (2 - 2 * moving) ** 3 / 2;
            turn = from + (to - from) * eased;
            if (moving === 1) [moving, wait] = [0, HOLD];
        } else if ((wait -= dt) <= 0) {
            go(Math.round(turn) + 1);
        }
    };

    let sharpness = 1;
    const resize = () => {
        const { clientWidth: w, clientHeight: h } = stage;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (w * h))) * sharpness);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    const draw = () => {
        pose();
        renderer.render(scene, camera);
    };

    let last = 0;
    let slow = 0;
    const frame = (now) => {
        const gap = now - last;
        last = now;
        step(Math.min(0.05, gap / 1000));
        // On a device that can't keep up, draw fewer pixels. Long gaps are tab switches, not slowness.
        if (gap < 250) slow = Math.max(0, slow + (gap > 24 ? 1 : -1));
        if (slow > 40 && sharpness > 0.5) {
            sharpness *= 0.8;
            slow = 0;
            resize();
        }
        draw();
    };

    resize();
    pose();
    await renderer.compileAsync(scene, camera);
    draw();
    stage.append(canvas);

    // Draw only while the hero is on screen. Browsers already pause this in background tabs.
    new IntersectionObserver(([entry]) => {
        last = performance.now();
        renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
    }).observe(stage);
    new ResizeObserver(() => {
        resize();
        draw();
    }).observe(stage);

    if (matchMedia('(hover: hover)').matches) {
        addEventListener('pointermove', (e) => {
            aim.x = (e.clientX / innerWidth) * 2 - 1;
            aim.y = (e.clientY / innerHeight) * 2 - 1;
        }, { passive: true });
    }

    // Drag sideways to spin.
    canvas.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX, turn };
        moving = 0;
        canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
        if (drag) turn = drag.turn - ((e.clientX - drag.x) / stage.clientWidth) * 3;
    });
    const release = () => {
        if (!drag) return;
        // Settle on the next phone in the direction of the drag; a plain click also moves on one.
        const moved = turn - drag.turn;
        drag = null;
        go(moved < 0 ? Math.floor(turn) : Math.floor(turn) + 1);
    };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('webglcontextlost', () => {
        renderer.setAnimationLoop(null);
        stage.classList.remove('live');
    });

    return {
        canvas,
        draw,
        pause(value) {
            paused = value;
        },
    };
}
