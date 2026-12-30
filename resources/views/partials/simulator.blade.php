{{--
    The working demonstration: pick a task, watch it move through the headquarters, decide at the end.
    The steps live in resources/js/simulator.js. This list is what remains without JavaScript.
--}}
<div class="sim" data-sim>
    <div class="sim-head">
        <p class="tag">Simulation. No real customers, data or bookings.</p>
        <fieldset class="sim-tasks" data-tasks hidden>
            <legend class="sr">Choose a task</legend>
        </fieldset>
    </div>
    <div class="sim-spots" data-spots></div>
    <div class="sim-panel" data-panel hidden>
        <ol class="sim-track" data-track aria-label="Progress"></ol>
        <div class="sim-words" aria-live="polite">
            <h3 data-title>Choose a task</h3>
            <p data-text></p>
        </div>
        <div class="sim-choice" data-choice hidden>
            <button type="button" class="btn btn-main btn-small" data-act="approve">Approve</button>
            <button type="button" class="btn btn-line btn-small" data-act="change">Request changes</button>
            <button type="button" class="btn btn-line btn-small" data-act="details" aria-expanded="false">Review details</button>
        </div>
        <dl class="sim-details" data-details hidden></dl>
        <div class="sim-controls">
            <button type="button" class="btn btn-line btn-small" data-act="pause">Pause</button>
            <button type="button" class="btn btn-line btn-small" data-act="next">Next step</button>
            <button type="button" class="btn btn-line btn-small" data-act="again">Replay</button>
            <label class="switch"><input type="checkbox" data-trouble><span></span>Something goes wrong</label>
        </div>
    </div>
    <ol class="sim-plain" data-plain>
        <li><strong>A request arrives.</strong> A customer asks to move a delivery to Friday.</li>
        <li><strong>One agent reads it.</strong> It finds the order and passes on only what the next one needs.</li>
        <li><strong>Specialists work side by side.</strong> One checks the schedule, another drafts the reply.</li>
        <li><strong>A person decides.</strong> Nothing is booked or sent until someone on your team approves it.</li>
        <li><strong>If something is missing,</strong> the agents stop, say why and bring two alternatives to the same table.</li>
    </ol>
</div>
