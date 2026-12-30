// What the monitors show: drawn sample work, and real project screens where we have them.
// Everything sits in one picture, so all displays draw together.
import { CanvasTexture, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three';
import { random } from './shapes.js';

const [CW, CH, COLS, ROWS] = [512, 288, 3, 3];
const NAMES = ['code', 'dispatch', 'chart', 'board', 'design', 'terminal', 'document', 'operations', 'week'];

function paint(c, name, rnd) {
    const bar = (x, y, w, h, fill, r = 3) => {
        c.fillStyle = fill;
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        c.fill();
    };
    const dark = '#0c1322';
    if (name === 'code' || name === 'terminal') {
        bar(0, 0, CW, CH, name === 'code' ? '#0d1526' : '#070b14', 0);
        const inks = ['#7fb2ff', '#c4d3ea', '#8fe0c0', '#ffc98a', '#7e8ba3'];
        const left = name === 'code' ? 112 : 18;
        if (name === 'code') {
            bar(0, 0, 92, CH, '#0a1120', 0);
            for (let i = 0; i < 13; i++) bar(12 + (i % 3 ? 10 : 0), 16 + i * 20, 30 + rnd() * 34, 6, '#33415c');
        }
        for (let i = 0; i < 19; i++) {
            let x = left + [0, 14, 28, 28, 14, 14, 28, 42, 28, 0][i % 10];
            const y = 14 + i * 14.4;
            for (let j = 0; j < 1 + rnd() * 5; j++) {
                const w = 14 + rnd() * 58;
                if (x + w > 440) break;
                bar(x, y, w, 6, inks[Math.floor(rnd() * inks.length)]);
                x += w + 7;
            }
        }
    } else if (name === 'chart') {
        bar(0, 0, CW, CH, '#f3f6fb', 0);
        for (let i = 0; i < 4; i++) {
            bar(18 + i * 121, 16, 110, 52, '#fff', 8);
            bar(30 + i * 121, 28, 40, 6, '#a9b6cb');
            bar(30 + i * 121, 44, 56, 11, '#142347');
        }
        bar(18, 82, 310, 188, '#fff', 8);
        bar(340, 82, 154, 188, '#fff', 8);
        c.lineWidth = 4;
        for (const [ink, base] of [['#1f62e6', 150], ['#8fb3f5', 190]]) {
            c.strokeStyle = ink;
            c.beginPath();
            for (let i = 0; i < 12; i++) c.lineTo(36 + i * 25, base + Math.sin(i * 0.8 + base) * 24 + rnd() * 14);
            c.stroke();
        }
        for (let i = 0; i < 6; i++) bar(356 + i * 22, 250 - (40 + rnd() * 110), 13, 40 + rnd() * 20 + 60, i === 4 ? '#1f62e6' : '#c3d4f6');
    } else if (name === 'board') {
        bar(0, 0, CW, CH, '#eef2f8', 0);
        for (let x = 0; x < 4; x++) {
            bar(16 + x * 122, 18, 60, 8, '#5d6d8a');
            for (let y = 0; y < 2 + ((x * 7) % 3); y++) {
                bar(16 + x * 122, 40 + y * 60, 112, 50, '#fff', 7);
                bar(26 + x * 122, 51 + y * 60, 34 + rnd() * 50, 6, '#1a2b4e');
                bar(26 + x * 122, 64 + y * 60, 70, 5, '#c6d0e0');
                bar(26 + x * 122, 76 + y * 60, 24, 6, ['#1f62e6', '#35b48a', '#f0a24a'][(x + y) % 3]);
            }
        }
    } else if (name === 'design') {
        bar(0, 0, CW, CH, '#1b2333', 0);
        bar(0, 0, 84, CH, '#121929', 0);
        bar(428, 0, 84, CH, '#121929', 0);
        for (let i = 0; i < 9; i++) bar(12, 18 + i * 24, 40 + rnd() * 24, 6, '#46546f');
        for (let i = 0; i < 3; i++) {
            const x = 112 + i * 104;
            bar(x, 34, 84, 182, '#fff', 12);
            bar(x + 8, 46, 68, 62, ['#cfe0ff', '#1f62e6', '#dfe6f1'][i], 7);
            for (let j = 0; j < 3; j++) bar(x + 8, 118 + j * 14, 68 - j * 14, 6, '#c4cedd');
            bar(x + 8, 186, 68, 18, '#142347', 6);
        }
        c.strokeStyle = '#3f8cff';
        c.lineWidth = 2;
        c.strokeRect(209, 28, 96, 194);
    } else if (name === 'document') {
        bar(0, 0, CW, CH, '#dfe5ee', 0);
        for (const x of [46, 268]) {
            bar(x, 18, 198, 260, '#fff', 4);
            bar(x + 18, 36, 90, 10, '#142347');
            for (let i = 0; i < 13; i++) bar(x + 18, 62 + i * 15, 110 + rnd() * 50, 5, i === 5 ? '#f0a24a' : '#b9c4d4');
        }
    } else if (name === 'week') {
        bar(0, 0, CW, CH, '#fff', 0);
        for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) {
            bar(20 + x * 96, 44 + y * 47, 88, 40, (x * 3 + y * 5) % 4 ? '#eaf0fa' : '#1f62e6', 6);
            if (!y) bar(20 + x * 96, 22, 40, 8, '#5d6d8a');
        }
    } else {
        bar(0, 0, CW, CH, dark, 0);
    }
}

export function createScreens(spots, shared, { pictures }) {
    const canvas = document.createElement('canvas');
    canvas.width = CW * COLS;
    canvas.height = CH * ROWS;
    const c = canvas.getContext('2d');
    const rnd = random(90);
    const cell = (i) => [(i % COLS) * CW, Math.floor(i / COLS) * CH];
    NAMES.forEach((name, i) => {
        c.save();
        c.translate(...cell(i));
        c.beginPath();
        c.rect(0, 0, CW, CH);
        c.clip();
        paint(c, name, rnd);
        c.restore();
    });
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 4;
    for (const [name, url] of Object.entries(pictures)) {
        const image = new Image();
        image.onload = () => {
            const [x, y] = cell(NAMES.indexOf(name));
            const k = Math.max(CW / image.width, CH / image.height);
            c.save();
            c.beginPath();
            c.rect(x, y, CW, CH);
            c.clip();
            c.drawImage(image, x, y, image.width * k, image.height * k);
            c.restore();
            texture.needsUpdate = true;
        };
        image.src = url;
    }

    const names = Object.keys(spots).filter((name) => name.startsWith('screen:'));
    const order = ['code', 'chart', 'dispatch', 'terminal', 'design', 'board', 'operations', 'code', 'document', 'week'];
    const data = new Float32Array(names.length * 4);
    const mesh = new InstancedMesh(new PlaneGeometry(1, 1), new ShaderMaterial({
        uniforms: { ...shared, tScreens: { value: texture } },
        vertexShader: 'attribute vec4 aShow; varying vec2 vUv; varying vec4 vShow; varying vec3 vN, vV; void main(){ vUv = uv; vShow = aShow; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vN = normalize(mat3(instanceMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform sampler2D tScreens; uniform float uTime, uEvening; varying vec2 vUv; varying vec4 vShow; varying vec3 vN, vV;
            void main(){ vec2 uv = vUv; float i = vShow.x; float scroll = step(vShow.w, .5) * 0.;
              // Code and terminals scroll line by line; the rest stays still apart from a soft refresh.
              if (i < .5 || abs(i - 5.) < .5) { float t = uTime * .13 + vShow.y * 7.; float s = (floor(t * 6.) + smoothstep(.75, 1., fract(t * 6.))) / 6.; if (uv.x > .19 || i > 1.) uv.y = fract(uv.y - s * .3); }
              vec2 cell = vec2(mod(i, 3.), 2. - floor(i / 3.)); vec2 e = vec2(.5 / 512., .5 / 288.); vec3 c = texture2D(tScreens, (cell + clamp(uv, e, 1. - e)) / 3.).rgb;
              float face = max(0., dot(normalize(vN), normalize(vV)));
              c *= (.55 + .45 * smoothstep(.05, .55, face)) * mix(1.5, 1.15, uEvening) * vShow.z; c += .012;
              gl_FragColor = vec4(c, 1.); }`,
    }), names.length);
    const fit = new Matrix4();
    const index = {};
    names.forEach((full, i) => {
        const name = full.slice(7);
        index[name] = i;
        const size = { wall: [1.84, 1.03], director: [0.73, 0.33], reception: [0.47, 0.33] }[name] ?? (/[02468]a$/.test(name) || name.endsWith('a') ? [0.65, 0.33] : [0.53, 0.33]);
        mesh.setMatrixAt(i, fit.copy(spots[full]).multiply(new Matrix4().makeScale(size[0], size[1], 1)));
        const show = { wall: 'chart', director: 'board', reception: 'week' }[name] ?? order[i % order.length];
        data.set([NAMES.indexOf(show), rnd(), 1, 0], i * 4);
    });
    const show = new InstancedBufferAttribute(data, 4);
    mesh.geometry.setAttribute('aShow', show);
    mesh.frustumCulled = false;
    return {
        mesh,
        texture,
        /** Change what a display shows, or how brightly. */
        set(name, what, power = 1) {
            if (!(name in index)) return;
            if (what) data[index[name] * 4] = NAMES.indexOf(what);
            data[index[name] * 4 + 2] = power;
            show.needsUpdate = true;
        },
        at: (name) => new Vector3().setFromMatrixPosition(spots[`screen:${name}`]),
    };
}
