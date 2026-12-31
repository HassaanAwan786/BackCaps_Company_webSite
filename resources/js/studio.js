// Enhancements only. Every page and the inquiry form also work with JavaScript off.
import { bar, clock, pull, words } from './frame.js';
import { adapt } from './adapt.js';
import { inquiry } from './inquiry.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
bar();
clock();
words();
pull();

const form = document.querySelector('[data-inquiry]');
if (form) inquiry(form);

let office = null;
const relook = adapt({ grid: () => office?.grid });

const root = document.querySelector('[data-world]');
const sim = document.querySelector('[data-sim]');
if (sim || root) {
    const [{ simulator }, { world }] = await Promise.all([import('./simulator.js'), import('./world.js')]);
    const play = sim ? simulator(sim, { calm }) : null;
    if (root) office = world(root, { simulate: play, onlook: relook });
    if (play) new IntersectionObserver(([entry]) => play.near(entry.isIntersecting), { rootMargin: '-38% 0px -38%' }).observe(sim);
}
if (document.querySelector('[data-launch]')) {
    if (calm) document.documentElement.classList.add('laid');
    else import('./launches.js').then(({ launches }) => launches()).catch(() => document.documentElement.classList.remove('films'));
}
const shelves = document.querySelectorAll('[data-shelf]');
if (shelves.length) import('./shelf.js').then(({ shelf }) => shelves.forEach((root) => shelf(root, { calm })));
const services = document.querySelector('[data-explorer]');
if (services) import('./explorer.js').then(({ explorer }) => explorer(services, { calm }));

// Parts above a linked section change height as they start up, so aim again unless the visitor has moved.
if (location.hash.length > 1) {
    let moved = false;
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, () => { moved = true; }, { once: true, passive: true });
    const aim = () => { if (!moved) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); };
    for (const wait of [60, 400, 1100]) setTimeout(aim, wait);
}
