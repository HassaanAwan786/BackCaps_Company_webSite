// Text that knows what is behind it. The bar, the logo, the buttons and the words over the
// office look at the actual picture underneath and turn light or dark, whichever reads
// better. If neither is clear enough, they ask for just as much shade as they need.
const LIGHT = 0.913; // brightness of the light ink, and of the dark one
const DARK = 0.0075;
const NEED = 5.5;

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const bright = (r, g, b) => 0.2126 * linear(r / 255) + 0.7152 * linear(g / 255) + 0.0722 * linear(b / 255);
const gamma = (l) => l ** (1 / 2.2);

export const GRID = [32, 18];

export function adapt({ grid = () => null, frozen = () => false } = {}) {
    const bar = document.querySelector('.bar');
    const parts = bar ? [...bar.querySelectorAll('.logo, .bar-links a, .clock, .sheet summary')] : [];
    const button = bar?.querySelector('.btn');
    const words = [...document.querySelectorAll('[data-adapt]')];
    const grounds = [...document.querySelectorAll('[data-launch], main > section, main > article, footer')].filter((el) => !el.querySelector(':scope > [data-launch]'));
    const picture = document.createElement('canvas');
    [picture.width, picture.height] = GRID;
    const pen = picture.getContext('2d', { willReadFrequently: true });
    const office = document.querySelector('.world');
    let still = null;

    // Before the office is live, look at the picture that stands in for it.
    function photograph() {
        const image = document.querySelector('.world-slide.on') ?? [...document.querySelectorAll('.world-still img')].find((el) => el.offsetParent !== null || getComputedStyle(el.parentElement).display !== 'none');
        if (!image?.complete || !image.naturalWidth) return null;
        if (still?.src === image.currentSrc && still.w === innerWidth) return still.data;
        const k = Math.max(innerWidth / image.naturalWidth, innerHeight / image.naturalHeight);
        const [w, h] = [innerWidth / k, innerHeight / k];
        try {
            pen.drawImage(image, (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h, 0, 0, ...GRID);
            still = { src: image.currentSrc, w: innerWidth, data: pen.getImageData(0, 0, ...GRID).data };
            return still.data;
        } catch { return null; }
    }

    const paint = (el) => {
        const [r, g, b, a = 1] = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
        return a > 0.5 ? [r, g, b] : null;
    };
    const under = (y) => grounds.find((el) => {
        const box = el.getBoundingClientRect();
        return box.top <= y && box.bottom > y;
    });

    // Darkest, brightest and middle of what lies behind a box.
    function range(box, data) {
        const [w, h] = GRID;
        const x0 = Math.max(0, Math.floor((box.left / innerWidth) * w));
        const x1 = Math.min(w - 1, Math.floor(((box.right - 1) / innerWidth) * w));
        const y0 = Math.max(0, Math.floor((box.top / innerHeight) * h));
        const y1 = Math.min(h - 1, Math.floor(((box.bottom - 1) / innerHeight) * h));
        const all = [];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const i = (y * w + x) * 4;
            all.push(bright(data[i], data[i + 1], data[i + 2]));
        }
        if (!all.length) return null;
        all.sort((a, b) => a - b);
        return { low: all[Math.floor(all.length * 0.04)], high: all[Math.ceil((all.length - 1) * 0.96)], middle: all[all.length >> 1] };
    }

    function dress(el, r, white = 1.6, patient = false) {
        const forLight = (LIGHT + 0.05) / (r.high + 0.05);
        const forDark = (r.low + 0.05) / (DARK + 0.05);
        const now = el.dataset.tone;
        // Lean towards the current ink, so nothing flickers, and a little towards white, which
        // reads better over a photograph of middling brightness.
        const lean = (tone) => (now === tone ? 1.25 : 1) * (tone === 'light' ? white : 1);
        // The greater part of the picture decides; the extremes only ask for shade.
        const light = (LIGHT + 0.05) / (r.middle + 0.05) * lean('light') >= (r.middle + 0.05) / (DARK + 0.05) * lean('dark');
        const tone = light ? 'light' : 'dark';
        if (now !== tone) {
            // Words wait until the picture has settled on its brightness, or they would blink
            // while the camera travels.
            if (now && patient) {
                if (el.want !== tone) { el.want = tone; el.since = performance.now(); }
                if (performance.now() - el.since < 160) { again(); return now; }
            }
            el.dataset.tone = tone;
        }
        el.want = null;
        let veil = 0;
        if (light && forLight < NEED) veil = 1 - gamma((LIGHT + 0.05) / NEED - 0.05) / gamma(r.high);
        if (!light && forDark < NEED) veil = (gamma(NEED * (DARK + 0.05) - 0.05) - gamma(r.low)) / (1 - gamma(r.low));
        veil = Math.round(Math.max(0, Math.min(0.9, veil)) * 20) / 20;
        if (el.veil !== veil) {
            el.veil = veil;
            el.style.setProperty('--veil', veil);
        }
        return tone;
    }

    const flat = ([r, g, b]) => { const l = bright(r, g, b); return { low: l, high: l, middle: l }; };
    function look() {
        const data = grid() ?? photograph();
        if (bar) {
            const middle = bar.getBoundingClientRect().height / 2;
            const ground = under(middle);
            // Only the office shows through; anywhere else a plain part has the page's own colour.
            const clear = office && ground?.matches('.clear');
            const colour = clear ? null : (ground && paint(ground)) ?? paint(document.body) ?? paint(document.documentElement);
            bar.classList.toggle('glass', !colour);
            bar.classList.toggle('tuned', !!colour);
            if (colour) bar.style.setProperty('--ground', colour.join(' '));
            for (const el of parts) {
                const box = el.getBoundingClientRect();
                if (!box.width) continue;
                const r = colour ? flat(colour) : data && range({ left: box.left, right: box.right, top: 0, bottom: middle * 2 }, data);
                if (r) dress(el, r);
            }
            if (button) {
                const box = button.getBoundingClientRect();
                const r = colour ? flat(colour) : data && range(box, data);
                // A blue button on blue would vanish, so there it turns white.
                if (r) button.classList.toggle('swap', Math.max(r.middle + 0.05, 0.2) / Math.min(r.middle + 0.05, 0.2) < 1.75);
            }
        }
        if (!data || frozen()) return;
        for (const el of words) {
            const box = (el.querySelector('[data-measure]') ?? el).getBoundingClientRect();
            if (box.bottom < 0 || box.top > innerHeight || !box.width) continue;
            const r = range(box, data);
            if (r) dress(el, r, 2.2, true);
        }
    }

    let later = 0;
    const again = () => { clearTimeout(later); later = setTimeout(() => soon(), 120); };
    let queued = false;
    const soon = () => {
        if (queued) return;
        queued = true;
        setTimeout(() => { queued = false; if (!document.hidden) look(); }, 70);
    };
    addEventListener('scroll', soon, { passive: true });
    addEventListener('resize', soon);
    addEventListener('load', soon, { once: true });
    new MutationObserver(() => { still = null; soon(); setTimeout(soon, 500); setTimeout(soon, 1200); }).observe(document.documentElement, { attributeFilter: ['data-time'] });
    look();
    return soon;
}
