// Materials and the small drawn textures behind them. Everything is generated from a
// fixed seed, so the stills and the live scene always match.
import {
    CanvasTexture, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, ShadowMaterial, SRGBColorSpace,
} from 'three';

export function random(seed) {
    let a = seed;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function draw(size, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    paint(canvas.getContext('2d'), size);
    const texture = new CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

const shade = ([r, g, b], k) => `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`;

// Grain runs along the x axis of the picture.
function grain(ctx, rnd, base, x, y, w, h, strength) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const count = Math.ceil(h / 2.2);
    for (let i = 0; i < count; i++) {
        const at = y + rnd() * h;
        const sway = (rnd() - 0.5) * 7;
        ctx.strokeStyle = shade(base, 1 + (rnd() - 0.62) * strength);
        ctx.globalAlpha = 0.16 + rnd() * 0.3;
        ctx.lineWidth = 0.5 + rnd() * 1.8;
        ctx.beginPath();
        ctx.moveTo(x, at);
        ctx.bezierCurveTo(x + w * 0.3, at + sway, x + w * 0.65, at - sway, x + w, at);
        ctx.stroke();
    }
    ctx.restore();
}

const wood = (base, seed, strength) => draw(512, (ctx, s) => {
    const rnd = random(seed);
    ctx.fillStyle = shade(base, 1);
    ctx.fillRect(0, 0, s, s);
    grain(ctx, rnd, base, 0, 0, s, s, strength);
});

const planks = (base, seed) => draw(1024, (ctx, s) => {
    const rnd = random(seed);
    const rows = 9;
    const h = s / rows;
    for (let row = 0; row < rows; row++) {
        let x = -rnd() * s * 0.5;
        const first = x;
        while (x < s) {
            const w = Math.min(s * (0.45 + rnd() * 0.4), first + s - x > s * 0.35 ? s : first + s - x);
            const depth = 0.91 + rnd() * 0.13;
            const tone = base.map((c) => c * depth);
            for (const shift of [0, s]) {
                ctx.fillStyle = shade(tone, 1);
                ctx.fillRect(x + shift, row * h, w, h);
                grain(ctx, rnd, tone, x + shift, row * h, w, h, 0.34);
                ctx.fillStyle = 'rgba(66,44,28,.42)';
                ctx.fillRect(x + shift, row * h, 1.6, h);
            }
            x += w;
            if (x - first >= s) break;
        }
        ctx.fillStyle = 'rgba(66,44,28,.42)';
        ctx.fillRect(0, row * h, s, 1.6);
    }
});

const weave = (base, seed) => {
    const texture = draw(256, (ctx, s) => {
    const rnd = random(seed);
    ctx.fillStyle = shade(base, 1);
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
        for (let x = 0; x < s; x += 4) {
            ctx.fillStyle = shade(base, 0.93 + rnd() * 0.1);
            ctx.fillRect(x + (y % 8 ? 2 : 0), y, 3, 3);
        }
    }
    });
    texture.repeat.set(4, 4);
    return texture;
};

// The shadow on the page thins out with distance, so the picture has no visible edge.
function fading(material) {
    material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
            .replace('void main() {', 'varying vec2 vGround;\nvoid main() {\n vGround = position.xz;');
        shader.fragmentShader = shader.fragmentShader
            .replace('void main() {', `varying vec2 vGround;\nvoid main() {
                vec2 past = max(abs(vGround) - vec2(4.4, 3.), 0.);
                float near = 1. - smoothstep(0., 1.25, length(past));`)
            .replace('( 1.0 - getShadowMask() )', '( 1.0 - getShadowMask() ) * near * near');
    };
    return material;
}

export function createMaterials() {
    const flat = (color, roughness = 0.8, more = {}) => new MeshStandardMaterial({ color, roughness, ...more });
    const textured = (map, roughness, more = {}) => new MeshStandardMaterial({ map, roughness, ...more });

    return {
        plaster: flat(0xefe7da, 0.94),
        cut: flat(0xfaf6ee, 0.9),
        frame: flat(0x20282b, 0.46, { metalness: 0.35 }),
        ink: flat(0x262c2e, 0.62),
        floor: textured(planks([200, 176, 147], 7), 0.56),
        oak: textured(wood([204, 164, 121], 11, 0.4), 0.55),
        walnut: textured(wood([122, 80, 54], 23, 0.62), 0.5),
        slat: textured(wood([139, 94, 64], 31, 0.5), 0.6),
        rug: textured(weave([214, 203, 184], 5), 1),
        rugDark: textured(weave([146, 151, 141], 9), 1),
        paper: flat(0xfbf8f1, 0.92, { side: DoubleSide }),
        mark: flat(0x6d7678, 0.9),
        ceramic: flat(0xf1ebe0, 0.38),
        clay: flat(0xc9a48a, 0.85),
        soil: flat(0x3d3029, 1),
        bark: flat(0x7c6552, 0.95),
        leaf: flat(0xffffff, 0.62, { side: DoubleSide }),
        brass: flat(0xb98a55, 0.36, { metalness: 0.7 }),
        copper: flat(0x8f3b20, 0.5, { metalness: 0.12 }),
        screen: flat(0x59666a, 0.5, { emissive: 0xb9c7c6, emissiveIntensity: 0.22 }),
        glass: new MeshPhysicalMaterial({
            color: 0xdfeae8, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false, side: DoubleSide,
        }),
        ground: fading(new ShadowMaterial({ color: 0x4a3524, opacity: 0.34 })),
        // One per place where work happens, so each can light up on its own.
        glow: [0, 1].map(() => flat(0xf4e6cf, 0.7, { emissive: 0xffb469, emissiveIntensity: 0 })),
        slot: flat(0x8f3b20, 0.5, { emissive: 0xe0561f, emissiveIntensity: 0 }),
        choice: flat(0x8f3b20, 0.5, { emissive: 0xe0561f, emissiveIntensity: 0, transparent: true }),
    };
}
