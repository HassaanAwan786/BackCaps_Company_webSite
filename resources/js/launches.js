// Product launches. Scrolling plays each one like a short film: a phone turns, a route is
// driven, a truck is filled. Without motion they are simply laid out on the page.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
    };
};

const film = (launch, build, { scrub = 0.7 } = {}) => {
    const tell = beats(launch);
    const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: launch, start: 'top top', end: 'bottom bottom', scrub, onUpdate: (self) => { tell(self.progress); if (launch.scene) launch.scene.goal = self.progress; launch.at = self.progress; }, invalidateOnRefresh: true },
    });
    build(timeline);
    tell(0);
    return timeline;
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
            t.fromTo($('[data-logo]'), { y: 0, scale: 1 }, { y: () => (wide ? -innerHeight * 0.29 : 0), scale: wide ? 0.46 : 0.62, duration: 0.12, ease: 'power2.inOut' }, 0.02)
                .fromTo($('.launch-text'), { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.07 }, 0.11)
                .fromTo($('[data-device]'), { yPercent: 120, rotateY: -34 }, { yPercent: 0, rotateY: -13, duration: 0.2, ease: 'power3.out' }, 0.12)
                .to($('[data-device]'), { rotateY: 4, duration: 0.32 }, 0.32)
                .to($('[data-device]'), { yPercent: 30, rotateY: 20, autoAlpha: 0, duration: 0.11, ease: 'power2.in' }, 0.65)
                .fromTo($('[data-slab]'), { xPercent: 60, rotateY: -34, autoAlpha: 0 }, { xPercent: 0, rotateY: -11, autoAlpha: 1, duration: 0.2, ease: 'power3.out' }, 0.7);
        });
    },
};

// The three-dimensional part of a film. It is prepared while its project is still a screen or
// two away, one project at a time, and only draws while it can be seen.
const able = () => !navigator.connection?.saveData && 'WebGL2RenderingContext' in window && (navigator.deviceMemory ?? 8) >= 4;
const scenes = { agentcaps: () => import('./show/agentcaps.js'), karighar: () => import('./show/karighar.js'), hezzni: () => import('./show/hezzni.js'), parcel: () => import('./show/parcel.js'), order: () => import('./show/order.js'), loaders: () => import('./show/loaders.js') };
const rest = () => new Promise((done) => { if ('requestIdleCallback' in window) requestIdleCallback(done, { timeout: 500 }); else setTimeout(done, 60); });
// The office at the top of the page goes first.
const first = document.querySelector('[data-world]') && able() ? new Promise((done) => {
    document.documentElement.addEventListener('office', () => setTimeout(done, 400), { once: true });
    setTimeout(done, 9000);
}) : Promise.resolve();
let queue = first;

function animate(launch, wide) {
    const canvas = launch.querySelector('[data-scene]');
    if (!canvas || !able()) return;
    let visible = false;
    const gate = () => launch.scene?.run(visible && !document.hidden);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; gate(); }).observe(launch);
    document.addEventListener('visibilitychange', gate);
    new IntersectionObserver(([entry], watcher) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        queue = queue.then(async () => {
            const [{ stage }, part] = await Promise.all([import('./show/stage.js'), scenes[launch.dataset.launch]()]);
            await rest();
            const scene = await stage(canvas, { ...part, wide });
            launch.scene = scene;
            scene.goal = scene.progress = launch.at ?? 0;
            scene.draw(scene.progress, 0);
            launch.classList.add('drawn');
            gate();
        }).catch((error) => console.info('This film stays a picture:', error.message));
    }, { rootMargin: '160% 0px' }).observe(launch);
}

export function launches() {
    const wide = matchMedia('(min-width: 900px)').matches;
    document.querySelectorAll('[data-launch]').forEach((launch) => {
        // Decode the pictures before they are needed, so nothing blinks half way through.
        new IntersectionObserver(([entry], watcher) => {
            if (!entry.isIntersecting) return;
            watcher.disconnect();
            launch.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; image.decode?.().catch(() => {}); });
        }, { rootMargin: '900px' }).observe(launch);
        films[launch.dataset.launch]?.(launch, wide);
        animate(launch, wide);
    });
    addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
