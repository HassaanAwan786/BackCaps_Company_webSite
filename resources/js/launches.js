// Product launches. Scrolling plays each one like a short film: a phone turns, a route is
// driven, a parcel changes hands. Without motion they are simply laid out on the page.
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

function streets(svg) {
    // A drawn town: a bent grid with a park and a river, not a real place.
    const g = svg.querySelector('.streets');
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const bend = (x, y) => [x + Math.sin(y / 190) * 26 + Math.sin(x / 260) * 14, y + Math.sin(x / 240) * 34];
    let html = '<path class="water" d="M-20 830 C260 760 380 900 700 850 S1180 930 1640 800 V960 H-20Z"/>';
    for (let i = 0; i < 26; i++) {
        const y = -40 + i * 42;
        const points = Array.from({ length: 34 }, (_, k) => bend(-60 + k * 52, y).map((v) => v.toFixed(1)).join(' '));
        html += `<path class="${i % 5 === 2 ? 'wide' : ''}" d="M${points.join('L')}"/>`;
    }
    for (let i = 0; i < 40; i++) {
        const x = -60 + i * 45;
        const cut = rnd() < 0.3 ? 8 + Math.floor(rnd() * 8) : 22;
        const points = Array.from({ length: cut }, (_, k) => bend(x + (k % 2) * 2, -40 + k * 46).map((v) => v.toFixed(1)).join(' '));
        html += `<path class="${i % 7 === 3 ? 'wide' : ''}" d="M${points.join('L')}"/>`;
    }
    g.innerHTML = html;
}

const film = (launch, build, { scrub = 0.7 } = {}) => {
    const tell = beats(launch);
    const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: launch, start: 'top top', end: 'bottom bottom', scrub, onUpdate: (self) => tell(self.progress), invalidateOnRefresh: true },
    });
    build(timeline);
    tell(0);
    return timeline;
};

const films = {
    hezzni(launch, wide) {
        const $ = (s) => launch.querySelector(s);
        streets($('[data-map]'));
        const route = $('[data-route]');
        const car = $('[data-car]');
        const length = route.getTotalLength();
        const drive = { s: 0 };
        const place = () => {
            const a = route.getPointAtLength(drive.s * length);
            const b = route.getPointAtLength(Math.min(length, drive.s * length + 2));
            car.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x || 0.01) * 57.3})`);
            route.style.strokeDasharray = `${drive.s * length} ${length}`;
        };
        place();
        film(launch, (t) => {
            t.fromTo($('[data-device]'), { rotateY: -46, rotateX: 12, rotateZ: 5, yPercent: 24, scale: 0.86 }, { rotateY: -14, rotateX: 4, rotateZ: 0, yPercent: 0, scale: 1, duration: 0.34, ease: 'power2.out' }, 0)
                .to($('[data-device]'), { rotateY: 13, rotateX: 2, duration: 0.34 }, 0.34)
                .to($('[data-device]'), wide ? { rotateY: 20, xPercent: -34, z: 60, duration: 0.3, ease: 'power2.inOut' } : { rotateY: 14, scale: 0.72, xPercent: -34, yPercent: 14, duration: 0.3, ease: 'power2.inOut' }, 0.68)
                .fromTo($('[data-map]'), { scale: 1.34, rotate: -3 }, { scale: 1, rotate: 0, duration: 1 }, 0)
                .to(drive, { s: 1, duration: 0.72, ease: 'power1.inOut', onUpdate: place }, 0.1)
                .fromTo($('[data-slab]'), { xPercent: 70, rotateY: -38, autoAlpha: 0 }, { xPercent: 0, rotateY: -13, autoAlpha: 1, duration: 0.3, ease: 'power3.out' }, 0.67);
        });
    },
    parcel(launch) {
        const $ = (s) => launch.querySelector(s);
        const relay = $('[data-relay]');
        const path = $('[data-relay-path]');
        const parcel = $('[data-parcel]');
        const go = { s: 0 };
        let length = 1;
        const stops = ['.relay-a', '.relay-b', '.relay-c'].map((s) => $(s));
        const lay = () => {
            const box = relay.getBoundingClientRect();
            const p = stops.map((el) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight]);
            const low = Math.max(...p.map(([, y]) => y)) + Math.min(46, box.height * 0.07);
            path.setAttribute('d', `M${-40} ${low} C${p[0][0] * 0.4} ${low} ${p[0][0] * 0.6} ${low} ${p[0][0]} ${low} S${p[1][0] - 60} ${low + 14} ${p[1][0]} ${low} S${p[2][0] - 60} ${low - 14} ${p[2][0]} ${low} S${box.width + 20} ${low} ${box.width + 60} ${low}`);
            length = path.getTotalLength();
            draw();
        };
        const draw = () => {
            const a = path.getPointAtLength(go.s * length);
            parcel.style.transform = `translate(${a.x}px, ${a.y}px)`;
            path.style.strokeDasharray = `${go.s * length} ${length}`;
        };
        lay();
        ScrollTrigger.addEventListener('refresh', lay);
        film(launch, (t) => {
            t.to(go, { s: 0.98, duration: 1, onUpdate: draw, ease: 'sine.inOut' }, 0);
            stops.forEach((el, i) => t.fromTo(el, { y: 70 + i * 26, rotateY: [26, -10, -26][i], opacity: 0.25 }, { y: 0, rotateY: [12, 0, -12][i], opacity: 1, duration: 0.24, ease: 'power2.out' }, i * 0.27));
            t.to(stops, { rotateY: 0, duration: 0.2 }, 0.8);
        });
    },
    order(launch, wide) {
        const $ = (s) => launch.querySelector(s);
        const bits = [...launch.querySelectorAll('.bit')];
        film(launch, (t) => {
            t.fromTo($('[data-dish]'), { rotate: -50, scale: 0.72, xPercent: wide ? 26 : 10 }, { rotate: 150, scale: wide ? 1.16 : 1, xPercent: wide ? -8 : 0, duration: 1 }, 0)
                .fromTo($('[data-device]'), { rotateY: 34, yPercent: 30, rotateZ: -4 }, { rotateY: 10, yPercent: 0, rotateZ: 0, duration: 0.28, ease: 'power2.out' }, 0)
                .to($('[data-device]'), { rotateY: -16, duration: 0.72 }, 0.28);
            bits.forEach((bit, i) => {
                const a = (i / bits.length) * Math.PI * 2 - 0.6;
                t.fromTo(bit, { x: 0, y: 0, scale: 0.2, autoAlpha: 0 }, { x: Math.cos(a) * (wide ? 270 : 150), y: Math.sin(a) * (wide ? 270 : 150), scale: 1, autoAlpha: 1, duration: 0.2, ease: 'back.out(1.4)' }, 0.22 + i * 0.022)
                    .to(bit, { x: 0, y: 0, scale: 0.25, autoAlpha: 0, duration: 0.16, ease: 'power2.in' }, 0.5 + i * 0.016)
                    .to(bit, { rotate: -100, duration: 0.5 }, 0.2);
            });
        });
    },
    loaders(launch, wide) {
        const $ = (s) => launch.querySelector(s);
        const trucks = [...$('[data-road]').children];
        film(launch, (t) => {
            t.fromTo($('[data-logo]'), { xPercent: 0, scale: 1 }, { xPercent: 0, y: () => (wide ? -innerHeight * 0.25 : 0), scale: wide ? 0.46 : 0.62, duration: 0.14, ease: 'power2.inOut' }, 0.03)
                .fromTo($('.launch-text'), { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.08 }, 0.14)
                .fromTo($('[data-road]'), { x: () => innerWidth * 1.02 }, { x: () => -$('[data-road]').scrollWidth, duration: 1 }, 0)
                .fromTo($('[data-device]'), { yPercent: 120, rotateY: -30 }, { yPercent: 0, rotateY: -12, duration: 0.26, ease: 'power3.out' }, 0.14)
                .to($('[data-device]'), wide ? { rotateY: 16, xPercent: -40, duration: 0.28, ease: 'power2.inOut' } : { rotateY: 12, scale: 0.74, xPercent: -32, duration: 0.28, ease: 'power2.inOut' }, 0.62)
                .fromTo($('[data-slab]'), { xPercent: 60, rotateY: -34, autoAlpha: 0 }, { xPercent: 0, rotateY: -11, autoAlpha: 1, duration: 0.3, ease: 'power3.out' }, 0.64);
            trucks.forEach((truck, i) => t.fromTo(truck, { y: 0 }, { y: i % 2 ? -3 : 3, duration: 0.12, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0));
        });
    },
};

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
    });
    addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
