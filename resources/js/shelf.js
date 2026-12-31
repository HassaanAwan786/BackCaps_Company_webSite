// A small stage that plays one project after the other. Pointing at a project in the list
// shows it, a click opens it. Slow computers get the pictures of the same scenes instead.
import { power } from './power.js';
import { captions } from './show/captions.js';
import { scenes } from './show/index.js';

const LONG = 15; // seconds for one project, enough to watch it and read about it

export function shelf(root, { calm = false } = {}) {
    const view = root.querySelector('.shelf-view');
    const door = view.querySelector('a');
    const notes = [...root.querySelectorAll('[data-note]')];
    const items = [...root.querySelectorAll('[data-scene-name]')]; // just the stage itself on a project's own page
    const base = root.dataset.pictures;
    const only = items.length === 1;
    let now = 0;
    let gone = 0; // how much of this project has played, 0 to 1
    let held = calm;
    let over = false;
    let seen = false; // close enough to have its scene ready
    let watched = false; // enough of it on screen to be worth playing
    let film = null;
    let turn = 0;
    let last = 0;
    let queue = Promise.resolve();
    const kept = new Map();

    const name = () => items[now].dataset.sceneName;
    // The words inside the picture follow what is happening in it.
    const words = Object.assign(document.createElement('p'), { className: 'shelf-words' });
    words.setAttribute('aria-hidden', 'true');
    view.append(words);
    const partOf = (p) => Math.max(0, captions[name()].filter(([from]) => p >= from).length - 1);
    function say(i) {
        const text = captions[name()][i][1];
        if (words.dataset.now === text) return;
        words.dataset.now = text;
        const line = Object.assign(document.createElement('span'), { textContent: text });
        words.replaceChildren(line);
    }
    function picture(part) {
        const file = `shelf-${name()}${part ? `-${part + 1}` : ''}.webp`;
        let image = kept.get(file);
        if (!image) {
            image = view.querySelector(`img[src$="/${file}"]`) ?? Object.assign(new Image(), { alt: '', decoding: 'async', src: base + file });
            if (!image.isConnected) view.prepend(image);
            kept.set(file, image);
        }
        if (image.classList.contains('on')) return;
        const show = () => {
            if (kept.get(file) !== image || !new RegExp(`^shelf-${name()}(-\\d)?\\.webp$`).test(file)) return;
            view.querySelectorAll('img').forEach((other) => other.classList.toggle('on', other === image));
        };
        if (image.complete) requestAnimationFrame(show);
        else image.addEventListener('load', show, { once: true });
    }

    function clear() {
        turn += 1;
        const old = film;
        film = null;
        if (!old) return;
        old.scene.run(false);
        old.canvas.classList.remove('on');
        setTimeout(() => { old.scene.dispose(); old.canvas.remove(); }, 600);
    }
    function make() {
        clear();
        if (power.level < 1 || calm || !seen) return;
        const mine = turn;
        const wanted = name();
        queue = queue.then(async () => {
            if (mine !== turn) return;
            const canvas = document.createElement('canvas');
            canvas.setAttribute('aria-hidden', 'true');
            // A download that fails only costs this project its live scene, not the next ones.
            try {
                const [{ stage }, part] = await Promise.all([import('./show/stage.js'), scenes[wanted]()]);
                if (mine !== turn) return;
                view.prepend(canvas);
                const scene = await stage(canvas, { ...part, wide: true, centred: true });
                if (mine !== turn) { scene.dispose(); canvas.remove(); return; }
                film = { scene, canvas };
                scene.goal = scene.progress = gone;
                scene.draw(gone, 0);
                canvas.classList.add('on');
                gate();
            } catch (error) {
                canvas.remove();
                console.info('This project stays a picture:', error.message);
            }
        });
    }
    const gate = () => film?.scene.run(watched && !document.hidden);

    function choose(i) {
        items[now].classList.remove('on');
        items[now].style.removeProperty('--gone');
        now = i;
        gone = 0;
        items[now].classList.add('on');
        const link = items[now].querySelector('a');
        if (door && link) {
            door.href = link.href;
            door.target = link.target;
            door.setAttribute('aria-label', `Open ${link.querySelector('strong').textContent}`);
        }
        notes.forEach((note, n) => note.classList.toggle('on', n === i));
        picture(0);
        say(0);
        make();
    }

    function tick(time) {
        if (!watched || document.hidden || calm) { last = 0; return; }
        requestAnimationFrame(tick);
        const dt = last ? Math.min(0.1, (time - last) / 1000) : 0;
        last = time;
        // Wait for the live scene, so its beginning isn't missed.
        const ready = film || power.level < 1 || time - since > 2500;
        if (!held && ready) gone += dt / LONG;
        // Have the code of the next project ready before its turn.
        if (!only && gone > 0.6 && fetched !== now && power.level > 0) { fetched = now; scenes[items[(now + 1) % items.length].dataset.sceneName]().catch(() => {}); }
        if (gone >= 1.12) {
            if (only || over) { gone = 0; if (film) film.scene.progress = 0; }
            else { since = time; choose((now + 1) % items.length); }
        }
        const at = Math.min(1, gone);
        // While the scene catches up, the words wait for it.
        const part = partOf(film ? film.scene.progress : at);
        if (film) film.scene.goal = at;
        else picture(part);
        say(part);
        if (!only) items[now].style.setProperty('--gone', at.toFixed(3));
    }
    let since = performance.now();
    let fetched = -1;

    items.forEach((item, i) => {
        const pick = () => { over = true; if (i !== now) { since = performance.now(); choose(i); } };
        item.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') pick(); });
        item.addEventListener('pointerleave', () => { over = false; });
        item.addEventListener('focusin', pick);
        item.addEventListener('focusout', () => { over = false; });
    });
    const button = root.querySelector('.shelf-pause');
    if (button && !calm) {
        button.hidden = false;
        button.addEventListener('click', () => {
            held = !held;
            button.setAttribute('aria-pressed', String(held));
        });
    }
    power.changed((level) => { if (level < 1) { clear(); picture(0); } });
    document.addEventListener('visibilitychange', () => { gate(); if (!document.hidden && watched) requestAnimationFrame(tick); });
    if (!only) items[now].classList.add('on');
    picture(0);
    say(0);
    // Built while it is close, played while it is watched, taken apart when it is far away.
    const near = (margin, then) => new IntersectionObserver(([entry]) => then(entry.isIntersecting), { rootMargin: margin }).observe(view);
    near('40% 0px', (yes) => { if (yes && !seen) { seen = true; since = performance.now(); make(); } });
    near('120% 0px', (yes) => { if (!yes && seen) { seen = false; clear(); } });
    new IntersectionObserver(([entry]) => {
        const was = watched;
        watched = entry.intersectionRatio >= 0.35;
        gate();
        if (watched && !was) { since = performance.now(); requestAnimationFrame(tick); }
    }, { threshold: [0, 0.35] }).observe(view);
}
