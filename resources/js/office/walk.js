// Connects the words, the buttons and the picture of the office. One state drives all three.
// The picture is a set of stills until the live scene takes over, and again if it ever fails.
const NAMES = ['overview', 'intake', 'scheduling', 'review'];

export function officeWalk(root, { set = 'wide', first = 0, load = () => import('./office.js') } = {}) {
    const items = [...root.querySelectorAll('[data-step]')];
    const steps = items.map((item) => NAMES.indexOf(item.dataset.step));
    const stage = root.querySelector('.office-stage');
    const img = stage.querySelector('img');
    const source = stage.querySelector('source');
    const controls = root.querySelector('.office-controls');
    const said = root.querySelector('[data-said]');
    const button = (name) => controls.querySelector(`[data-go=${name}]`);
    const { assets } = root.dataset;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const narrow = matchMedia('(max-width: 767px)');
    const alt = img.alt;

    let at = Math.max(0, steps.indexOf(first));
    let full = false;
    let office = null;
    let asked = 0;
    let canvas = null;

    root.classList.add('ready');
    controls.hidden = false;

    items.forEach((item, i) => {
        const heading = item.querySelector('.step-name');
        const control = document.createElement('button');
        control.type = 'button';
        control.append(...heading.childNodes);
        heading.append(control);
        control.addEventListener('click', () => show(i));
    });

    const sentence = () => {
        const item = items[at];
        const text = (full && item.querySelector('[data-plan=full]')) || item.querySelector('[data-plan=open]');
        const copy = text.cloneNode(true);
        copy.querySelector('.only-plain')?.remove();
        return copy.textContent.trim();
    };

    function still() {
        const name = `${NAMES[steps[at]]}${full && steps[at] >= 2 ? '-full' : ''}`;
        const wide = `${assets}${set}-${name}`;
        const wideSet = `${wide}-small.webp 800w, ${wide}.webp 1600w`;
        const tall = `${assets}tall-${name}`;
        const tallSet = `${tall}-small.webp 500w, ${tall}.webp 1000w`;
        const mine = ++asked;
        // Fetch first and swap after, so the picture never blinks.
        const next = new Image();
        next.sizes = img.sizes;
        next.srcset = source && narrow.matches ? tallSet : wideSet;
        const swap = () => {
            if (mine !== asked) return;
            if (source) source.srcset = tallSet;
            img.srcset = wideSet;
            img.src = `${wide}.webp`;
            img.alt = steps[at] ? sentence() : alt;
        };
        next.decode().then(swap, () => {});
    }

    function show(next, { quiet = false } = {}) {
        at = next;
        items.forEach((item, i) => (i === at ? item.setAttribute('aria-current', 'step') : item.removeAttribute('aria-current')));
        root.classList.toggle('full', full);
        button('back').disabled = at === 0;
        button('next').textContent = at === items.length - 1 ? 'Replay' : 'Next';
        button('full')?.setAttribute('aria-pressed', full);
        if (quiet) return;
        said.textContent = `Step ${at + 1} of ${items.length}. ${sentence()}`;
        if (office) office.go(steps[at], { conflict: full, instant: calm.matches });
        // Keep the still in step too. It is what a visitor falls back to if the scene is lost.
        still();
    }

    controls.addEventListener('click', (event) => {
        const go = event.target.closest('button')?.dataset.go;
        if (go === 'next') show(at === items.length - 1 ? 0 : at + 1);
        if (go === 'back' && at > 0) show(at - 1);
        if (go === 'full') {
            full = !full;
            show(Math.max(at, steps.indexOf(2)));
        }
        if (go === 'live') wake();
    });

    function drop() {
        root.classList.remove('live');
        canvas?.remove();
        canvas = office = null;
    }
    // The graphics card can take the scene away. The still is already in step; offer to try again.
    function lost() {
        drop();
        button('live').textContent = 'View in 3D';
        button('live').hidden = false;
    }

    let waking = false;
    async function wake() {
        if (waking || office) return;
        waking = true;
        const offer = button('live');
        if (!offer.hidden) offer.textContent = 'Loading…';
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        stage.append(canvas);
        try {
            const { createOffice } = await load();
            office = await createOffice(canvas, {
                assets, small: narrow.matches, set: narrow.matches && source ? 'tall' : set, step: steps[at], onLost: lost,
            });
            // The visitor may have moved on while it loaded.
            office.go(steps[at], { conflict: full, instant: true });
            // Settled light matches the still, so that is the moment to change over.
            const ready = () => {
                if (!office) return;
                if (canvas.dataset.state === 'idle' || canvas.dataset.state === 'moving') root.classList.add('live');
                else setTimeout(ready, 60);
            };
            setTimeout(ready, 60);
        } catch {
            drop();
        }
        offer.hidden = true;
        waking = false;
    }

    show(at, { quiet: true });

    const able = !calm.matches && !navigator.connection?.saveData && 'WebGL2RenderingContext' in window;
    if (able) {
        const plenty = !narrow.matches && matchMedia('(pointer: fine)').matches && (navigator.deviceMemory ?? 8) >= 4;
        if (!plenty) {
            button('live').hidden = false;
        } else {
            const near = new IntersectionObserver(([entry]) => {
                if (!entry.isIntersecting) return;
                near.disconnect();
                const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));
                const start = () => idle(wake, { timeout: 2500 });
                if (document.readyState === 'complete') start();
                else addEventListener('load', start, { once: true });
            });
            near.observe(stage);
        }
    }
    // Turning the phone changes the framing, so go back to pictures and let the visitor ask again.
    narrow.addEventListener('change', () => {
        if (!office) return;
        office.dispose();
        drop();
        if (able) {
            button('live').hidden = false;
            button('live').textContent = 'View in 3D';
        }
        still();
    });
    addEventListener('pagehide', (event) => {
        if (event.persisted) return;
        office?.dispose();
    });
}
