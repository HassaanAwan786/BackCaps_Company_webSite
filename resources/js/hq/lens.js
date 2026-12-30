// The camera's glass and film: a little depth of field, bloom, tone and grain.
import { DepthTexture, HalfFloatType, LinearFilter, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, UnsignedIntType, Vector2, WebGLRenderTarget } from 'three';

const VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

// Undoes the squeezing the surfaces do, see headquarters.js.
const OPEN = 'vec3 open(vec3 c){ return c / max(.02, 1. - max(c.r, max(c.g, c.b))); }';

export function createLens(renderer, { samples, small: phone = false }) {
    const target = (options = {}) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...options });
    const scene = target({ depthBuffer: true, samples });
    scene.depthTexture = new DepthTexture(4, 4, UnsignedIntType);
    scene.depthTexture.minFilter = scene.depthTexture.magFilter = NearestFilter;
    const half = target();
    const soft = target();
    const glow = [target(), target(), target(), target()];
    const back = [target(), target(), target()];

    const flat = new Scene();
    const quad = new Mesh(new PlaneGeometry(2, 2));
    quad.frustumCulled = false;
    flat.add(quad);
    const eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const shader = (uniforms, fragmentShader) => new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader, depthTest: false, depthWrite: false, blending: NoBlending });
    const size = { value: new Vector2(1, 1) };
    const view = { near: { value: 0.1 }, far: { value: 900 }, focus: { value: 5 }, blur: { value: 0 } };
    const COC = `uniform float near, far, focus, blur; float metres(float d){ return near * far / (far - d * (far - near)); }
        float coc(float m){ return clamp(blur * (m - focus) / m, -1., 1.); }`;

    // Half size, with the blur amount in alpha.
    const shrink = shader({ t: { value: scene.texture }, d: { value: scene.depthTexture }, px: size, ...view }, `uniform sampler2D t, d; uniform vec2 px; varying vec2 vUv; ${COC} ${OPEN}
        void main(){ vec3 c = vec3(0.); float k = 0.; for (int i = 0; i < 4; i++) { vec2 o = (vec2(float(i & 1), float(i >> 1)) - .5) / px; c += texture2D(t, vUv + o).rgb * .25; if (blur > .01) { float q = coc(metres(texture2D(d, vUv + o).x)); if (abs(q) > abs(k)) k = q; } } gl_FragColor = vec4(min(open(c), vec3(24.)), k); }`);
    const bokeh = shader({ t: { value: half.texture }, px: { value: new Vector2(1, 1) }, turn: { value: 0 } }, `uniform sampler2D t; uniform vec2 px; uniform float turn; varying vec2 vUv;
        void main(){ vec4 mid = texture2D(t, vUv); vec3 c = mid.rgb; float w = 1., near = max(0., -mid.a); const float R = 13.; float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283;
          for (int i = 1; i < ${phone ? 18 : 44}; i++) { float r = sqrt(float(i) / ${phone ? '17.' : '43.'}) * R, a = float(i) * 2.39996 + a0; vec4 s = texture2D(t, vUv + vec2(cos(a), sin(a)) * r * px);
            float reach = abs(s.a) * R; if (s.a > mid.a) reach = min(reach, abs(mid.a) * R * 1.6 + .4); float k = smoothstep(r - 1.2, r + 1.2, reach); float spark = 1. + min(4., max(s.r, max(s.g, s.b))) * .5; c += s.rgb * k * spark; w += k * spark; near = max(near, k * max(0., -s.a)); }
          gl_FragColor = vec4(c / w, max(abs(mid.a), near)); }`);
    const down = shader({ t: { value: null }, px: { value: new Vector2(1, 1) }, first: { value: 0 } }, `uniform sampler2D t; uniform vec2 px; uniform float first; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb * .25; for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + .7854; c += texture2D(t, vUv + vec2(cos(a), sin(a)) * px * 1.5).rgb * .1875; } if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.95, 2.6, l); } gl_FragColor = vec4(c, 1.); }`);
    const up = shader({ t: { value: null }, b: { value: null }, px: { value: new Vector2(1, 1) } }, `uniform sampler2D t, b; uniform vec2 px; varying vec2 vUv;
        void main(){ vec3 c = vec3(0.); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) c += texture2D(t, vUv + vec2(float(x), float(y)) * px).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); gl_FragColor = vec4(c / 16. * .8 + texture2D(b, vUv).rgb, 1.); }`);
    const develop = shader({ t: { value: scene.texture }, s: { value: soft.texture }, g: { value: back[0].texture }, px: size, time: { value: 0 }, exposure: { value: 1 }, grain: { value: 0.006 }, bloom: { value: 0.16 }, fade: { value: 0 }, blurOn: { value: 1 }, warmth: { value: 0 } }, `uniform sampler2D t, s, g; uniform vec2 px; uniform float time, exposure, grain, bloom, fade, blurOn, warmth; varying vec2 vUv; ${OPEN}
        float hash(vec2 p, float t){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973) + t); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        vec3 film(vec3 x){ x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
        void main(){ vec2 o = 1. / px; vec3 c = texture2D(t, vUv).rgb;
          // Sharpen towards the neighbours' range and never past it, so edges get crisp without halos.
          vec3 up = texture2D(t, vUv + vec2(0., o.y)).rgb, e = texture2D(t, vUv + vec2(o.x, 0.)).rgb, u = texture2D(t, vUv - vec2(0., o.y)).rgb, v = texture2D(t, vUv - vec2(o.x, 0.)).rgb;
          c = open(clamp(c + (c - (up + e + u + v) * .25) * .55, min(c, min(min(up, e), min(u, v))), max(c, max(max(up, e), max(u, v)))));
          if (blurOn > .5) { vec4 q = texture2D(s, vUv) * .28; for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; q += texture2D(s, vUv + vec2(cos(a), sin(a)) * 2.6 / px) * .12; } c = mix(c, q.rgb, smoothstep(.06, .34, q.a)); } c += texture2D(g, vUv).rgb * bloom;
          float r = length((vUv - .5) * vec2(1.05, .9)); c *= mix(1., .62, smoothstep(.38, .86, r)); c *= mix(vec3(1.), vec3(1.03, 1., .95), warmth);
          c = film(c * exposure); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.06); c = pow(c, vec3(1. / 2.2));
          // Grain sits mostly in the mid-tones, like film.
          float seed = floor(time * 24.); float n = hash(gl_FragCoord.xy, fract(seed * .731)) + hash(gl_FragCoord.xy + 71., fract(seed * .377)) - 1.; c += n * grain * (.35 + 1.3 * l * (1. - l) * 2.);
          gl_FragColor = vec4(c * (1. - fade), 1.); }`);
    const small = new WebGLRenderTarget(32, 18, { depthBuffer: false });
    const pixels = new Uint8Array(32 * 18 * 4);
    let reading = false;
    const pass = (material, to) => {
        quad.material = material;
        renderer.setRenderTarget(to);
        renderer.render(flat, eye);
    };

    let blurry = true;
    return {
        plain: false,
        scene, develop, view,
        resize(w, h) {
            size.value.set(w, h);
            scene.setSize(w, h);
            const [hw, hh] = [Math.max(2, w >> 1), Math.max(2, h >> 1)];
            half.setSize(hw, hh);
            soft.setSize(hw, hh);
            bokeh.uniforms.px.value.set(1 / hw, 1 / hh);
            glow.forEach((g, i) => g.setSize(Math.max(2, hw >> (i + 1)), Math.max(2, hh >> (i + 1))));
            back.forEach((g, i) => g.setSize(Math.max(2, hw >> (i + 1)), Math.max(2, hh >> (i + 1))));
        },
        draw(camera, { time, focus, blur, exposure }) {
            view.near.value = camera.near;
            view.far.value = camera.far;
            view.focus.value = focus;
            view.blur.value = blur;
            develop.uniforms.time.value = time;
            develop.uniforms.exposure.value = exposure;
            if (this.plain) {
                Object.assign(develop.uniforms.blurOn, { value: 0 });
                develop.uniforms.bloom.value = develop.uniforms.grain.value = 0;
                pass(develop, null);
                return;
            }
            blurry = blur > 0.01;
            pass(shrink, half);
            if (blurry) pass(bokeh, soft);
            develop.uniforms.blurOn.value = blurry ? 1 : 0;
            let from = half;
            glow.forEach((g, i) => {
                down.uniforms.t.value = from.texture;
                down.uniforms.px.value.set(1 / from.width, 1 / from.height);
                down.uniforms.first.value = i ? 0 : 1;
                pass(down, g);
                from = g;
            });
            for (let i = 2; i >= 0; i--) {
                up.uniforms.t.value = (i === 2 ? glow[3] : back[i + 1]).texture;
                up.uniforms.b.value = glow[i].texture;
                up.uniforms.px.value.set(1 / glow[i + 1].width, 1 / glow[i + 1].height);
                pass(up, back[i]);
            }
            develop.uniforms.time.value = time;
            develop.uniforms.exposure.value = exposure;
            pass(develop, null);
        },
        /** A tiny copy of the last picture, read back without making the page wait. */
        async peek(out) {
            if (reading) return;
            reading = true;
            pass(develop, small);
            try {
                await renderer.readRenderTargetPixelsAsync(small, 0, 0, 32, 18, pixels);
                // Pictures start at the top, WebGL at the bottom.
                for (let y = 0; y < 18; y++) out.set(pixels.subarray((17 - y) * 128, (18 - y) * 128), y * 128);
            } catch { /* the context went away */ }
            reading = false;
        },
        dispose() {
            small.dispose();
            scene.depthTexture.dispose();
            [scene, half, soft, ...glow, ...back].forEach((t) => t.dispose());
            [shrink, bokeh, down, up, develop].forEach((m) => m.dispose());
            quad.geometry.dispose();
        },
    };
}
