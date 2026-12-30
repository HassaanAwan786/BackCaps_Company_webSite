// Everything around the content: the opening, the bar, the time of day, small responses.
const doc = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function clock() {
    const button = document.querySelector('[data-clock]');
    const show = () => button?.setAttribute('aria-pressed', String(doc.dataset.time !== 'day'));
    if (!button) return;
    button.hidden = false;
    show();
    button.addEventListener('click', () => {
        const next = doc.dataset.time === 'day' ? 'evening' : 'day';
        doc.classList.add('dusk');
        doc.dataset.time = next;
        try { localStorage.setItem('time', next); } catch { /* private window */ }
        show();
        setTimeout(() => doc.classList.remove('dusk'), 1400);
    });
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
        try { if (localStorage.getItem('time')) return; } catch { /* private window */ }
        doc.dataset.time = event.matches ? 'day' : 'evening';
        show();
    });
}

export function bar() {
    const header = document.querySelector('.bar');
    const sheet = header?.querySelector('.sheet');
    if (!header) return;
    let last = 0;
    const move = () => {
        const y = scrollY;
        header.classList.toggle('low', y > 40);
        if (y <= 500) header.classList.remove('away');
        // Small steps add up before the bar decides, so slow scrolling doesn't make it flutter.
        if (Math.abs(y - last) < 12) return;
        header.classList.toggle('away', y > 500 && y > last && !sheet.open);
        last = y;
    };
    addEventListener('scroll', move, { passive: true });
    move();
    header.addEventListener('focusin', () => header.classList.remove('away'));

    const summary = sheet.querySelector('summary');
    sheet.addEventListener('toggle', () => doc.classList.toggle('held', sheet.open));
    sheet.addEventListener('click', (event) => { if (event.target.closest('a')) sheet.open = false; });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !sheet.open) return;
        sheet.open = false;
        summary.focus();
    });

    // Mark the part of the page being read.
    const links = [...header.querySelectorAll('[data-for]')];
    const parts = links.map((link) => document.getElementById(link.dataset.for)).filter(Boolean);
    if (parts.length < 2) return;
    const seen = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) links.forEach((link) => link.classList.toggle('on', link.dataset.for === entry.target.id));
        }
    }, { rootMargin: '-45% 0px -50%' });
    parts.forEach((part) => seen.observe(part));
}

/** Words that arrive line by line or light up as they are read. */
export function words() {
    if (calm.matches) return;
    document.querySelectorAll('[data-words]').forEach((block) => {
        const text = block.textContent.trim();
        block.setAttribute('aria-label', text);
        block.innerHTML = text.split(/\s+/).map((word) => `<span aria-hidden="true">${word}</span>`).join(' ');
        const spans = [...block.children];
        const paint = () => {
            const box = block.getBoundingClientRect();
            const t = (innerHeight * 0.86 - box.top) / (innerHeight * 0.5);
            spans.forEach((span, i) => span.classList.toggle('lit', t * spans.length > i));
        };
        new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { addEventListener('scroll', paint, { passive: true }); paint(); } else removeEventListener('scroll', paint);
        }, { rootMargin: '20%' }).observe(block);
        block.classList.add('counted');
    });
    const arrive = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('in');
            arrive.unobserve(entry.target);
        }
    }, { rootMargin: '0px 0px -12%' });
    // Only things still below the fold wait for their turn; what is already visible stays put.
    document.querySelectorAll('[data-lines], [data-rise], .people li, .archive li, .service-list li, .facts > div, .phase-list li, .decisions > div, .journey li').forEach((item) => {
        if (item.closest('.hero') || item.getBoundingClientRect().top < innerHeight) return;
        item.classList.add('wait');
        arrive.observe(item);
    });
}

/** Buttons lean a little towards the mouse. */
export function pull() {
    if (calm.matches || !matchMedia('(pointer: fine)').matches) return;
    document.querySelectorAll('[data-pull]').forEach((button) => {
        button.addEventListener('pointermove', (event) => {
            const box = button.getBoundingClientRect();
            button.style.translate = `${((event.clientX - box.left) / box.width - 0.5) * 8}px ${((event.clientY - box.top) / box.height - 0.5) * 6}px`;
        });
        button.addEventListener('pointerleave', () => { button.style.translate = ''; });
    });
    document.querySelectorAll('[data-tilt]').forEach((card) => {
        const face = card.querySelector('.face');
        card.addEventListener('pointermove', (event) => {
            const box = face.getBoundingClientRect();
            face.style.setProperty('--rx', `${((event.clientY - box.top) / box.height - 0.5) * -7}deg`);
            face.style.setProperty('--ry', `${((event.clientX - box.left) / box.width - 0.5) * 9}deg`);
        });
        card.addEventListener('pointerleave', () => { face.style.removeProperty('--rx'); face.style.removeProperty('--ry'); });
    });
    // Project pictures follow the pointer down the list.
    const shot = document.querySelector('[data-archive-shot]');
    const list = document.querySelector('.archive ul');
    if (!shot || !list) return;
    const spot = { x: 0, y: 0, tx: 0, ty: 0, on: false, busy: false };
    const glide = () => {
        spot.x += (spot.tx - spot.x) * 0.16;
        spot.y += (spot.ty - spot.y) * 0.16;
        shot.style.translate = `${spot.x}px ${spot.y}px`;
        shot.style.rotate = `${Math.max(-7, Math.min(7, (spot.tx - spot.x) * 0.05))}deg`;
        if (spot.on || Math.abs(spot.tx - spot.x) > 0.5) requestAnimationFrame(glide);
        else spot.busy = false;
    };
    list.addEventListener('pointerover', (event) => {
        const src = event.target.closest('li')?.dataset.shot;
        shot.classList.toggle('on', Boolean(src));
        if (src && shot.dataset.src !== src) {
            shot.dataset.src = src;
            shot.style.backgroundImage = `url("${src}")`;
        }
    });
    list.addEventListener('pointermove', (event) => {
        spot.tx = event.clientX + 26;
        spot.ty = event.clientY - 130;
        if (!spot.on) { spot.x = spot.tx; spot.y = spot.ty; }
        spot.on = true;
        if (!spot.busy) { spot.busy = true; glide(); }
    });
    list.addEventListener('pointerleave', () => { spot.on = false; shot.classList.remove('on'); });
}
