// Product launches. Scrolling plays each one like a short film: a phone turns, a route is
// driven, a truck is filled. Without motion they are simply laid out on the page.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { power } from './power.js';

gsap.registerPlugin(ScrollTrigger);

const beats = (launch) => {
    const items = [...launch.querySelectorAll('.beats li')];
    const screens = [...launch.querySelectorAll('[data-device] [data-screen]')];
    let last = -1;
    return (progress) => {
        const now = Math.min(items.length - 1, Math.max(0, Math.floor(progress * items.length * 0.999)));
        if (now === last) return;
        last = now;
        items.forEach((item, i) => { item.classList.toggle('on', i === now); item.classList.toggle('past', i < now); });
        if (screens.length > 1) screens.forEach((image, i) => image.classList.toggle('on', i === Math.min(now, screens.length - 1)));
        launch.dataset.beat = now;
        launch.slides?.(now);
    };
};

// Scrolling says where a film should be; the film gets there at its own pace. However hard
// someone flicks the wheel, a scene is never over before it could be seen.
const moving = new Set();
gsap.ticker.add((_, ms) => { for (const step of moving) step(Math.min(0.1, ms / 1000)); });

const film = (launch, build) => {
    const tell = beats(launch);
    const steps = launch.querySelectorAll('.beats li').length || 3;
    const most = 1 / (steps * 1.5); // the share of a film that may pass in a second
    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    build(timeline);
    let goal = 0;
    let now = 0;
    let seen = false;
    const show = () => {
        timeline.progress(now);
        tell(now);
        launch.at = now;
        if (launch.scene) launch.scene.goal = now;
    };
    const step = (dt) => {
        const left = goal - now;
        if (Math.abs(left) < 0.0004) {
            now = goal;
            moving.delete(step);
        } else now += Math.max(-most * dt, Math.min(most * dt, left * (1 - Math.exp(-dt * 5))));
        show();
    };
    const jump = () => { now = goal; moving.delete(step); show(); };
    const watcher = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (!seen) jump(); });
    watcher.observe(launch);
    launch.undo = () => { watcher.disconnect(); moving.delete(step); };
    ScrollTrigger.create({
        trigger: launch, start: 'top top', end: 'bottom bottom',
        onUpdate(self) { goal = self.progress; if (seen) moving.add(step); else jump(); },
        onRefresh(self) {
            // Measure again from the start: a timeline keeps its old numbers otherwise.
            timeline.progress(0, true).invalidate();
            goal = self.progress;
            jump();
        },
    });
    show();
    return timeline;
};

/** How far a logo has to move so that, once it has shrunk, it rests just above a text. */
const above = (logo, text, scale) => {
    const top = text.offsetTop - text.offsetHeight / 2;
    return top - 22 - (logo.offsetHeight * scale) / 2 - (logo.offsetTop + logo.offsetHeight / 2);
};

const films = {
    hezzni(launch) {
        const $ = (s) => launch.querySelector(s);
        film(launch, (t) => {
            t.fromTo($('[data-device]'), { rotateY: -42, rotateZ: 4, yPercent: 26 }, { rotateY: -13, rotateZ: 0, yPercent: 0, duration: 0.18, ease: 'power2.out' }, 0)
                .to($('[data-device]'), { rotateY: 6, duration: 0.46 }, 0.18)
                .to($('[data-device]'), { yPercent: 30, rotateY: 20, autoAlpha: 0, duration: 0.11, ease: 'power2.in' }, 0.65)
                .fromTo($('[data-slab]'), { xPercent: 60, rotateY: -34, autoAlpha: 0 }, { xPercent: 0, rotateY: -11, autoAlpha: 1, duration: 0.2, ease: 'power3.out' }, 0.7);
        });
    },
    parcel(launch, wide) {
        const $ = (s) => launch.querySelector(s);
        const inn = (t, el, when) => t.fromTo(el, { yPercent: 70, rotateY: -34, autoAlpha: 0 }, { yPercent: 0, rotateY: -12, autoAlpha: 1, duration: 0.09, ease: 'power3.out', immediateRender: true }, when);
        const out = (t, el, when) => t.to(el, { yPercent: -46, rotateY: 14, autoAlpha: 0, duration: 0.07, ease: 'power2.in' }, when);
        film(launch, (t) => {
            t.fromTo($('.relay-a'), { rotateY: -30, yPercent: 26 }, { rotateY: -12, yPercent: 0, duration: 0.1, ease: 'power2.out' }, 0)
                .to($('.relay-a'), { rotateY: -4, duration: 0.17 }, 0.1);
            out(t, $('.relay-a'), 0.27);
            inn(t, $('.relay-b'), 0.35);
            out(t, $('.relay-b'), 0.61);
            inn(t, $('.relay-c'), 0.69);
            t.to($('.relay-c'), { rotateY: wide ? 4 : -4, duration: 0.22 }, 0.78);
        });
    },
    order(launch) {
        const device = launch.querySelector('[data-device]');
        film(launch, (t) => {
            t.fromTo(device, { rotateY: -38, yPercent: 30, rotateZ: 4 }, { rotateY: -13, yPercent: 0, rotateZ: 0, duration: 0.16, ease: 'power2.out' }, 0)
                .to(device, { rotateY: 10, duration: 0.84 }, 0.16);
        });
    },
    agentcaps(launch) {
        film(launch, (t) => t.to({}, { duration: 1 }));
    },
    revstamp(launch, wide) {
        const [review, progress] = launch.querySelectorAll('[data-slab]');
        film(launch, (t) => {
            const inn = (el, when) => t.fromTo(el, { yPercent: 60, rotateY: -30, autoAlpha: 0 }, { yPercent: 0, rotateY: -10, autoAlpha: 1, duration: 0.09, ease: 'power3.out' }, when);
            inn(review, 0.36);
            t.to(review, { yPercent: -40, rotateY: 12, autoAlpha: 0, duration: 0.06, ease: 'power2.in' }, 0.51);
            inn(progress, 0.8);
            t.to({}, { duration: 0.11 }, 0.89);
        });
    },
    karighar(launch) {
        const device = launch.querySelector('[data-device]');
        film(launch, (t) => {
            t.fromTo(device, { rotateY: 34, yPercent: 30, rotateZ: -4 }, { rotateY: -11, yPercent: 0, rotateZ: 0, duration: 0.16, ease: 'power2.out' }, 0)
                .to(device, { rotateY: 8, duration: 0.84 }, 0.16);
        });
    },
    loaders(launch, wide) {
        const $ = (s) => launch.querySelector(s);
        film(launch, (t) => {
            t.fromTo($('[data-logo]'), { y: 0, scale: 1 }, { y: () => (wide ? above($('[data-logo]'), $('.launch-text'), 0.46) : 0), scale: wide ? 0.46 : 0.62, duration: 0.12, ease: 'power2.inOut' }, 0.02)
                // Only a fade: moving it would take over the centring its style sheet does.
                .fromTo($('.launch-text'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 0.11)
                .fromTo($('[data-device]'), { yPercent: 120, rotateY: -34 }, { yPercent: 0, rotateY: -13, duration: 0.2, ease: 'power3.out' }, 0.12)
                .to($('[data-device]'), { rotateY: 4, duration: 0.32 }, 0.32)
                .to($('[data-device]'), { yPercent: 30, rotateY: 20, autoAlpha: 0, duration: 0.11, ease: 'power2.in' }, 0.65)
                .fromTo($('[data-slab]'), { xPercent: 60, rotateY: -34, autoAlpha: 0 }, { xPercent: 0, rotateY: -11, autoAlpha: 1, duration: 0.2, ease: 'power3.out' }, 0.7);
        });
    },
};

// The three-dimensional part of a film. It is prepared while its project is still a screen or
// two away, one project at a time, and only draws while it can be seen.
const able = () => power.level > 0;
const scenes = { revstamp: () => import('./show/revstamp.js'), agentcaps: () => import('./show/agentcaps.js'), karighar: () => import('./show/karighar.js'), hezzni: () => import('./show/hezzni.js'), parcel: () => import('./show/parcel.js'), order: () => import('./show/order.js'), loaders: () => import('./show/loaders.js') };
const rest = () => new Promise((done) => { if ('requestIdleCallback' in window) requestIdleCallback(done, { timeout: 500 }); else setTimeout(done, 60); });
// The office at the top of the page goes first.
const first = document.querySelector('[data-world]') && able() ? new Promise((done) => {
    document.documentElement.addEventListener('office', () => setTimeout(done, 400), { once: true });
    setTimeout(done, 20000);
}) : Promise.resolve();
let queue = first;

// Where drawing would be too slow, each part of a film has its own picture.
function pictures(launch, wide) {
    if (launch.slides) return;
    const still = launch.querySelector('.launch-still');
    const first = still?.querySelector('img');
    if (!first) return;
    const count = launch.querySelectorAll('.beats li').length;
    const made = [first];
    const name = `scene-${launch.dataset.launch}`;
    const base = first.getAttribute('src').replace(/scene-.*$/, '');
    first.classList.add('launch-slide');
    launch.slides = (now) => {
        for (const i of [now, now + 1]) {
            if (i >= count || made[i]) continue;
            made[i] = Object.assign(new Image(), { alt: '', decoding: 'async', className: 'launch-slide', src: `${base}${name}-${i + 1}${wide ? '' : '-tall'}.webp` });
            still.append(made[i]);
        }
        made.forEach((image, i) => image.classList.toggle('on', i === now));
    };
    launch.slides(Number(launch.dataset.beat ?? 0));
}

// Phones and laptops frame the scenes differently, and a window can turn from one into the other.
const roomy = matchMedia('(min-width: 900px)');

function animate(launch) {
    const canvas = launch.querySelector('[data-scene]');
    if (!canvas) return;
    let visible = false;
    let wanted = false;
    let turn = 0;
    const gate = () => launch.scene?.run(visible && !document.hidden);
    const clear = () => {
        turn += 1;
        launch.scene?.dispose();
        launch.scene = null;
        launch.classList.remove('drawn');
    };
    const settle = () => {
        clear();
        pictures(launch, roomy.matches);
    };
    const make = () => {
        const mine = (turn += 1);
        queue = queue.then(async () => {
            if (!able() || mine !== turn) return;
            const [{ stage }, part] = await Promise.all([import('./show/stage.js'), scenes[launch.dataset.launch]()]);
            await rest();
            const scene = await stage(canvas, { ...part, wide: roomy.matches });
            if (!able() || mine !== turn) { scene.dispose(); return; }
            launch.scene = scene;
            scene.goal = scene.progress = launch.at ?? 0;
            scene.draw(scene.progress, 0);
            launch.classList.add('drawn');
            gate();
        }).catch((error) => {
            console.info('This film stays a picture:', error.message);
            settle();
        });
    };
    power.changed((level) => { if (!level) settle(); });
    roomy.addEventListener('change', () => {
        if (launch.slides) {
            launch.querySelectorAll('.launch-still img + img').forEach((image) => image.remove());
            launch.slides = null;
        }
        if (!able()) { settle(); return; }
        clear();
        if (wanted) make();
    });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; gate(); }).observe(launch);
    document.addEventListener('visibilitychange', gate);
    if (!able()) { settle(); return; }
    new IntersectionObserver(([entry], watcher) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        wanted = true;
        make();
    }, { rootMargin: '160% 0px' }).observe(launch);
}

export function launches() {
    document.querySelectorAll('[data-launch]').forEach((launch) => {
        // Decode the pictures before they are needed, so nothing blinks half way through.
        new IntersectionObserver(([entry], watcher) => {
            if (!entry.isIntersecting) return;
            watcher.disconnect();
            launch.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; image.decode?.().catch(() => {}); });
        }, { rootMargin: '900px' }).observe(launch);
        // Everything a film sets belongs to one context, so it can be taken back and set again.
        let context = null;
        const play = () => { context = gsap.context(() => films[launch.dataset.launch]?.(launch, roomy.matches), launch); };
        play();
        roomy.addEventListener('change', () => {
            launch.undo?.();
            context.revert();
            play();
            ScrollTrigger.refresh();
        });
        animate(launch);
    });
    addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
