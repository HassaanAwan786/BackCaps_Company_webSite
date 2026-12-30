// Enhancements only. Every page and the inquiry form also work with JavaScript off.
import { officeWalk } from './office/walk.js';

const menu = document.querySelector('.nav-small');
if (menu) {
    const summary = menu.querySelector('summary');
    menu.addEventListener('click', (event) => {
        if (event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('click', (event) => {
        if (!menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !menu.open) return;
        menu.open = false;
        summary.focus();
    });
}

document.querySelectorAll('[data-office]').forEach((root) => officeWalk(root));

const form = document.querySelector('[data-inquiry]');
if (form) inquiry(form);

function inquiry(form) {
    const field = form.elements;
    const error = form.querySelector('.form-error');
    const button = form.querySelector('[type=submit]');
    const localTime = form.querySelector('.local-time');
    const aiHint = form.querySelector('[data-ai-hint]');
    const AI = 'AI & Machine Learning';

    const hint = () => { aiHint.hidden = field.service.value !== AI; };
    field.service.addEventListener('change', hint);
    hint();

    // Links such as "Discuss an AI workflow" choose the service without reloading the page.
    document.querySelectorAll('[data-service]').forEach((link) => link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || !form.isConnected) return;
        event.preventDefault();
        field.service.value = link.dataset.service;
        hint();
        history.pushState(null, '', '#contact');
        document.querySelector('#contact').scrollIntoView();
        field.name.focus({ preventScroll: true });
    }));

    // The page may stay open past midnight in Pakistan, so check the earliest date again.
    const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    field.meeting_date?.addEventListener('focus', () => { field.meeting_date.min = today(); });

    // Slots are stored as Pakistan time ("02:30 PM"); show visitors elsewhere what that means for them.
    const showLocalTime = () => {
        const date = field.meeting_date.value;
        const slot = field.meeting_time.value.match(/^(\d{1,2}):(\d{2})\s*([AP])M$/i);
        localTime.textContent = '';
        if (!slot) return;
        if (!date) {
            localTime.textContent = 'Choose a date to go with that time.';
            return;
        }
        const hour = (Number(slot[1]) % 12) + (slot[3].toUpperCase() === 'P' ? 12 : 0);
        const time = new Date(`${date}T${String(hour).padStart(2, '0')}:${slot[2]}:00+05:00`);
        if (time.getTimezoneOffset() === -300) return;
        localTime.textContent = `That’s ${time.toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })} where you are.`;
    };
    if (localTime) form.addEventListener('change', showLocalTime);

    const mark = (names) => {
        for (const input of form.querySelectorAll('[name]')) {
            if (input.type === 'radio' || input.type === 'hidden') continue;
            if (names.includes(input.name)) input.setAttribute('aria-invalid', 'true');
            else input.removeAttribute('aria-invalid');
        }
    };
    const fail = (message, names = []) => {
        error.textContent = message;
        error.hidden = false;
        mark(names);
        const call = form.querySelector('.call');
        if (call && names.some((name) => name.startsWith('meeting_'))) call.open = true;
        error.focus({ preventScroll: true });
        error.scrollIntoView({ block: 'center' });
    };

    let sending = false;
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (sending) return;
        error.hidden = true;
        mark([]);

        if (field.meeting_date) {
            if (field.meeting_time.value && !field.meeting_date.value) {
                fail('Choose a date for that call time, or pick “No time”.', ['meeting_date']);
                return;
            }
            if (field.meeting_date.value && field.meeting_date.value < today()) {
                fail('That date has already passed in Pakistan. Choose a later one.', ['meeting_date']);
                return;
            }
        }

        sending = true;
        button.disabled = true;
        button.textContent = 'Sending…';
        try {
            const response = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
            if (response.ok) {
                const sent = document.querySelector('.sent');
                form.remove();
                sent.hidden = false;
                sent.focus();
                sent.scrollIntoView({ block: 'center' });
                return;
            }
            if (response.status === 422) {
                const { message, errors } = await response.json();
                fail(message, Object.keys(errors ?? {}));
            } else if (response.status === 419) {
                fail('This page has been open for a while. Copy your message, refresh the page and send it again.');
            } else {
                fail('That didn’t send. Try again, or email hello@backcaps.com.');
            }
        } catch {
            fail('That didn’t send. Check your connection and try again, or email hello@backcaps.com.');
        }
        sending = false;
        button.disabled = false;
        button.textContent = 'Send';
    });
}
