// The office behind the page. It loads after everything else, follows the scroll, and only
// draws while a part of the page actually lets you see it.
import { between, VIEWS } from './hq/views.js';

const canRun = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData
    && 'WebGL2RenderingContext' in window && (navigator.deviceMemory ?? 8) >= 4;

export function world(root, { simulate, single, onlook } = {}) {
    const windows = [...document.querySelectorAll('[data-view]')];
    const { assets } = root.dataset;
    const doc = document.documentElement;
    const evening = () => (doc.dataset.time === 'day' ? 0 : 1);
    const upright = matchMedia('(max-aspect-ratio: 1/1)');
    let hq = null;
    let shown = new Set();
    let ends = [];

    const seen = new IntersectionObserver((entries) => {
        for (const e of entries) shown[e.isIntersecting ? 'add' : 'delete'](e.target);
        root.classList.toggle('covered', !shown.size);
        gate();
    }, { rootMargin: '4% 0px' });
    windows.forEach((w) => seen.observe(w));
    const gate = () => hq?.run(shown.size > 0 && !document.hidden);
    document.addEventListener('visibilitychange', gate);

    // On upright screens, step back a little and keep the subject above the words.
    const view = (name) => {
        const v = VIEWS[name];
        if (!upright.matches) return v;
        const back = v.p.map((x, i) => x + (x - v.t[i]) * (name.startsWith('at-') ? 0.16 : 0));
        // In a tall frame the logo and the walkway carry the picture, not the ceiling.
        const tall = { hero: { p: [-9.2, 1.5, 0.1], t: [6, -3.1, -0.5], fov: 36 }, reception: { p: [3.6, 1.5, -0.55], t: [11.9, 0.55, -0.55] }, agents: { t: [1.6, 0.35, -0.3] }, desks: { p: [-1.9, 1.5, -0.1], t: [1.0, 0.5, 2.5] }, back: { t: [-3.2, 0.7, 0.6] } }[name];
        if (tall) return { ...v, ...tall };
        return { ...v, p: [Math.max(-11.6, Math.min(11.2, back[0])), back[1], Math.max(-5.7, Math.min(5.6, back[2]))], t: [v.t[0], v.t[1] - (name.startsWith('at-') ? 0.55 : 0), v.t[2]] };
    };

    function measure() {
        ends = windows.map((w) => {
            const box = w.getBoundingClientRect();
            return { name: w.dataset.view, top: box.top + scrollY, bottom: box.bottom + scrollY };
        });
    }
    function direct({ instant = false } = {}) {
        if (!hq || simulate?.playing) return;
        const y = scrollY + innerHeight * 0.5;
        let i = ends.findIndex((e) => y < e.bottom);
        if (i < 0) i = ends.length - 1;
        const here = ends[i];
        const next = ends[i + 1];
        // Each stop holds for a while, then the camera walks on to the next one.
        const from = here.top + (here.bottom - here.top) * 0.42;
        const to = next ? Math.max(here.bottom, Math.min(next.top + innerHeight * 0.45, here.bottom + innerHeight)) : from + 1;
        const t = next ? (y - from) / (to - from) : 0;
        hq.look(between(view(here.name), view(next?.name ?? here.name), t), { ease: 4.2, instant });
    }

    let busy = false;
    async function open() {
        if (hq || busy) return;
        busy = true;
        const canvas = document.createElement('canvas');
        root.append(canvas);
        try {
            const { createHeadquarters } = await import('./hq/headquarters.js');
            const scene = await createHeadquarters(canvas, {
                assets, small: Math.min(innerWidth, innerHeight) < 700, evening: evening(),
                onLost() { hq = null; simulate?.leave(); root.classList.remove('live'); canvas.remove(); },
            });
            hq = scene;
            let beat = 0;
            hq.onframe = () => {
                simulate?.pin(innerWidth, innerHeight);
                if (!(beat++ % 20)) onlook?.();
            };
            window.__hq = scene;
            measure();
            direct({ instant: true });
            if (single) hq.look(view(single), { instant: true });
            simulate?.enter(hq, view);
            gate();
            // Let the light settle for a moment before the picture gives way.
            setTimeout(() => root.classList.add('live'), 120);
        } catch (error) {
            canvas.remove();
            console.info('The office stays a picture:', error.message);
        }
        busy = false;
    }

    document.querySelector('[data-sim]')?.addEventListener('left', () => direct());

    let queued = false;
    const follow = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            hq?.wake();
            if (!single) direct();
        });
    };
    addEventListener('scroll', follow, { passive: true });
    addEventListener('resize', () => { measure(); follow(); });
    new ResizeObserver(() => { measure(); follow(); }).observe(document.body);
    addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') hq?.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    }, { passive: true });
    new MutationObserver(() => hq?.setEvening(evening())).observe(doc, { attributeFilter: ['data-time'] });

    if (canRun()) {
        const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 250));
        const start = () => idle(open, { timeout: 1500 });
        if (document.readyState === 'complete') start();
        else addEventListener('load', start, { once: true });
    }
    return { view, direct, get grid() { return root.classList.contains('live') && hq ? hq.seen : null; } };
}
