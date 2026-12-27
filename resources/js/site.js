// Homepage enhancements. The page and its form also work with JavaScript off.

const menu = document.querySelector('.nav-small');
menu?.addEventListener('click', (e) => {
    if (e.target.closest('a')) menu.open = false;
});

// Swap the hero picture for the live 3D scene, but only once everything else is done
// and only for visitors whose browser and settings welcome it.
const stage = document.querySelector('.stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (stage && !calm && !navigator.connection?.saveData && window.WebGL2RenderingContext) {
    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));

    const wake = () => idle(async () => {
        try {
            const { start } = await import('./hero.js');
            await start(stage);
            stage.classList.add('live');
        } catch {
            // No 3D here. The picture stays.
        }
    });

    if (document.readyState === 'complete') wake();
    else addEventListener('load', wake, { once: true });
}

// Services: fetch every picture as the list comes near, so opening one shows it at once.
const takes = document.querySelector('.takes');

if (takes) {
    new IntersectionObserver(([entry], watcher) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        takes.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    }, { rootMargin: '600px' }).observe(takes);

    takes.addEventListener('click', (e) => {
        const button = e.target.closest('button');
        if (!button) return;

        // Beside the wide panel one service always stays open, or the panel would be empty.
        const chosen = button.closest('.take');
        const close = chosen.classList.contains('open') && !matchMedia('(min-width: 1000px)').matches;
        for (const take of takes.children) {
            const on = take === chosen && !close;
            take.classList.toggle('open', on);
            take.querySelector('button').setAttribute('aria-expanded', on);
        }
    });
}

// Own products: on wide screens, pointing at a strip opens it. Clicking and the keyboard work too.
const own = document.querySelector('.own-row');

if (own) {
    let wait = 0;
    const show = (panel) => {
        for (const other of own.children) {
            other.classList.toggle('open', other === panel);
            other.querySelector('button').setAttribute('aria-expanded', other === panel);
        }
    };
    for (const panel of own.children) {
        // A short pause, so passing over the row on the way elsewhere doesn't set it off.
        panel.addEventListener('pointerenter', (e) => {
            clearTimeout(wait);
            if (e.pointerType === 'mouse') wait = setTimeout(show, 140, panel);
        });
        panel.querySelector('button').addEventListener('click', () => show(panel));
    }
    own.addEventListener('pointerleave', () => clearTimeout(wait));

    new IntersectionObserver(([entry], watcher) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        own.querySelectorAll('img').forEach((img) => {
            img.loading = 'eager';
            // Drawn together with its panel, never a moment later.
            img.decoding = 'sync';
        });
    }, { rootMargin: '600px' }).observe(own);
}

// "Also from the team": an endless slider that moves on by itself.
// Without JavaScript it is a plain row to scroll sideways.
const slider = document.querySelector('.more');
const sliderNav = document.querySelector('.more-nav');

if (slider && sliderNav) {
    const BEFORE = 2; // cards kept ready to the left, so it can be swiped both ways
    const cardWidth = () => slider.children[1].getBoundingClientRect().left - slider.children[0].getBoundingClientRect().left;
    let moving = 0;
    let goal = BEFORE; // the card the slider is heading for
    let settle = 0;
    let touching = false;

    // Take cards from one end and put them on the other, without anything appearing to move.
    const recentre = () => {
        const card = cardWidth();
        const at = slider.scrollLeft;
        const extra = Math.round(at / card) - BEFORE;
        for (let i = 0; i < extra; i++) slider.append(slider.firstElementChild);
        for (let i = 0; i > extra; i--) slider.prepend(slider.lastElementChild);
        if (extra) slider.scrollLeft = at - extra * card;
        goal -= extra;
    };

    const move = (step) => {
        cancelAnimationFrame(moving);
        slider.style.scrollSnapType = 'none';
        if (!moving) goal = Math.round(slider.scrollLeft / cardWidth());
        recentre();
        // Fast clicks add up, as far as there are cards to show.
        const last = Math.round((slider.scrollWidth - slider.clientWidth) / cardWidth());
        goal = Math.min(last, Math.max(0, goal + step));

        const from = slider.scrollLeft;
        const distance = goal * cardWidth() - from;
        const began = performance.now();
        const frame = (now) => {
            const t = calm ? 1 : Math.min(1, Math.max(0, now - began) / 700);
            slider.scrollLeft = from + distance * (1 - (1 - t) ** 4);
            if (t < 1) {
                moving = requestAnimationFrame(frame);
                return;
            }
            moving = 0;
            recentre();
            slider.style.scrollSnapType = '';
        };
        moving = requestAnimationFrame(frame);
    };

    // The ring around the next button is the clock: each time it fills, move on one card.
    const ring = sliderNav.querySelector('.ring');
    const holds = new Set();
    const hold = (why, on) => {
        holds[on ? 'add' : 'delete'](why);
        sliderNav.classList.toggle('held', holds.size > 0);
    };
    const restart = () => ring.getAnimations({ subtree: true }).forEach((clock) => { clock.currentTime = 0; });

    if (!calm) sliderNav.classList.add('auto');
    ring.addEventListener('animationiteration', () => move(1));

    sliderNav.addEventListener('click', (e) => {
        const button = e.target.closest('button');
        if (!button) return;
        move(Number(button.dataset.step));
        restart();
    });

    // Wait while someone is reading, using the keyboard or swiping, and while it is off screen.
    for (const area of [slider, sliderNav]) {
        area.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold('mouse', true); });
        area.addEventListener('pointerleave', () => hold('mouse', false));
        area.addEventListener('focusin', (e) => hold('focus', e.target.matches(':focus-visible')));
        area.addEventListener('focusout', () => hold('focus', false));
    }
    slider.addEventListener('touchstart', () => {
        touching = true;
        hold('touch', true);
    }, { passive: true });
    for (const end of ['touchend', 'touchcancel']) {
        slider.addEventListener(end, () => {
            touching = false;
            hold('touch', false);
            restart();
        });
    }
    hold('away', true);
    new IntersectionObserver(([entry]) => hold('away', !entry.isIntersecting), { threshold: 0.5 }).observe(slider);

    // After a swipe comes to rest, get ready for the next one. Moving a card would drop its focus.
    slider.addEventListener('scroll', () => {
        clearTimeout(settle);
        settle = setTimeout(() => {
            if (!moving && !touching && !slider.querySelector(':focus')) recentre();
        }, 160);
    }, { passive: true });

    // Start with the first project in view and the last two waiting on the left.
    for (let i = 0; i < BEFORE; i++) slider.prepend(slider.lastElementChild);
    new ResizeObserver(() => {
        if (!moving) slider.scrollLeft = BEFORE * cardWidth();
    }).observe(slider);
    sliderNav.hidden = false;
}

// Team descriptions: cut long ones so "… More" ends the last line, and offer the rest.
document.querySelectorAll('.team .bio').forEach((bio) => {
    const [text, button] = bio.children;
    const full = text.textContent;
    const words = full.split(' ');
    let open = false;

    const fit = () => {
        const style = getComputedStyle(bio);
        const limit = parseFloat(style.lineHeight) * Number(style.getPropertyValue('--lines')) + 2;
        const tooTall = () => bio.offsetHeight > limit;

        text.textContent = full;
        button.hidden = true;
        if (!tooTall()) return;

        button.hidden = false;
        button.textContent = open ? 'Less' : 'More';
        button.setAttribute('aria-expanded', open);
        if (open) return;

        for (let count = words.length - 1; count > 0 && tooTall(); count--) {
            text.textContent = `${words.slice(0, count).join(' ').replace(/[,.]$/, '')}…`;
        }
    };

    button.addEventListener('click', () => {
        open = !open;
        fit();
    });

    // Refit when the card's width changes, not when opening it changes its height.
    let width;
    new ResizeObserver(([entry]) => {
        if (entry.contentRect.width === width) return;
        width = entry.contentRect.width;
        fit();
    }).observe(bio);
    document.fonts.ready.then(fit);
});

const form = document.querySelector('.panel form');

if (form) {
    const error = form.querySelector('.form-error');
    const button = form.querySelector('[type=submit]');
    const localTime = form.querySelector('.local-time');

    // Slots are stored as Pakistan time ("02:30 PM"); show visitors elsewhere what that means for them.
    const showLocalTime = () => {
        const date = form.elements.meeting_date?.value;
        const slot = form.elements.meeting_time?.value.match(/^(\d{1,2}):(\d{2})\s*([AP])M$/i);
        localTime.textContent = '';
        if (!date || !slot) return;

        const hour = (Number(slot[1]) % 12) + (slot[3].toUpperCase() === 'P' ? 12 : 0);
        const time = new Date(`${date}T${String(hour).padStart(2, '0')}:${slot[2]}:00+05:00`);
        if (time.getTimezoneOffset() === -300) return;

        localTime.textContent = `That’s ${time.toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' })} where you are.`;
    };
    if (localTime) form.addEventListener('change', showLocalTime);

    const fail = (message) => {
        error.textContent = message;
        error.hidden = false;
        error.scrollIntoView({ block: 'center' });
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        error.hidden = true;
        button.disabled = true;
        button.textContent = 'Sending…';

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(form),
            });

            if (response.ok) {
                const sent = document.querySelector('.sent');
                form.remove();
                sent.hidden = false;
                sent.focus();
                return;
            }

            if (response.status === 422) fail((await response.json()).message);
            else if (response.status === 419) fail('This page has been open a while. Copy your message, refresh and send it again.');
            else fail("That didn’t send. Try again, or email hello@backcaps.com.");
        } catch {
            fail("That didn’t send. Check your connection and try again, or email hello@backcaps.com.");
        }

        button.disabled = false;
        button.textContent = 'Send';
    });
}
