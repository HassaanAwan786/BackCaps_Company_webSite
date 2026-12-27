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
        const names = ['Hezzni', 'BackCaps Logistics', 'Delicacia Sphere', 'Hezzni', 'BackCaps Logistics'];
        const showing = document.querySelector('.showing');
        const [name, button] = showing.children;

        try {
            const { start } = await import('./hero.js');
            const hero = await start(stage, { onChange: (i) => { name.textContent = names[i]; } });
            stage.classList.add('live');
            showing.hidden = false;

            let paused = false;
            button.addEventListener('click', () => {
                paused = !paused;
                hero.pause(paused);
                button.textContent = paused ? 'Play' : 'Pause';
            });
        } catch {
            // No 3D here. The picture stays.
        }
    });

    if (document.readyState === 'complete') wake();
    else addEventListener('load', wake, { once: true });
}

const slider = document.querySelector('.more');
const sliderNav = document.querySelector('.more-nav');

if (slider && sliderNav) {
    const [previous, next] = sliderNav.children;

    const update = () => {
        const end = slider.scrollWidth - slider.clientWidth;
        sliderNav.hidden = end < 2;
        previous.disabled = slider.scrollLeft < 2;
        next.disabled = slider.scrollLeft > end - 2;
    };

    sliderNav.addEventListener('click', (e) => {
        const button = e.target.closest('button');
        if (!button) return;

        // Move by as many whole cards as fit on screen.
        const [first, second] = slider.children;
        const card = second.offsetLeft - first.offsetLeft;
        const count = Math.max(1, Math.floor(slider.clientWidth / card));
        slider.scrollBy({ left: button.dataset.step * count * card, behavior: calm ? 'auto' : 'smooth' });
    });

    slider.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(slider);
    update();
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
