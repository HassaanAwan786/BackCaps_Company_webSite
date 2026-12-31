// The services explorer. One drawing holds every part; choosing a service rearranges the
// same pieces, so design becomes a phone, a phone becomes a page, and a page a system.
import gsap from 'gsap';

const N = 14;
// x, y, width, height, corner, style, opacity for each of the fourteen pieces, on a 600 × 480 sheet
const P = (x, y, w, h, r = 8, look = 'line', o = 1) => ({ x, y, w, h, r, look, o });
const SCENES = {
    design: { caption: 'Wireframe to finished screen', parts: [P(60, 60, 200, 360, 26, 'line'), P(80, 90, 160, 110, 10, 'line'), P(80, 214, 120, 12, 6, 'line'), P(80, 236, 90, 12, 6, 'line'), P(80, 364, 160, 36, 10, 'line'), P(340, 60, 200, 360, 26, 'solid'), P(360, 90, 160, 110, 10, 'blue'), P(360, 214, 120, 12, 6, 'ink'), P(360, 236, 90, 12, 6, 'soft'), P(360, 364, 160, 36, 10, 'blue'), P(360, 266, 72, 72, 10, 'soft'), P(448, 266, 72, 72, 10, 'soft'), P(80, 266, 72, 72, 10, 'line'), P(168, 266, 72, 72, 10, 'line')], links: ['M268 240 H332'] },
    mobile: { caption: 'One app, every state', parts: [P(205, 20, 190, 400, 34, 'solid'), P(221, 62, 158, 128, 14, 'blue'), P(221, 204, 158, 42, 12, 'soft'), P(221, 256, 158, 42, 12, 'soft'), P(221, 308, 158, 42, 12, 'soft'), P(30, 84, 140, 290, 26, 'solid', 0.75), P(44, 112, 112, 60, 10, 'soft', 0.75), P(44, 184, 112, 12, 6, 'soft', 0.75), P(44, 206, 78, 12, 6, 'soft', 0.75), P(430, 84, 140, 290, 26, 'solid', 0.75), P(444, 112, 112, 150, 10, 'soft', 0.75), P(444, 276, 112, 12, 6, 'soft', 0.75), P(444, 330, 112, 28, 10, 'blue', 0.75), P(270, 34, 60, 14, 7, 'ink')], links: [] },
    web: { caption: 'The same page, from desk to pocket', parts: [P(20, 50, 420, 290, 14, 'solid'), P(20, 50, 420, 34, 14, 'soft'), P(44, 108, 180, 24, 6, 'ink'), P(44, 144, 140, 12, 6, 'soft'), P(44, 176, 96, 30, 8, 'blue'), P(252, 106, 164, 110, 10, 'blue'), P(44, 240, 114, 76, 10, 'soft'), P(172, 240, 114, 76, 10, 'soft'), P(300, 240, 116, 76, 10, 'soft'), P(450, 130, 130, 270, 24, 'solid'), P(464, 160, 102, 66, 8, 'blue'), P(464, 238, 102, 12, 6, 'ink'), P(464, 262, 102, 50, 8, 'soft'), P(464, 322, 102, 50, 8, 'soft')], links: [] },
    agents: { caption: 'Agents work, a person decides', parts: [P(30, 200, 110, 80, 14, 'solid'), P(48, 224, 74, 10, 5, 'ink'), P(48, 244, 50, 10, 5, 'soft'), P(215, 70, 130, 86, 14, 'solid'), P(233, 94, 90, 10, 5, 'blue'), P(233, 116, 60, 10, 5, 'soft'), P(215, 325, 130, 86, 14, 'solid'), P(233, 349, 90, 10, 5, 'blue'), P(233, 371, 60, 10, 5, 'soft'), P(430, 180, 140, 120, 60, 'blue'), P(470, 214, 60, 10, 5, 'white'), P(470, 236, 60, 10, 5, 'white'), P(482, 260, 36, 10, 5, 'white'), P(252, 226, 56, 28, 14, 'soft')], links: ['M140 240 C180 240 170 113 215 113', 'M140 240 C180 240 170 368 215 368', 'M345 113 C400 113 380 240 430 240', 'M345 368 C400 368 380 240 430 240'] },
    cloud: { caption: 'Layers that hold each other up', skew: true, parts: [P(130, 40, 340, 56, 12, 'blue'), P(150, 62, 90, 10, 5, 'white'), P(256, 62, 50, 10, 5, 'white'), P(130, 132, 340, 56, 12, 'solid'), P(150, 154, 60, 12, 6, 'soft'), P(226, 154, 60, 12, 6, 'soft'), P(302, 154, 60, 12, 6, 'soft'), P(130, 224, 340, 56, 12, 'solid'), P(150, 246, 120, 12, 6, 'ink'), P(290, 246, 60, 12, 6, 'soft'), P(130, 316, 340, 56, 12, 'solid'), P(150, 338, 40, 12, 6, 'blue'), P(204, 338, 40, 12, 6, 'soft'), P(258, 338, 40, 12, 6, 'soft')], links: ['M300 96 V132', 'M300 188 V224', 'M300 280 V316'] },
    consulting: { caption: 'From a tangle to a plan', parts: [P(40, 60, 520, 40, 10, 'solid'), P(58, 74, 120, 12, 6, 'ink'), P(40, 118, 180, 34, 10, 'blue'), P(120, 166, 190, 34, 10, 'soft'), P(230, 214, 150, 34, 10, 'blue'), P(230, 262, 220, 34, 10, 'soft'), P(360, 310, 200, 34, 10, 'blue'), P(440, 358, 120, 34, 10, 'soft'), P(212, 74, 40, 12, 6, 'soft'), P(300, 74, 40, 12, 6, 'soft'), P(388, 74, 40, 12, 6, 'soft'), P(476, 74, 40, 12, 6, 'soft'), P(56, 130, 60, 10, 5, 'white'), P(376, 322, 60, 10, 5, 'white')], links: [] },
};
const SVG = 'http://www.w3.org/2000/svg';

export function explorer(root, { calm = false } = {}) {
    const view = root.querySelector('[data-explorer-view]');
    const items = [...root.querySelectorAll('[data-service]')];
    root.classList.add('ready');
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 600 480');
    const sheet = document.createElementNS(SVG, 'g');
    const links = document.createElementNS(SVG, 'g');
    links.setAttribute('class', 'links');
    svg.append(sheet);
    sheet.append(links);
    const parts = Array.from({ length: N }, () => {
        const rect = document.createElementNS(SVG, 'rect');
        sheet.append(rect);
        return rect;
    });
    const caption = document.createElement('p');
    view.append(svg, caption);

    let now = '';
    function choose(key, { instant = false } = {}) {
        if (key === now) return;
        const scene = SCENES[key];
        const from = now;
        now = key;
        items.forEach((item) => {
            const on = item.dataset.service === key;
            item.classList.toggle('on', on);
            item.querySelector('button').setAttribute('aria-expanded', String(on));
        });
        caption.textContent = scene.caption;
        const time = instant || calm ? 0 : 0.75;
        scene.parts.forEach((p, i) => {
            const { look, o, r, ...box } = p;
            parts[i].setAttribute('class', look);
            // Consulting starts from a tangle, so its pieces arrive from everywhere.
            if (key === 'consulting' && from && time) gsap.set(parts[i], { rotate: ((i * 47) % 50) - 25, transformOrigin: '50% 50%' });
            gsap.to(parts[i], { attr: { x: box.x, y: box.y, width: box.w, height: box.h, rx: r }, rotate: 0, opacity: o, duration: time, delay: time ? i * 0.018 : 0, ease: 'power3.inOut', overwrite: 'auto' });
        });
        gsap.to(sheet, { skewY: scene.skew ? -7 : 0, scaleX: scene.skew ? 0.94 : 1, transformOrigin: '50% 50%', duration: time, ease: 'power3.inOut' });
        links.replaceChildren(...scene.links.map((d) => {
            const path = document.createElementNS(SVG, 'path');
            path.setAttribute('d', d);
            path.setAttribute('pathLength', '1');
            if (time) gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, delay: 0.55, ease: 'power2.out' });
            return path;
        }));
        view.classList.toggle('flowing', scene.links.length > 1);
    }
    const reset = SCENES.design;
    reset.parts.forEach((p, i) => gsap.set(parts[i], { attr: { x: p.x, y: p.y, width: p.w, height: p.h, rx: p.r } }));
    choose('design', { instant: true });
    items.forEach((item) => item.querySelector('button').addEventListener('click', () => choose(item.dataset.service)));

    // It moves on by itself. Choosing a service holds it there for a while, then it goes on.
    if (calm) return;
    const EACH = 5200;
    const REST = 14000;
    let gone = 0;
    let long = EACH;
    let last = 0;
    let seen = false;
    let held = false;
    let over = false;
    const tick = (time) => {
        if (!seen || document.hidden) { last = 0; return; }
        requestAnimationFrame(tick);
        if (last && !held && !over) gone += Math.min(100, time - last);
        last = time;
        const i = items.findIndex((item) => item.dataset.service === now);
        if (gone >= long) {
            items[i].style.removeProperty('--gone');
            gone = 0;
            long = EACH;
            choose(items[(i + 1) % items.length].dataset.service);
            return;
        }
        items[i].style.setProperty('--gone', (gone / long).toFixed(3));
    };
    items.forEach((item) => item.querySelector('button').addEventListener('click', () => {
        items.forEach((other) => other.style.removeProperty('--gone'));
        gone = 0;
        long = REST;
    }));
    const list = root.querySelector('.explorer-list');
    // Someone reading a service with the pointer or the keyboard on it isn't interrupted.
    list.addEventListener('pointerover', (event) => { over = event.pointerType === 'mouse' && Boolean(event.target.closest('.on')); });
    list.addEventListener('pointerleave', () => { over = false; });
    list.addEventListener('focusin', (event) => { over = event.target.matches(':focus-visible'); });
    list.addEventListener('focusout', () => { over = false; });

    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'link', textContent: 'Pause' });
    button.addEventListener('click', () => { held = !held; button.textContent = held ? 'Play' : 'Pause'; });
    const foot = document.createElement('div');
    foot.className = 'explorer-foot';
    view.removeAttribute('aria-hidden');
    svg.setAttribute('aria-hidden', 'true');
    caption.setAttribute('aria-hidden', 'true');
    caption.replaceWith(foot);
    foot.append(caption, button);

    // Room for the longest text, so the page below never moves when the service changes.
    const room = () => {
        const folds = [...root.querySelectorAll('.fold > div')].map((fold) => [...fold.children].reduce((sum, child) => sum + child.offsetHeight, 20));
        const heads = items.reduce((sum, item) => sum + item.querySelector('h3').offsetHeight + 1, 1);
        list.style.minHeight = `${heads + Math.max(...folds)}px`;
    };
    new ResizeObserver(room).observe(root);
    new IntersectionObserver(([entry]) => {
        const was = seen;
        seen = entry.isIntersecting;
        if (seen && !was) requestAnimationFrame(tick);
    }, { rootMargin: '-30% 0px -30%' }).observe(root);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && seen) requestAnimationFrame(tick); });
}
