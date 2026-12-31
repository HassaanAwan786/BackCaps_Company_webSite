// A long-nosed heavy tractor unit in metallic purple and chrome, seen mostly from behind.
// Its front is -z. It is built in metres, from real proportions, and has no maker's badge.
import {
    BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh,
    MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { roadX, roadY, roadYaw, seeded } from './land.js';

function canvas(w, h, draw, colour = true) {
    const el = Object.assign(document.createElement('canvas'), { width: w, height: h });
    draw(el.getContext('2d'), w, h);
    const map = new CanvasTexture(el);
    if (colour) map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    return map;
}

/** Collects shapes by material, so the whole truck is a handful of draw calls. */
function workshop() {
    const bins = new Map();
    return {
        add(material, geometry, x = 0, y = 0, z = 0, turn) {
            let g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
            if (turn) g = turn(g);
            g.translate(x, y, z);
            for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
            if (!bins.has(material)) bins.set(material, []);
            bins.get(material).push(g);
        },
        both(material, geometry, x, y, z, turn) { this.add(material, geometry, x, y, z, turn); this.add(material, geometry, -x, y, z, turn); },
        finish(group) {
            for (const [material, list] of bins) {
                const mesh = new Mesh(mergeGeometries(list), material);
                mesh.castShadow = mesh.receiveShadow = !material.isMeshBasicMaterial;
                group.add(mesh);
            }
        },
    };
}

/** A body panel: a side view, drawn as [z, y] points, given width and soft edges. */
function body(points, width, soft = 0.09) {
    const shape = new Shape(points.map(([z, y]) => new Vector2(-z, y)));
    return new ExtrudeGeometry(shape, { depth: width - soft * 2, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 5, bevelOffset: -soft, curveSegments: 12 })
        .translate(0, 0, -(width - soft * 2) / 2).rotateY(Math.PI / 2);
}

/** A mudguard over both back axles: a thin shell that follows the wheels. */
function mudguard(front, back, y, r, width) {
    const [outer, inner] = [[], []];
    const arc = (cz, from, to) => {
        for (let i = 0; i <= 12; i++) {
            const a = from + ((to - from) * i) / 12;
            outer.push([cz + Math.cos(a) * r, y + Math.sin(a) * r]);
            inner.push([cz + Math.cos(a) * (r - 0.045), y + Math.sin(a) * (r - 0.045)]);
        }
    };
    arc(back, -0.32, Math.PI / 2);
    arc(front, Math.PI / 2, Math.PI + 0.12);
    return body([...outer, ...inner.reverse()], width, 0.02);
}

const pipe = (points, r, sides = 14) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), points.length * 6, r, sides);
const along = (g) => g.rotateX(Math.PI / 2);
const across = (g) => g.rotateZ(Math.PI / 2);

function wheels(materials) {
    const { rubber, alloy, chrome, dark } = materials;
    const profile = [[0.3, -0.13], [0.42, -0.15], [0.5, -0.145], [0.53, -0.115], [0.535, 0], [0.53, 0.115], [0.5, 0.145], [0.42, 0.15], [0.3, 0.13]].map(([r, w]) => new Vector2(r, w));
    const tyre = across(new LatheGeometry(profile, 40));
    const rim = across(new LatheGeometry([[0.31, -0.13], [0.315, 0.135], [0.285, 0.14], [0.27, 0.1], [0.25, 0.05]].map(([r, w]) => new Vector2(r, w)), 40));
    const one = (side, dual) => {
        const shop = workshop();
        const out = side > 0 ? 1 : -1;
        const flip = (g) => (out > 0 ? g.rotateY(Math.PI) : g);
        for (const x of dual ? [0.16, -0.16] : [0]) shop.add(rubber, tyre, x);
        const face = out * (dual ? 0.16 : 0);
        shop.add(chrome, rim, face, 0, 0, flip);
        shop.add(dark, across(new CylinderGeometry(0.3, 0.3, 0.02, 24)), face - out * 0.06);
        // Steel discs sit deep in the back wheels and nearly flush in the front ones.
        const disc = face + out * (dual ? 0.01 : 0.09);
        shop.add(alloy, new CircleGeometry(0.285, 40), disc, 0, 0, (g) => g.rotateY((out * Math.PI) / 2));
        shop.add(chrome, across(new CylinderGeometry(0.085, 0.1, 0.16, 20)), disc + out * 0.07);
        shop.add(chrome, new SphereGeometry(0.085, 16, 8), disc + out * 0.15, 0, 0, (g) => g.scale(0.5, 1, 1));
        for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5;
            shop.add(chrome, across(new CylinderGeometry(0.015, 0.018, 0.07, 6)), disc + out * 0.03, Math.sin(a) * 0.145, Math.cos(a) * 0.145);
        }
        const wheel = new Group();
        shop.finish(wheel);
        return wheel;
    };
    return one;
}

export function truck() {
    const group = new Group();
    const shop = workshop();

    // Metallic flake: tiny changes of angle in the paint, under a clear coat.
    const random = seeded(19);
    const flake = canvas(256, 256, (pen, w, h) => {
        const data = pen.createImageData(w, h);
        for (let i = 0; i < data.data.length; i += 4) { data.data[i] = 128 + (random() - 0.5) * 34; data.data[i + 1] = 128 + (random() - 0.5) * 34; data.data[i + 2] = 255; data.data[i + 3] = 255; }
        pen.putImageData(data, 0, 0);
    }, false);
    flake.wrapS = flake.wrapT = RepeatWrapping;
    flake.repeat.set(5, 5);
    const paint = new MeshPhysicalMaterial({ color: 0x9b2ba6, metalness: 0.78, roughness: 0.27, normalMap: flake, normalScale: new Vector2(0.35, 0.35), clearcoat: 1, clearcoatRoughness: 0.05 });
    const chrome = new MeshStandardMaterial({ color: 0xe3e7ec, metalness: 1, roughness: 0.09 });
    const steel = new MeshStandardMaterial({ color: 0xa9b0b8, metalness: 1, roughness: 0.34 });
    const frame = new MeshStandardMaterial({ color: 0x0c0d10, metalness: 0.5, roughness: 0.5 });
    const dark = new MeshStandardMaterial({ color: 0x050506, roughness: 0.92 });
    const glass = new MeshPhysicalMaterial({ color: 0x05070a, metalness: 0, roughness: 0.05, clearcoat: 1 });
    const treads = canvas(512, 128, (pen, w, h) => {
        pen.fillStyle = '#808080'; pen.fillRect(0, 0, w, h);
        pen.fillStyle = '#1c1c1c';
        for (const y of [44, 57, 70, 83]) pen.fillRect(0, y, w, 4);
        for (let x = 0; x < w; x += 10) { pen.fillRect(x, 33, 3, 12); pen.fillRect(x + 5, 86, 3, 12); pen.fillRect(x + 3, 58, 2, 12); }
    }, false);
    treads.wrapS = RepeatWrapping; treads.repeat.set(3, 1);
    const rubber = new MeshStandardMaterial({ color: 0x131416, roughness: 0.86, bumpMap: treads, bumpScale: 3 });
    const alloy = new MeshStandardMaterial({
        color: 0xffffff, metalness: 0.95, roughness: 0.2,
        map: canvas(256, 256, (pen) => {
            const shine = pen.createRadialGradient(128, 128, 20, 128, 128, 128);
            shine.addColorStop(0, '#b9bec5'); shine.addColorStop(0.55, '#e8ebee'); shine.addColorStop(1, '#a3a9b0');
            pen.fillStyle = shine; pen.fillRect(0, 0, 256, 256);
            for (let i = 0; i < 10; i++) { const a = ((i + 0.5) * Math.PI) / 5; pen.fillStyle = '#08090a'; pen.beginPath(); pen.arc(128 + Math.cos(a) * 95, 128 + Math.sin(a) * 95, 15, 0, 7); pen.fill(); }
        }),
    });
    const red = new MeshBasicMaterial({ color: 0xff2a18, toneMapped: false });
    const redDeep = new MeshStandardMaterial({ color: 0x5c0705, roughness: 0.2, emissive: 0xc01208, emissiveIntensity: 0.9 });
    const amber = new MeshBasicMaterial({ color: 0xffa42e, toneMapped: false });
    const white = new MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false });

    // Chassis: two rails, cross members, axles, springs and drive shaft.
    shop.both(frame, new BoxGeometry(0.1, 0.28, 7.9), 0.43, 0.93, 0.1);
    for (const z of [-3.4, -1.2, 0.9, 1.45, 2.65, 3.95]) shop.add(frame, new BoxGeometry(0.86, 0.2, 0.12), 0, 0.93, z);
    for (const z of [-3, 2, 3.3]) shop.add(frame, across(new CylinderGeometry(0.075, 0.075, 1.9, 12)), 0, 0.54, z);
    for (const z of [2, 3.3]) { shop.add(frame, new SphereGeometry(0.24, 16, 12), 0, 0.56, z); shop.both(dark, new CylinderGeometry(0.14, 0.14, 0.22, 16), 0.55, 0.76, z + 0.3); }
    shop.add(frame, along(new CylinderGeometry(0.06, 0.06, 3.2, 10)), 0, 0.66, 0.4);

    // Hood, cab and sleeper.
    shop.add(paint, body([[-4.02, 1.02], [-4.02, 2.08], [-3.9, 2.16], [-1.72, 2.36], [-1.72, 1.02]], 1.72, 0.12));
    shop.add(paint, body([[-1.78, 1.12], [-1.78, 2.32], [-1.42, 3.08], [-1.2, 3.17], [-0.32, 3.2], [-0.32, 1.12]], 2.16, 0.12));
    shop.add(paint, body([[-0.36, 1.1], [-0.36, 3.24], [-0.1, 3.5], [0.92, 3.5], [1.14, 3.34], [1.14, 1.1]], 2.4, 0.13));
    // Panel lines, door and locker seams, stainless trim and window glass on the sleeper and cab.
    shop.both(dark, new RoundedBoxGeometry(0.02, 1.7, 0.74, 2, 0.01), 1.196, 2.12, 0.42);
    shop.both(paint, new RoundedBoxGeometry(0.03, 1.66, 0.7, 2, 0.012), 1.198, 2.12, 0.42);
    shop.both(chrome, new BoxGeometry(0.03, 0.12, 0.05), 1.22, 2.1, 0.7);
    shop.both(glass, new BoxGeometry(0.02, 0.62, 0.78), 1.078, 2.68, -0.92);
    shop.both(chrome, new BoxGeometry(0.02, 0.04, 0.84), 1.084, 2.35, -0.92);
    shop.add(glass, new BoxGeometry(1.86, 0.74, 0.03), 0, 2.72, -1.68, (g) => g.rotateX(-0.44));
    shop.both(chrome, new BoxGeometry(0.03, 0.15, 1.46), 1.2, 1.2, 0.39);
    shop.both(chrome, new BoxGeometry(0.03, 0.15, 1.4), 1.08, 1.2, -1.05);
    for (let i = 0; i < 5; i++) { shop.both(amber, new SphereGeometry(0.024, 8, 6), 1.222, 1.2, -0.18 + i * 0.29); shop.both(amber, new SphereGeometry(0.024, 8, 6), 1.1, 1.2, -1.62 + i * 0.26); }
    // Back of the sleeper: a framed panel, rivets, a window, handles and two work lamps.
    shop.add(dark, new RoundedBoxGeometry(2.02, 1.98, 0.02, 2, 0.01), 0, 2.2, 1.137);
    shop.add(paint, new RoundedBoxGeometry(1.97, 1.93, 0.04, 3, 0.018), 0, 2.2, 1.142);
    shop.add(chrome, new RoundedBoxGeometry(1.02, 0.5, 0.03, 3, 0.014), 0, 2.72, 1.158);
    shop.add(glass, new RoundedBoxGeometry(0.93, 0.41, 0.04, 3, 0.018), 0, 2.72, 1.162);
    shop.add(steel, new BoxGeometry(2.1, 0.32, 0.05), 0, 1.24, 1.16);
    for (let i = 0; i < 15; i++) for (const y of [1.29, 3.11]) shop.add(chrome, new SphereGeometry(0.013, 6, 4), -0.91 + i * 0.13, y, 1.166);
    for (let i = 0; i < 13; i++) shop.both(chrome, new SphereGeometry(0.013, 6, 4), 0.93, 1.42 + i * 0.13, 1.166);
    shop.both(chrome, new CylinderGeometry(0.018, 0.018, 0.9, 8), 0.76, 1.95, 1.21);
    shop.both(chrome, along(new CylinderGeometry(0.085, 0.065, 0.1, 16)), 0.74, 3.0, 1.21);
    shop.both(glass, new CircleGeometry(0.07, 16), 0.74, 3.0, 1.262);
    for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) shop.add(amber, new SphereGeometry(0.035, 10, 6), x, 3.26, -1.28, (g) => g.scale(1.3, 0.8, 1.5));
    shop.add(chrome, new BoxGeometry(2.02, 0.26, 0.03), 0, 3.05, -1.72, (g) => g.rotateX(0.5));

    // Twin stacks with heat shields, turned out at the top.
    for (const s of [-1, 1]) {
        shop.add(chrome, pipe([[s * 1.27, 1.2, -0.5], [s * 1.27, 2.4, -0.5], [s * 1.27, 3.9, -0.5], [s * 1.27, 4.16, -0.48], [s * 1.29, 4.36, -0.34]], 0.085, 18));
        shop.add(steel, new CylinderGeometry(0.125, 0.125, 1.25, 20, 1, true), s * 1.27, 2.2, -0.5);
        for (const y of [1.6, 2.2, 2.8]) shop.add(chrome, new TorusGeometry(0.127, 0.012, 6, 20), s * 1.27, y, -0.5, (g) => g.rotateX(Math.PI / 2));
        shop.add(chrome, pipe([[s * 0.6, 0.8, -1.1], [s * 1.0, 0.82, -0.9], [s * 1.25, 0.95, -0.56], [s * 1.27, 1.25, -0.5]], 0.075, 12));
        // Fuel tank, straps, step, air cleaner and mirror.
        shop.add(chrome, along(new CylinderGeometry(0.34, 0.34, 1.5, 32)), s * 0.93, 0.74, 0.42);
        for (const z of [-0.05, 0.42, 0.9]) shop.add(steel, new TorusGeometry(0.343, 0.014, 6, 32), s * 0.93, 0.74, z);
        shop.add(steel, new RoundedBoxGeometry(0.55, 0.44, 0.8, 2, 0.03), s * 0.98, 0.72, -1.15);
        shop.add(chrome, new BoxGeometry(0.3, 0.03, 0.74), s * 1.2, 0.5, -1.15);
        shop.add(chrome, new CylinderGeometry(0.19, 0.19, 0.95, 28), s * 1.13, 1.88, -2.0);
        shop.add(chrome, new SphereGeometry(0.19, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), s * 1.13, 2.355, -2.0, (g) => g.scale(1, 0.45, 1));
        shop.add(chrome, pipe([[s * 1.05, 3.0, -1.5], [s * 1.38, 3.04, -1.62], [s * 1.46, 2.9, -1.64]], 0.016, 8));
        shop.add(chrome, pipe([[s * 1.05, 2.25, -1.5], [s * 1.38, 2.24, -1.62], [s * 1.46, 2.36, -1.64]], 0.016, 8));
        shop.add(chrome, new RoundedBoxGeometry(0.2, 0.56, 0.09, 3, 0.03), s * 1.47, 2.64, -1.64);
        shop.add(glass, new RoundedBoxGeometry(0.165, 0.5, 0.02, 2, 0.008), s * 1.47, 2.64, -1.588);
        // Front wing, lamps.
        shop.add(paint, mudguard(-3, -3, 0.56, 0.68, 0.46), s * 0.98);
        shop.add(chrome, new RoundedBoxGeometry(0.34, 0.24, 0.24, 3, 0.05), s * 1.0, 1.3, -3.86);
        shop.add(white, new CircleGeometry(0.075, 18), s * 0.92, 1.3, -3.985, (g) => g.rotateY(Math.PI));
        shop.add(white, new CircleGeometry(0.075, 18), s * 1.08, 1.3, -3.985, (g) => g.rotateY(Math.PI));
        // Back mudguards with a bright edge, three lamps in each, and flaps.
        shop.add(paint, mudguard(2, 3.3, 0.54, 0.66, 0.68), s * 0.95);
        shop.add(paint, new RoundedBoxGeometry(0.68, 0.36, 0.06, 3, 0.025), s * 0.95, 0.52, 3.945);
        shop.add(chrome, new BoxGeometry(0.69, 0.025, 0.075), s * 0.95, 0.335, 3.945);
        for (const x of [-0.2, 0, 0.2]) {
            shop.add(chrome, new TorusGeometry(0.074, 0.012, 8, 24), s * 0.95 + x, 0.53, 3.98);
            shop.add(x === 0 ? redDeep : red, new SphereGeometry(0.066, 18, 8), s * 0.95 + x, 0.53, 3.972, (g) => g.scale(1, 1, 0.35));
        }
        shop.add(dark, new BoxGeometry(0.62, 0.3, 0.02), s * 0.95, 0.23, 3.93);
        shop.add(chrome, new BoxGeometry(0.62, 0.03, 0.03), s * 0.95, 0.09, 3.93);
    }

    // Grille, bumper.
    shop.add(chrome, new RoundedBoxGeometry(1.5, 1.34, 0.12, 4, 0.05), 0, 1.5, -4.06);
    shop.add(dark, new BoxGeometry(1.26, 1.1, 0.03), 0, 1.48, -4.115);
    for (let i = 0; i < 14; i++) shop.add(chrome, new BoxGeometry(0.02, 1.08, 0.03), -0.585 + i * 0.09, 1.48, -4.125);
    shop.add(chrome, new RoundedBoxGeometry(2.45, 0.5, 0.1, 4, 0.045), 0, 0.56, -4.2);

    // The deck: tread plate, air tanks, fifth wheel, coiled lines.
    shop.add(steel, new BoxGeometry(0.96, 0.03, 0.75), 0, 1.09, 1.52);
    shop.add(steel, across(new CylinderGeometry(0.13, 0.13, 0.7, 20)), 0, 0.72, 1.45);
    const plate = new Shape();
    plate.moveTo(-0.46, -0.3); plate.absarc(0, -0.05, 0.47, Math.PI, 0, true); plate.lineTo(0.46, -0.42); plate.lineTo(0.16, -0.5); plate.lineTo(0.05, -0.05); plate.lineTo(-0.05, -0.05); plate.lineTo(-0.16, -0.5); plate.lineTo(-0.46, -0.42);
    const hitch = new MeshStandardMaterial({ color: 0x1b1d20, metalness: 0.7, roughness: 0.42 });
    shop.add(hitch, new ExtrudeGeometry(plate, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), 0, 1.24, 2.62, (g) => g.rotateX(-Math.PI / 2 + 0.07));
    shop.both(frame, new BoxGeometry(0.12, 0.2, 0.5), 0.36, 1.13, 2.64);
    const hose = (x, turns) => pipe(Array.from({ length: turns * 6 + 1 }, (_, i) => [x + Math.cos((i * Math.PI) / 3) * 0.05, 1.85 - i * (0.62 / (turns * 6)), 1.27 + Math.sin((i * Math.PI) / 3) * 0.05]), 0.011, 6);
    shop.add(new MeshStandardMaterial({ color: 0x9c1a14, roughness: 0.45 }), hose(-0.2, 9));
    shop.add(new MeshStandardMaterial({ color: 0x1b3f9c, roughness: 0.45 }), hose(0.2, 9));

    // Rear crossbar with plate and lamps.
    shop.add(chrome, new RoundedBoxGeometry(1.2, 0.3, 0.06, 3, 0.025), 0, 0.86, 4.1);
    shop.add(new MeshStandardMaterial({
        roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.25,
        map: canvas(256, 80, (pen) => { pen.fillStyle = '#e9e6da'; pen.fillRect(0, 0, 256, 80); pen.strokeStyle = '#22252a'; pen.lineWidth = 4; pen.strokeRect(5, 5, 246, 70); pen.fillStyle = '#17191d'; pen.font = '800 42px Overpass, Arial'; pen.textAlign = 'center'; pen.fillText('BACKCAPS', 128, 56); }),
    }), new BoxGeometry(0.42, 0.13, 0.01), 0, 0.86, 4.136);
    for (const x of [-0.48, -0.33, 0.33, 0.48]) { shop.add(chrome, new TorusGeometry(0.058, 0.01, 8, 20), x, 0.86, 4.135); shop.add(red, new SphereGeometry(0.05, 16, 8), x, 0.86, 4.13, (g) => g.scale(1, 1, 0.35)); }
    shop.finish(group);

    const make = wheels({ rubber, alloy, chrome, dark });
    const turning = [];
    for (const [z, dual] of [[-3, false], [2, true], [3.3, true]]) for (const s of [-1, 1]) {
        const wheel = make(s, dual);
        wheel.position.set(s * (dual ? 0.95 : 1.0), 0.54, z);
        turning.push(wheel);
        group.add(wheel);
    }

    // Light that hangs around the lamps, as a lens sees it. Kept faint.
    const halo = canvas(128, 128, (pen) => { const g = pen.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,60,30,.55)'); g.addColorStop(0.2, 'rgba(255,40,20,.16)'); g.addColorStop(1, 'rgba(255,20,10,0)'); pen.fillStyle = g; pen.fillRect(0, 0, 128, 128); });
    const glow = new MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: 2, fog: false, toneMapped: false });
    const quad = new BufferGeometry();
    quad.setAttribute('position', new Float32BufferAttribute([-0.55, -0.55, 0, 0.55, -0.55, 0, 0.55, 0.55, 0, -0.55, 0.55, 0], 3));
    quad.setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    quad.setIndex([0, 1, 2, 0, 2, 3]);
    for (const s of [-1, 1]) { const m = new Mesh(quad, glow); m.position.set(s * 0.95, 0.53, 4.06); group.add(m); }

    return {
        group,
        glow,
        drive(z) {
            group.position.set(roadX(z) - 2.1, roadY(z), z);
            group.rotation.set(-Math.atan2(roadY(z + 3) - roadY(z - 3), 6), roadYaw(z), 0, 'YXZ');
            for (const wheel of turning) wheel.rotation.x = z / 0.535;
        },
    };
}
