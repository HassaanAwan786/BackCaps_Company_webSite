// Sections animate as they come into view, reset once they are fully off screen, and play again
// next time. Only opacity, position and size move, so nothing on the page shifts, and an animation
// leaves no styles behind when it ends. Without JavaScript, or with reduced motion, all is just there.

const SMOOTH = 'cubic-bezier(.2, .8, .2, 1)';
const SPRING = 'cubic-bezier(.3, 1.5, .5, 1)';

// How each kind starts; it ends as the stylesheet has it. Anything that is its own trigger must move
// up or down by less than the margins of `arriving` below, or moving could take it off screen again.
const kinds = {
    rise: { from: { opacity: 0, translate: '0 2.5rem' } },
    title: { from: { opacity: 0, translate: '0 3rem' }, duration: 900 },
    screens: { from: { opacity: 0, translate: '0 2.75rem', scale: '.94' }, duration: 1000, delay: 120 },
    zoom: { from: { opacity: 0, scale: '.92' }, duration: 1000 },
    slide: { from: { opacity: 0, translate: '-2.5rem 0' } },
    pop: { from: { opacity: 0, scale: '.4' }, duration: 600, easing: SPRING, step: 50 },
    left: { from: { opacity: 0, translate: '-4rem 0' }, delay: 100 },
    right: { from: { opacity: 0, translate: '4rem 0' }, delay: 100 },
    key: { from: { opacity: 0, translate: '0 -1.5rem', scale: '.9' }, duration: 500, easing: SPRING, step: 35 },
    paper: { from: { opacity: 0, translate: '0 2.5rem', rotate: '7deg' }, duration: 900, step: 130 },
    stamp: { from: { opacity: 0, scale: '1.9' }, duration: 450, delay: 450, easing: 'cubic-bezier(.5, 0, .3, 1)', step: 130 },
    brick: { from: { opacity: 0, translate: '0 -9rem' }, duration: 480, easing: 'cubic-bezier(.5, 0, .8, .6)', step: 130, reverse: true },
    letters: { from: { maxWidth: 0 }, to: { maxWidth: '100%' }, duration: 2400, delay: 400, easing: 'steps(27)' },
    wordmark: { from: { opacity: 0, translate: '0 55%' }, duration: 1100, delay: 150 },
};

// What to watch, what moves inside it (nothing named: the thing itself), and how.
const scenes = [
    ['.hero-text', ':scope > *', 'rise'],
    ['.showcase', '.stage', 'zoom'],
    ['.section > h2, .contact-text h2, .reach h2', null, 'title'],
    ['.lede, .more-head, .more, .takes, .also h3, .also li, .own-row article, .team > li, .contact, .contact-text > :not(h2), .panel, .reach > div > p', null, 'rise'],
    ['.featured article > div', ':scope > *', 'rise'],
    ['.featured article > img', null, 'screens'],
    ['.take > h3', null, 'slide'],
    ['.also svg', null, 'pop'],

    ['.hello', 'img', 'pop'],
    ['.hello', 'h1, blockquote', 'rise'],
    ['.badges', 'li', 'pop'],
    ['.typed', 'span', 'letters'],
    ['.pitch', null, 'rise'],
    ['.jobs > li', '.dot', 'pop'],
    ['.jobs > li:nth-child(odd)', '.when', 'left'],
    ['.jobs > li:nth-child(odd)', '.job', 'right'],
    ['.jobs > li:nth-child(even)', '.when', 'right'],
    ['.jobs > li:nth-child(even)', '.job', 'left'],
    ['.keys li', null, 'key'],
    ['.papers li', null, 'paper'],
    ['.seal', null, 'stamp'],
    ['.bricks', 'li', 'brick'],

    ['.site-footer .wrap', ':scope > :not(.wordmark)', 'rise'],
    ['.site-footer .wrap', '.wordmark span', 'wordmark'],
];

export function animateSections() {
    const watched = new Map(); // trigger → { waiting, groups: [{ kind, parts }], running }

    for (const [trigger, inside, name] of scenes) {
        for (const el of document.querySelectorAll(trigger)) {
            const parts = inside ? [...el.querySelectorAll(inside)] : [el];
            const kind = kinds[name];
            if (kind.reverse) parts.reverse();
            if (!watched.has(el)) watched.set(el, { waiting: false, groups: [], running: [] });
            watched.get(el).groups.push({ kind, parts });
        }
    }

    const wait = (scene) => {
        scene.waiting = true;
        scene.running.forEach((animation) => animation.cancel());
        scene.running = [];
        scene.groups.forEach(({ parts }) => parts.forEach((part) => part.classList.add('wait')));
    };

    const show = (scene) => {
        scene.waiting = false;
        scene.groups.forEach(({ parts }) => parts.forEach((part) => part.classList.remove('wait')));
    };

    const play = (scene, turns) => {
        show(scene);
        for (const { kind, parts } of scene.groups) {
            const { from, to, duration = 800, delay = 0, easing = SMOOTH, step = 80 } = kind;
            // Things of one kind arriving together, like a row of cards, follow one another.
            let turn = turns.get(kind) ?? 0;
            for (const part of parts) {
                scene.running.push(part.animate(to ? [from, to] : [{ ...from, offset: 0 }], {
                    duration, easing, fill: 'backwards', delay: delay + Math.min(turn++ * step, 700),
                }));
            }
            turns.set(kind, turn);
        }
    };

    // Off screen altogether: get ready for next time. What is on screen from the start stays as it is.
    const gone = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
            const scene = watched.get(target);
            if (!isIntersecting && !scene.waiting) wait(scene);
        }
    });

    // A little way in: play.
    const arriving = new IntersectionObserver((entries) => {
        const turns = new Map();
        for (const { target, isIntersecting } of entries) {
            const scene = watched.get(target);
            if (isIntersecting && scene.waiting) play(scene, turns);
        }
    }, { rootMargin: '-64px 0px -88px' });

    for (const el of watched.keys()) {
        gone.observe(el);
        arriving.observe(el);
    }

    // Someone moving through the page by keyboard never lands on something still hidden.
    document.addEventListener('focusin', ({ target }) => {
        for (const [el, scene] of watched) {
            if (scene.waiting && el.contains(target)) show(scene);
        }
    });
}
