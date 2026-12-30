// How much this computer can draw.
//
//   2  everything: reflections, depth, shadows
//   1  the same scenes, drawn plainly
//   0  pictures that change as you scroll, nothing drawn live
//
// It is measured, not guessed from the browser's name: the same Edge is quick on one computer
// and crawls on the next, usually because its graphics chip is switched off and the processor
// has to paint everything. Add ?power=0, 1 or 2 to an address to see a level.
const KEY = 'power';
// A good computer can be busy for a moment, so one slow result only counts for an hour.
const HOUR = 3600e3;
const DAYS = 5 * 24 * HOUR;
const heard = new Set();
const asked = new URLSearchParams(location.search).get('power');

function memory() {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}
function remembered() {
    const { level = null, at = 0, times = 1 } = memory();
    return Date.now() - at < (times > 1 ? DAYS : HOUR) ? level : null;
}

// A small picture that is a lot of arithmetic. A graphics chip needs a millisecond or two for
// it, a processor standing in for one needs twenty times as long.
function sprint(gl) {
    const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }'));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform float s; out vec4 c; void main(){ vec3 v = vec3(gl_FragCoord.xy * .01, s); for (int i = 0; i < 40; i++) v = fract(v.yzx * 1.37 + sin(v) * .73); c = vec4(v, 1.); }'));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.viewport(0, 0, 1024, 1024);
    const seed = gl.getUniformLocation(program, 's');
    const drop = new Uint8Array(4);
    const lap = (i) => {
        const from = performance.now();
        gl.uniform1f(seed, i);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, drop);
        return performance.now() - from;
    };
    lap(0); // the first one also prepares the shader
    let best = lap(1);
    if (best > 8) best = Math.min(best, lap(2), lap(3));
    return best;
}

function look() {
    if (/^[012]$/.test(asked ?? '')) return Number(asked);
    if (navigator.connection?.saveData || !('WebGL2RenderingContext' in window)) return 0;
    if ((navigator.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 4) <= 2) return 0;
    const known = remembered();
    if (known !== null && known < 2) return known;
    // Ask for a real graphics chip. Browsers refuse when the processor would have to stand in.
    const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' });
    if (!gl) return 0;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const ms = sprint(gl);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/swiftshader|llvmpipe|software|basic render|warp/i.test(chip) || ms > 20) return 0;
    return ms > 11 ? 1 : 2;
}

const mark = (level) => {
    document.documentElement.classList.toggle('lean', level < 2);
    document.documentElement.classList.toggle('still', level < 1);
};

const before = memory();

export const power = {
    level: look(),
    /** Step down, tell everyone who draws, and remember it for the next pages. */
    lower(level, why = '') {
        if (level >= this.level) return;
        this.level = level;
        mark(level);
        console.info(`Drawing less, level ${level}: ${why}`);
        try { if (asked === null) localStorage.setItem(KEY, JSON.stringify({ level, at: Date.now(), times: (Date.now() - (before.at ?? 0) < DAYS ? before.times ?? 1 : 0) + 1 })); } catch { /* private window */ }
        for (const f of heard) f(level);
    },
    changed(f) { heard.add(f); },
};
mark(power.level);
