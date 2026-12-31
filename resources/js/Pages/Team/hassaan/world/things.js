// Everything built beside the road, and the truck that drives it. All of it is drawn in code,
// so there are no model files to download.
import {
    BoxGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
    PlaneGeometry, Shape, SRGBColorSpace,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { height, roadX, roadY, roadYaw } from './land.js';

const FONT = "Overpass, 'Helvetica Neue', Arial, sans-serif";
const matt = (color, more) => new MeshLambertMaterial({ color, ...more });
const lit = (color) => new MeshBasicMaterial({ color });
const box = (w, h, d, material, x = 0, y = 0, z = 0) => { const m = new Mesh(new BoxGeometry(w, h, d), material); m.position.set(x, y, z); return m; };

function painted(w, h, draw) {
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const pen = canvas.getContext('2d');
    draw(pen, w, h);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}
function fit(pen, text, weight, size, max) {
    do { pen.font = `${weight} ${size}px ${FONT}`; size -= 2; } while (pen.measureText(text).width > max && size > 12);
}

/** Put something beside the road: off is metres to the right, and it turns to face whoever is coming. */
export function beside(object, z, off, turn = 0) {
    const x = roadX(z) + off;
    object.position.set(x, off === 0 ? roadY(z) : height(x, z), z);
    object.rotation.y = roadYaw(z) + turn;
    return object;
}

// Pakistani trucks are painted by hand, end to end. This one keeps the idea and quietens the colours.
function truckArt(pen, w, h) {
    pen.fillStyle = '#123f3a'; pen.fillRect(0, 0, w, h);
    const inks = ['#e6b32a', '#c8402c', '#e9e2cf', '#2f8478'];
    const flower = (x, y, r) => {
        for (let i = 0; i < 8; i++) {
            pen.save(); pen.translate(x, y); pen.rotate((i * Math.PI) / 4);
            pen.fillStyle = inks[i % 2 ? 1 : 0];
            pen.beginPath(); pen.ellipse(0, -r * 0.6, r * 0.2, r * 0.42, 0, 0, 7); pen.fill(); pen.restore();
        }
        pen.fillStyle = inks[2]; pen.beginPath(); pen.arc(x, y, r * 0.22, 0, 7); pen.fill();
    };
    const band = (y, size) => {
        for (let x = 0, i = 0; x < w; x += size, i++) {
            pen.fillStyle = inks[i % 4];
            pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + size / 2, y + size); pen.lineTo(x + size, y); pen.fill();
        }
        pen.fillStyle = inks[0]; pen.fillRect(0, y - 6, w, 6);
    };
    band(10, h * 0.09); 
    pen.save(); pen.translate(0, h); pen.scale(1, -1); band(10, h * 0.09); pen.restore();
    const panels = Math.max(1, Math.round(w / h));
    for (let i = 0; i < panels; i++) {
        const [x, pw] = [(i * w) / panels + 16, w / panels - 32];
        pen.strokeStyle = inks[0]; pen.lineWidth = 6; pen.strokeRect(x, h * 0.18, pw, h * 0.64);
        pen.strokeStyle = inks[3]; pen.lineWidth = 3; pen.strokeRect(x + 12, h * 0.18 + 12, pw - 24, h * 0.64 - 24);
        flower(x + pw / 2, h / 2, h * 0.24);
        for (const [a, b] of [[0.16, 0.3], [0.84, 0.3], [0.16, 0.7], [0.84, 0.7]]) flower(x + pw * a, h * b, h * 0.07);
    }
}

export function truck() {
    const group = new Group();
    const [frame, paint, dark, glass] = [matt(0x1c2226), matt(0x1b5a52), matt(0x14181b), matt(0x26333c)];
    const side = matt(0xffffff, { map: painted(1024, 512, truckArt) });
    const back = matt(0xffffff, { map: painted(512, 512, truckArt), emissive: 0x2a1410 });
    const cargo = new Mesh(new BoxGeometry(2.7, 2.9, 6.2), [side, side, matt(0x173f3a), dark, back, matt(0x173f3a)]);
    cargo.position.set(0, 2.55, 1.1);
    const cab = new Mesh(new RoundedBoxGeometry(2.5, 2.3, 2, 3, 0.22), paint);
    cab.position.set(0, 2.05, -3.25);
    // The taj, the painted crown above the cab.
    const crown = new Shape();
    crown.moveTo(-1.35, 0); crown.lineTo(-1.35, 0.55); crown.quadraticCurveTo(-0.7, 0.6, 0, 1.25); crown.quadraticCurveTo(0.7, 0.6, 1.35, 0.55); crown.lineTo(1.35, 0);
    const taj = new Mesh(new ExtrudeGeometry(crown, { depth: 0.5, bevelEnabled: false }), matt(0xc9962a));
    taj.position.set(0, 3.2, -4);
    group.add(cargo, cab, taj, box(2.3, 0.35, 8.3, frame, 0, 0.95, -0.2), box(2.2, 0.8, 0.05, glass, 0, 2.45, -4.26), box(2.6, 0.3, 0.3, frame, 0, 0.75, -4.3), box(2.7, 0.18, 0.15, matt(0xd9d4c4), 0, 0.8, 4.25));
    const wheels = [];
    const tyre = new CylinderGeometry(0.56, 0.56, 0.36, 18).rotateZ(Math.PI / 2);
    const hub = new BoxGeometry(0.38, 0.5, 0.16);
    for (const z of [-3.1, 1.7, 3]) for (const x of [-1.12, 1.12]) {
        const wheel = new Mesh(tyre, dark);
        wheel.add(new Mesh(hub, matt(0xb9a06a)));
        wheel.position.set(x, 0.56, z);
        wheels.push(wheel);
        group.add(wheel);
    }
    for (const x of [-0.9, 0.9]) {
        group.add(box(0.36, 0.26, 0.08, lit(0xfff0cf), x, 1.15, -4.3));
        group.add(box(0.34, 0.2, 0.06, lit(0xe8321f), x * 1.15, 1.12, 4.24));
    }
    for (const x of [-1.2, -0.6, 0, 0.6, 1.2]) group.add(box(0.1, 0.1, 0.05, lit(0xf3b23a), x, 3.9, 4.23));
    const shade = new Mesh(new PlaneGeometry(3.4, 9.4).rotateX(-Math.PI / 2), new MeshBasicMaterial({
        color: 0x000000, transparent: true, depthWrite: false, opacity: 0.75,
        alphaMap: painted(64, 128, (pen) => { pen.fillStyle = '#000'; pen.fillRect(0, 0, 64, 128); pen.filter = 'blur(7px)'; pen.fillStyle = '#fff'; pen.fillRect(12, 12, 40, 104); }),
    }));
    shade.position.y = 0.04;
    group.add(shade);
    let last = 0;
    return {
        group,
        drive(z) {
            group.position.set(roadX(z) - 2.1, roadY(z), z);
            group.rotation.set(-Math.atan2(roadY(z + 3) - roadY(z - 3), 6), roadYaw(z), 0, 'YXZ');
            for (const wheel of wheels) wheel.rotation.x = z / 0.56;
            const moved = last !== z;
            last = z;
            return moved;
        },
    };
}

/** A highway milestone: white stone, yellow head, the town in Urdu and English. */
export function milestone({ town, urdu, years }) {
    const group = new Group();
    const shape = new Shape();
    const [w, h] = [0.85, 1.35];
    shape.moveTo(-w, -0.4); shape.lineTo(-w, h); shape.absarc(0, h, w, Math.PI, 0, true); shape.lineTo(w, -0.4);
    const stone = new Mesh(new ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 20 }), matt(0xd8d6cc));
    stone.position.z = -0.25;
    const face = painted(512, 660, (pen, W, H) => {
        const r = W / 2;
        pen.beginPath(); pen.moveTo(0, H); pen.lineTo(0, r); pen.arc(r, r, r, Math.PI, 0); pen.lineTo(W, H); pen.closePath(); pen.clip();
        pen.fillStyle = '#e4e1d6'; pen.fillRect(0, 0, W, H);
        pen.fillStyle = '#efbe22'; pen.fillRect(0, 0, W, 262);
        pen.fillStyle = '#16191b'; pen.textAlign = 'center';
        pen.font = `800 104px ${FONT}`; pen.fillText('N-5', r, 205);
        pen.direction = 'rtl'; pen.font = "700 78px 'Noto Nastaliq Urdu', 'Geeza Pro', Tahoma, sans-serif"; pen.fillText(urdu, r, 372);
        pen.direction = 'ltr'; fit(pen, town, 800, 84, W - 60); pen.fillText(town, r, 484);
        pen.font = `600 58px ${FONT}`; pen.fillText(years, r, 572);
    });
    const front = new Mesh(new PlaneGeometry(1.7, 2.19), new MeshLambertMaterial({ map: face, transparent: true, emissive: 0xffffff, emissiveMap: face, emissiveIntensity: 0.3 }));
    front.position.set(0, 1.105, 0.262);
    group.add(stone, front);
    return group;
}

/** A roadside hoarding. show() fetches its picture the first time it is needed. */
export function hoarding(loader, url, ready) {
    const group = new Group();
    const steel = matt(0x343d44);
    const [w, h, up] = [16, 9.22, 3.4];
    const face = new MeshBasicMaterial({ color: 0x10161b });
    const panel = new Mesh(new PlaneGeometry(w, h), face);
    panel.position.set(0, up + h / 2, 0.22);
    group.add(panel, box(w + 0.5, h + 0.5, 0.3, matt(0x20272c), 0, up + h / 2, 0));
    for (const x of [-5, 5]) group.add(box(0.5, up + 3, 0.5, steel, x, up / 2 - 1.2, -0.3));
    group.add(box(w + 0.5, 0.12, 1.1, steel, 0, up - 0.45, 0.6));
    for (const x of [-6, -2, 2, 6]) group.add(box(0.7, 0.14, 0.24, lit(0xffe9c0), x, up - 0.3, 1.05));
    let asked = false;
    return {
        group,
        show() {
            if (asked) return;
            asked = true;
            loader.load(url, (texture) => {
                texture.colorSpace = SRGBColorSpace;
                texture.anisotropy = 8;
                face.map = texture;
                face.color.set(0xe6e6e6);
                face.needsUpdate = true;
                ready();
            });
        },
    };
}

/** Freight containers, one for each kind of skill, stacked in a yard beside the road. */
export function containers(labels) {
    const group = new Group();
    const colours = ['#1f5f57', '#b7472a', '#24517a', '#c3942b'];
    labels.forEach((label, i) => {
        const [w, h, d] = [12.2, 2.75, 2.6];
        const side = painted(1536, 346, (pen, W, H) => {
            pen.fillStyle = colours[i % 4]; pen.fillRect(0, 0, W, H);
            for (let x = 0; x < W; x += 24) { pen.fillStyle = 'rgba(0,0,0,.16)'; pen.fillRect(x, 14, 9, H - 28); pen.fillStyle = 'rgba(255,255,255,.07)'; pen.fillRect(x + 12, 14, 6, H - 28); }
            pen.fillStyle = 'rgba(0,0,0,.3)'; pen.fillRect(0, 0, W, 12); pen.fillRect(0, H - 12, W, 12);
            pen.fillStyle = '#f6f3ea'; pen.textBaseline = 'middle'; fit(pen, label, 800, 124, W - 150); pen.fillText(label, 74, H / 2 + 8);
        });
        const plain = matt(colours[i % 4]);
        const face = new MeshLambertMaterial({ map: side, emissive: 0xffffff, emissiveMap: side, emissiveIntensity: 0.28 });
        const one = new Mesh(new BoxGeometry(w, h, d), [plain, plain, plain, plain, face, plain]);
        one.position.set([0.6, -0.9, 0.9, -0.3][i % 4], h / 2 + (labels.length - 1 - i) * (h + 0.06), 0);
        group.add(one);
    });
    group.add(box(17, 0.6, 6, matt(0x2b3135), 0, -0.3, 0));
    return group;
}

/** Overhead signs, one lane each. */
export function gantry(signs) {
    const group = new Group();
    const steel = matt(0x59646c);
    for (const x of [-9.5, 9.5]) group.add(box(0.45, 10.5, 0.45, steel, x, 4.6, 0));
    group.add(box(19.4, 0.35, 0.35, steel, 0, 9.6, 0), box(19.4, 0.35, 0.35, steel, 0, 7.4, 0));
    signs.forEach(([name, line], i) => {
        const face = painted(768, 512, (pen, W, H) => {
            pen.fillStyle = '#0c5f3c'; pen.fillRect(0, 0, W, H);
            pen.strokeStyle = '#eef3ee'; pen.lineWidth = 10; pen.beginPath(); pen.roundRect(16, 16, W - 32, H - 32, 34); pen.stroke();
            pen.fillStyle = '#f4f7f2'; pen.textAlign = 'center';
            fit(pen, name, 800, 118, W - 110); pen.fillText(name, W / 2, 176);
            fit(pen, line, 600, 74, W - 110); pen.fillText(line, W / 2, 278);
            pen.lineWidth = 24; pen.lineCap = 'butt'; pen.beginPath(); pen.moveTo(W / 2, 450); pen.lineTo(W / 2, 345); pen.moveTo(W / 2 - 52, 392); pen.lineTo(W / 2, 338); pen.lineTo(W / 2 + 52, 392); pen.stroke();
        });
        const sign = new Mesh(new PlaneGeometry(5.7, 3.8), new MeshBasicMaterial({ map: face, color: 0xdddddd }));
        sign.position.set((i - (signs.length - 1) / 2) * 6.1, 8.5, 0.32);
        group.add(sign, box(5.8, 3.9, 0.12, matt(0x2b3135), sign.position.x, 8.5, 0.22));
    });
    return group;
}
