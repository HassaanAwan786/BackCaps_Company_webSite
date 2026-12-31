// A task moves through the headquarters. Every step names a place, says what happens there
// in plain words, and waits for the visitor where a person would have to decide.
// All of it is invented for the demonstration; nothing is sent anywhere.
const PLACES = {
    reception: ['Reception', 'Every request comes in here and gets a folder of its own.'],
    intake: ['Intake agent', 'Reads the request and keeps only what the task needs.'],
    scheduling: ['Scheduling agent', 'Knows the calendar. Can suggest a time, but can’t book one.'],
    research: ['Drafting agent', 'Writes replies and reports from what the others found.'],
    servers: ['Your systems', 'Orders, records and files, opened only for the tools an agent was given.'],
    review: ['Human review', 'Where a person reads the result and decides.'],
};

const step = (place, title, text, more = {}) => ({ place, title, text, ...more });
const TASKS = {
    delivery: {
        name: 'Coordinate a delivery',
        steps: [
            step('reception', '“Can you move my delivery to Friday?”', 'A message arrives and becomes one piece of work.'),
            step('intake', 'The intake agent finds the order', 'It keeps the order number and the new day. The rest of the conversation stays behind.', { screen: 'document' }),
            step('scheduling', 'The scheduling agent looks at Friday', 'Two in the afternoon is open. It holds the suggestion and books nothing.', { screen: 'week' }),
            step('together', 'Two agents work side by side', 'One checks the van’s route while another drafts the reply to the customer.', { via: 'research' }),
        ],
        trouble: step('scheduling', 'Friday is full', 'The agent doesn’t pick another day by itself. It marks two other openings and passes both on.', { board: true }),
        ask: ['Move the delivery to Friday, 2 pm?', { Order: 'One sofa, two boxes', Change: 'Thursday to Friday, 2 pm', Checked: 'Calendar and route', 'Waiting to go out': 'One reply to the customer' }],
        askTrouble: ['Friday is full. Offer these two times?', { Order: 'One sofa, two boxes', Options: 'Thursday 10 am or Monday 9 am', Checked: 'Calendar and route', 'Waiting to go out': 'One reply with both options' }],
        done: 'The delivery is moved and the customer has a reply. A person made one decision; the agents did the looking-up and the writing.',
    },
    inquiry: {
        name: 'Handle a customer inquiry',
        steps: [
            step('reception', '“Does this come in a larger size?”', 'The question arrives with a photo and three other topics mixed in.'),
            step('intake', 'The intake agent sorts it out', 'One question about a product, one about an old order. It splits them into two jobs.', { screen: 'document' }),
            step('servers', 'An agent looks up the product', 'It may read the catalogue. It has no access to prices or payments.', {}),
            step('research', 'The reply is drafted', 'Short, with the size chart attached, in the tone your team uses.', { screen: 'document' }),
        ],
        trouble: step('servers', 'The catalogue doesn’t answer', 'The size isn’t listed. The agent says so instead of guessing, and suggests who might know.'),
        ask: ['Send this reply?', { Question: 'Larger size of one product', Answer: 'Yes, in two colours', Attached: 'Size chart' }],
        askTrouble: ['Ask the supplier first?', { Question: 'Larger size of one product', Found: 'Nothing certain', Suggested: 'A note to the supplier, and an honest reply to the customer' }],
        done: 'The customer has an answer. The second question went to the orders desk as its own task.',
    },
    document: {
        name: 'Process a document',
        steps: [
            step('reception', 'An invoice and a delivery note arrive', 'Two files that should say the same thing.'),
            step('intake', 'The intake agent reads both', 'It lists supplier, items and totals, and marks anything it couldn’t read clearly.', { screen: 'document' }),
            step('servers', 'The two records are compared', 'Eleven lines match. One quantity differs.', {}),
            step('research', 'A short list is prepared', 'Only the difference, with both pages side by side.', { screen: 'document' }),
        ],
        trouble: step('intake', 'A page can’t be read', 'The scan is too dark. The agent stops there and asks for a new one, and doesn’t fill in the gap.', { screen: 'document' }),
        ask: ['One line doesn’t match. What now?', { Supplier: 'Sample supplier', Difference: '12 ordered, 10 delivered', 'Not done': 'No payment is approved automatically' }],
        askTrouble: ['Ask the supplier for a new scan?', { Problem: 'Page two is unreadable', 'Already checked': 'Page one matches', 'Not done': 'No values were guessed' }],
        done: 'The difference is noted and the supplier has been asked. Nothing was paid without a person.',
    },
    appointment: {
        name: 'Schedule an appointment',
        steps: [
            step('reception', '“Any time next week works for me.”', 'Friendly, and not very precise.'),
            step('intake', 'The intake agent asks one thing back', 'It needs to know what the visit is about, so the right person is booked.', { screen: 'document' }),
            step('scheduling', 'The scheduling agent finds a time', 'It matches the visitor, the colleague and a free room.', { screen: 'week' }),
            step('research', 'An invitation is written', 'Date, address and what to bring.', { screen: 'document' }),
        ],
        trouble: step('scheduling', 'The colleague is away', 'Next week isn’t possible with this person. The agent brings a stand-in and a later date to choose from.', { board: true }),
        ask: ['Send the invitation?', { Visitor: 'One guest', Time: 'Friday, 2 pm', Room: 'Meeting room' }],
        askTrouble: ['Offer a stand-in or a later date?', { Problem: 'Colleague is away next week', Options: 'A stand-in on Tuesday, or the same person a week later' }],
        done: 'The invitation is out and the room is held.',
    },
    report: {
        name: 'Prepare a business report',
        steps: [
            step('reception', '“How did last month go?”', 'A simple question with numbers in three places.'),
            step('servers', 'Figures are collected', 'Read-only access to sales, support and delivery times.', {}),
            step('together', 'Two agents check each other', 'One works out the totals. The other adds them up again another way.', { via: 'research' }),
            step('research', 'The report is written', 'One page, with each figure linked to where it came from.', { screen: 'chart' }),
        ],
        trouble: step('servers', 'Two systems disagree', 'Sales and accounting show different totals. The agent reports both and doesn’t choose.'),
        ask: ['Share the report with the team?', { Length: 'One page', Sources: 'Three, all linked', Checked: 'Totals worked out twice' }],
        askTrouble: ['The totals differ. Which one counts?', { Sales: 'Includes open orders', Accounting: 'Only paid orders', Suggested: 'Use paid orders and say so in the report' }],
        done: 'The report is shared, and every figure can be traced back.',
    },
    support: {
        name: 'Manage a support request',
        steps: [
            step('reception', '“I can’t sign in since this morning.”', 'The third message like it within the hour.'),
            step('intake', 'The intake agent sees the pattern', 'It groups the three messages, so one cause gets one answer.', { screen: 'board' }),
            step('servers', 'An agent checks the system status', 'It may look, but it can’t restart anything.', {}),
            step('together', 'A fix and a reply, together', 'One agent describes the problem for an engineer while the other writes to the customers.', { via: 'research' }),
        ],
        trouble: step('servers', 'The cause isn’t clear', 'Nothing looks wrong from here. The agent writes down what it ruled out and passes it to an engineer.'),
        ask: ['Tell three customers and call an engineer?', { Affected: 'Three people', 'Likely cause': 'An expired certificate', 'Needs a person': 'Restarting the service' }],
        askTrouble: ['Hand this to an engineer?', { Affected: 'Three people', 'Ruled out': 'Outage, password reset, account locks', 'Next step': 'An engineer takes over with these notes' }],
        done: 'Customers know what’s happening and an engineer has everything in one place.',
    },
};

const TURNS = { intake: 0.12, scheduling: 0.1, review: 0.05 };

export function simulator(root, { calm = false } = {}) {
    const $ = (name) => root.querySelector(`[data-${name}]`);
    const tasks = $('tasks');
    const panel = $('panel');
    const track = $('track');
    const choice = $('choice');
    const details = $('details');
    const trouble = $('trouble');
    const spots = $('spots');
    const words = root.querySelector('.sim-words');
    const act = (name) => root.querySelector(`[data-act=${name}]`);

    let hq = null;
    let stage = null;
    let task = 'delivery';
    let at = 0;
    let list = [];
    let timer = 0;
    let due = 0;
    let left = 0;
    let paused = calm;
    let near = false;
    let started = false;
    let changed = false;
    let mine = false; // a visitor has taken over; it goes on by itself once they stop

    Object.entries(TASKS).forEach(([key, { name }]) => {
        const label = document.createElement('label');
        label.innerHTML = `<input type="radio" name="sim-task" value="${key}"><span>${name}</span>`;
        label.firstChild.checked = key === task;
        tasks.append(label);
    });
    tasks.hidden = panel.hidden = false;
    $('plain').hidden = true;
    root.classList.add('ready');

    const marks = Object.entries(PLACES).map(([key, [name, text]]) => {
        const spot = document.createElement('button');
        spot.type = 'button';
        spot.className = 'spot';
        spot.dataset.place = key;
        spot.innerHTML = `<i></i><span><strong>${name}</strong><em>${text}</em></span>`;
        spot.addEventListener('click', () => visit(key));
        spots.append(spot);
        return [key, spot];
    });

    function plan() {
        const t = TASKS[task];
        const wrong = trouble.checked;
        const steps = [...t.steps];
        if (wrong) {
            const i = steps.findIndex((s) => s.place === t.trouble.place);
            steps.splice(i + 1, 0, { ...t.trouble, wrong: true });
        }
        const [title, facts] = wrong ? t.askTrouble : t.ask;
        steps.push(step('review', title, changed ? 'The agents changed the draft as you asked. Have another look.' : 'Everything is ready, and on hold. In real work it stays here until someone decides. This demonstration says yes after a moment.', { ask: facts }));
        steps.push(step('review', 'Done', t.done, { end: true }));
        list = steps;
        track.replaceChildren(...steps.map((s, i) => {
            const li = document.createElement('li');
            const b = document.createElement('button');
            b.type = 'button';
            b.innerHTML = `<span class="sr">Step ${i + 1}: ${s.end ? 'Result' : PLACES[s.place]?.[0] ?? 'Working together'}</span>`;
            b.addEventListener('click', () => { if (!s.end) show(i); });
            b.disabled = Boolean(s.end);
            li.append(b);
            return li;
        }));
    }

    function wait(ms) {
        clearTimeout(timer);
        left = ms;
        due = performance.now() + ms;
        track.style.setProperty('--wait', `${ms}ms`);
        if (!paused) timer = setTimeout(go, ms);
    }

    // What happens when nobody presses anything: the story goes on, and then the next job begins.
    function go() {
        const s = list[at];
        mine = false;
        if (s.ask) { show(list.length - 1); return; }
        if (!s.end) { show(at + 1); return; }
        const names = Object.keys(TASKS);
        task = names[(names.indexOf(task) + 1) % names.length];
        changed = false;
        trouble.checked = false;
        const input = tasks.querySelector(`[value=${task}]`);
        input.checked = true;
        const label = input.parentElement;
        tasks.scrollTo({ left: label.offsetLeft - tasks.offsetLeft - 16, behavior: 'smooth' });
        plan();
        show(0);
    }

    function show(i) {
        at = Math.min(i, list.length - 1);
        const s = list[at];
        started = true;
        // Read aloud only what a visitor asked for, not what plays by itself.
        words.setAttribute('aria-live', mine ? 'polite' : 'off');
        clearTimeout(timer);
        $('title').textContent = s.title;
        $('text').textContent = s.text;
        root.dataset.place = s.place;
        root.classList.toggle('wrong', Boolean(s.wrong));
        [...track.children].forEach((li, n) => { li.className = n < at ? 'past' : n === at ? 'here' : ''; });
        choice.hidden = !s.ask;
        details.hidden = true;
        act('details').setAttribute('aria-expanded', 'false');
        act('next').hidden = Boolean(s.ask || s.end);
        if (s.ask) {
            details.replaceChildren(...Object.entries(s.ask).map(([term, value]) => {
                const div = document.createElement('div');
                div.append(Object.assign(document.createElement('dt'), { textContent: term }), Object.assign(document.createElement('dd'), { textContent: value }));
                return div;
            }));
        }
        marks.forEach(([key, spot]) => spot.classList.toggle('here', key === s.place));
        move(s);
        // Someone who is deciding gets time to do it.
        wait(s.ask ? (mine ? 30000 : 9000) : s.end ? (mine ? 14000 : 6500) : 6800);
    }

    // The building acts out the step.
    function move(s) {
        if (!hq) { root.dispatchEvent(new CustomEvent('scene', { detail: s.place })); return; }
        const c = hq.courier;
        const place = s.via ?? s.place;
        const mine = ++move.n;
        hq.patrol = false;
        hq.board.full(Boolean(s.board));
        hq.look(stage(`at-${s.place}`), { ease: 1.9 });
        if (s.end) { c.approve(true); hq.light(null); return; }
        if (!s.ask) c.approve(false);
        const spotFor = { intake: 'intake', scheduling: 'schedule', review: 'review' }[place];
        if (c.at !== place) c.take();
        c.go(place, { instant: calm }).then((arrived) => {
            if (!arrived || mine !== move.n) return;
            if (spotFor) {
                const v = hq.camera.position.clone().setFromMatrixPosition(hq.spots[spotFor]);
                c.put(v, TURNS[place]);
            }
            if (place === 'review') c.open(true);
            const where = c.position(hq.camera.position.clone());
            where.y = 1.5;
            hq.light(where, s.wrong ? 2.6 : 1.8, s.wrong ? 0xffa24d : 0x6ea8ff);
            const screen = { intake: '6a', scheduling: '10a', research: '14a' }[place];
            if (screen && s.screen) hq.screens.set(screen, s.screen, 1.25);
        });
    }
    move.n = 0;

    function visit(key) {
        const i = list.findIndex((s) => s.place === key || s.via === key);
        if (i >= 0) { show(i); return; }
        clearTimeout(timer);
        $('title').textContent = PLACES[key][0];
        $('text').textContent = `${PLACES[key][1]} This task doesn’t need it.`;
        if (hq) hq.look(stage(`at-${key}`), { ease: 1.9 });
    }

    function pause(on) {
        paused = on;
        act('pause').textContent = on ? 'Play' : 'Pause';
        root.classList.toggle('paused', on);
        if (on) {
            clearTimeout(timer);
            left = Math.max(600, due - performance.now());
        } else if (started) {
            wait(left);
        }
    }

    for (const type of ['pointerdown', 'keydown']) root.addEventListener(type, () => { mine = true; }, true);
    tasks.addEventListener('change', (event) => { task = event.target.value; changed = false; plan(); show(0); });
    trouble.addEventListener('change', () => { changed = false; plan(); show(trouble.checked ? list.findIndex((s) => s.wrong) : 0); });
    root.addEventListener('click', (event) => {
        const name = event.target.closest('[data-act]')?.dataset.act;
        if (name === 'pause') pause(!paused);
        if (name === 'next') show(at + 1);
        if (name === 'again') { changed = false; plan(); show(0); }
        if (name === 'approve') show(list.length - 1);
        if (name === 'details') {
            details.hidden = !details.hidden;
            act('details').setAttribute('aria-expanded', String(!details.hidden));
        }
        if (name === 'change') {
            // Back to the drafting desk, then to the table again.
            changed = true;
            plan();
            const ask = list.findIndex((s) => s.ask);
            const redo = step('research', 'Back to the drafting desk', 'Your note goes to the agent that wrote it, and only to that one.', { screen: 'document' });
            list.splice(ask, 0, redo);
            const li = track.children[ask].cloneNode(true);
            li.firstChild.addEventListener('click', () => show(ask));
            track.insertBefore(li, track.children[ask]);
            [...track.children].forEach((item, n) => { item.firstChild.querySelector('.sr').textContent = `Step ${n + 1}`; });
            [...track.children].slice(ask + 1).forEach((item, n) => {
                const fresh = item.cloneNode(true);
                if (!list[ask + 1 + n].end) fresh.firstChild.addEventListener('click', () => show(ask + 1 + n));
                item.replaceWith(fresh);
            });
            show(ask);
        }
    });
    if (calm) pause(true);
    plan();

    const flat = { x: 0, y: 0 };
    return {
        /** Hand over the live scene. `view` turns a view's name into a camera. */
        enter(scene, view) {
            hq = scene;
            stage = view;
            if (near) move(list[at]);
        },
        leave() { hq = null; },
        near(on) {
            if (near === on) return;
            near = on;
            if (on) show(started ? at : 0);
            else {
                clearTimeout(timer);
                move.n += 1;
                if (hq) { hq.light(null); hq.courier.take(); hq.patrol = true; hq.board.full(false); }
                root.dispatchEvent(new CustomEvent('left'));
            }
        },
        get playing() { return near; },
        /** Keep the place names over their places. */
        pin(width, height) {
            if (!hq || !near) return;
            const v = hq.camera.position.clone();
            const box = root.getBoundingClientRect();
            for (const [key, spot] of marks) {
                const p = { reception: [9.2, 1.3, -0.5], intake: [-3.0, 1.35, 2.0], scheduling: [0.4, 1.35, 2.0], research: [3.9, 1.35, 2.2], servers: [4.6, 1.9, -4.8], review: [-0.9, 1.25, -4.1] }[key];
                v.set(...p).project(hq.camera);
                flat.x = (v.x * 0.5 + 0.5) * width - box.left;
                flat.y = (-v.y * 0.5 + 0.5) * height - box.top;
                const on = v.z < 1 && Math.abs(v.x) < 0.94 && v.y < 0.86 && v.y > -0.3;
                spot.classList.toggle('off', !on);
                spot.classList.toggle('left', v.x > 0.35);
                if (on) spot.style.transform = `translate(${flat.x.toFixed(1)}px, ${flat.y.toFixed(1)}px)`;
            }
        },
    };
}
