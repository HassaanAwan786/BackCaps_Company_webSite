{{-- The inquiry form. Pass $service to start on one of the options. --}}
@php
    $wanted = old('service', request('service') === 'ai' ? 'AI & Machine Learning' : ($service ?? ''));
    $bad = fn (string $field) => $errors->has($field) ? 'aria-invalid=true' : '';
@endphp
<section class="contact" id="contact" aria-labelledby="contact-title">
    <div class="wrap grid">
        <div class="contact-text">
            <h2 id="contact-title">Tell us what you’d like to build.</h2>
            <p>A few sentences are enough. We read every message and answer by email.</p>
            <a class="contact-mail" href="mailto:{{ config('studio.email') }}">{{ config('studio.email') }}</a>
            <ol class="contact-next" aria-label="What happens next">
                <li>You send a short note.</li>
                <li>We reply by email, with questions if we have any.</li>
                <li>If a call helps, we agree on a time together.</li>
            </ol>
        </div>

        <div class="letter">
            <div class="sent" tabindex="-1" role="status" @if (! session('success')) hidden @endif>
                <h3>Thank you. Your message is with us.</h3>
                <p>We’ll read it and reply by email. If you asked for a call, treat the time as a request until we confirm it.</p>
            </div>

            @unless (session('success'))
                <form method="post" action="{{ route('inquiry.store') }}" data-inquiry>
                    @csrf
                    <div class="form-error" role="alert" tabindex="-1" @if (! $errors->any()) hidden @endif>{{ $errors->first() }}</div>

                    <fieldset class="topics">
                        <legend>What is it about?</legend>
                        <div>
                            @foreach (config('studio.service_options') as $option)
                                <label><input type="radio" name="service" value="{{ $option }}" @checked($wanted === $option)><span>{{ $option }}</span></label>
                            @endforeach
                        </div>
                    </fieldset>
                    <div class="line-field">
                        <label for="message">Your message</label>
                        <p class="hint" id="message-hint" data-ai-hint @if ($wanted !== 'AI & Machine Learning') hidden @endif>For an AI workflow, it helps to know what is done by hand today, which tools are involved and who approves the result. Please leave out confidential information.</p>
                        <textarea id="message" name="message" rows="3" maxlength="10000" aria-describedby="message-hint" {{ $bad('message') }}>{{ old('message') }}</textarea>
                    </div>
                    <div class="pair">
                        <label class="line-field">Your name
                            <input name="name" autocomplete="name" maxlength="255" value="{{ old('name') }}" required {{ $bad('name') }}>
                        </label>
                        <label class="line-field">Email
                            <input type="email" name="email" autocomplete="email" maxlength="255" value="{{ old('email') }}" required {{ $bad('email') }}>
                        </label>
                        <label class="line-field"><span>Company <small>(optional)</small></span>
                            <input name="company" autocomplete="organization" maxlength="255" value="{{ old('company') }}">
                        </label>
                        <label class="line-field">Budget
                            <select name="budget">
                                @foreach (config('studio.budget_options') as $option)
                                    <option @selected(old('budget') === $option)>{{ $option }}</option>
                                @endforeach
                            </select>
                        </label>
                    </div>

                    @if ($timeSlots->isNotEmpty())
                        <details class="call" @if (old('meeting_date') || old('meeting_time') || $errors->hasAny(['meeting_date', 'meeting_time'])) open @endif>
                            <summary>Request a call <small>(optional)</small></summary>
                            <fieldset>
                                <legend class="sr">Request a call</legend>
                                <label class="line-field">Date
                                    <input type="date" name="meeting_date" min="{{ now('Asia/Karachi')->toDateString() }}" value="{{ old('meeting_date') }}" {{ $bad('meeting_date') }}>
                                </label>
                                <p class="hint" id="slot-hint">Times are in Pakistan time (UTC+5).</p>
                                <div class="slots" role="radiogroup" aria-label="Time" aria-describedby="slot-hint">
                                    @foreach ($timeSlots as $slot)
                                        <label><input type="radio" name="meeting_time" value="{{ $slot }}" @checked(old('meeting_time') === $slot)><span>{{ $slot }}</span></label>
                                    @endforeach
                                    <label><input type="radio" name="meeting_time" value="" @checked(! old('meeting_time'))><span>No time</span></label>
                                </div>
                                <p class="local-time" aria-live="polite"></p>
                            </fieldset>
                        </details>
                    @endif
                    <button class="btn btn-main" type="submit">Send message</button>
                </form>
            @endunless
        </div>
    </div>
</section>
