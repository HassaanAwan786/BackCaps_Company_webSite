// Where the camera stands, what it looks at, how wide and how shallow the focus is.
export const VIEWS = {
    hero: { p: [-10.2, 1.62, 0.95], t: [2.6, 1.5, -1.55], fov: 45, focus: 13, blur: 0.048 },
    desks: { p: [-1.55, 1.36, 0.35], t: [1.35, 0.98, 2.75], fov: 42, focus: 2.9, blur: 0.3 },
    agents: { p: [-7.2, 2.35, -0.1], t: [1.6, 0.85, -0.2], fov: 47, focus: 7.4, blur: 0.055 },
    back: { p: [6.1, 1.75, -0.2], t: [-3.2, 1.2, 1.35], fov: 46, focus: 7, blur: 0.065 },
    reception: { p: [5.1, 1.55, -0.45], t: [11.9, 1.86, -0.55], fov: 42, focus: 6.7, blur: 0.08 },
    // Stops along a task
    'at-reception': { p: [6.3, 1.45, 1.15], t: [9.6, 1.18, -0.6], fov: 42, focus: 3.0, blur: 0.28 },
    'at-intake': { p: [-1.5, 1.42, -0.15], t: [-3.0, 0.86, 1.85], fov: 40, focus: 2.35, blur: 0.28 },
    'at-scheduling': { p: [1.75, 1.36, 0.05], t: [0.12, 0.88, 1.75], fov: 38, focus: 2.2, blur: 0.28 },
    'at-research': { p: [5.6, 1.5, 0.05], t: [3.95, 0.92, 2.2], fov: 42, focus: 2.7, blur: 0.28 },
    'at-servers': { p: [5.35, 1.5, -0.9], t: [4.4, 1.1, -4.2], fov: 48, focus: 2.6, blur: 0.28 },
    'at-together': { p: [-5.9, 1.95, 0.1], t: [0.2, 0.9, 1.9], fov: 46, focus: 5.4, blur: 0.28 },
    'at-review': { p: [1.75, 1.72, -2.95], t: [-0.85, 0.8, -4.05], fov: 42, focus: 1.9, blur: 0.28 },
    // Zohaib's portfolio looks at it from the meeting room outwards.
    portfolio: { p: [-3.6, 1.45, -5.2], t: [1.1, 0.95, -1.6], fov: 46, focus: 3.2, blur: 0.25 },
    director: { p: [-5.3, 1.5, -2.9], t: [-8.3, 1.15, -5.2], fov: 48, focus: 3.4, blur: 0.2 },
};

// The same stops in a tall frame.
export const TALL = {
    hero: { p: [-9.2, 1.5, 0.1], t: [6, -3.1, -0.5], fov: 36 },
    reception: { p: [3.6, 1.5, -0.55], t: [11.9, 0.55, -0.55] },
    agents: { t: [1.6, 0.35, -0.3] },
    desks: { p: [-1.9, 1.5, -0.1], t: [1.0, 0.5, 2.5] },
    back: { p: [-4.4, 1.5, -1.0], t: [4.6, 0.62, 1.5], fov: 44 },
};

const smooth = (t) => t * t * (3 - 2 * t);
export function between(a, b, t) {
    const k = smooth(Math.min(1, Math.max(0, t)));
    const mix = (x, y) => x + (y - x) * k;
    return {
        p: a.p.map((v, i) => mix(v, b.p[i])), t: a.t.map((v, i) => mix(v, b.t[i])),
        fov: mix(a.fov, b.fov), focus: mix(a.focus, b.focus), blur: mix(a.blur, b.blur),
    };
}
