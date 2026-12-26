// Homepage enhancements. The page and its form also work with JavaScript off.

const menu = document.querySelector('.nav-small');
menu?.addEventListener('click', (e) => {
    if (e.target.closest('a')) menu.open = false;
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
