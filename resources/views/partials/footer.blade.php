@php($home = route('home'))
<footer class="site-footer">
    <div class="wrap">
        <div class="footer-lead">
            <a class="brand" href="{{ $home }}">
                <img src="{{ asset('assets/site/mark.svg') }}" alt="" width="34" height="30" loading="lazy">
                BackCaps
            </a>
            <a class="mail" href="mailto:{{ config('studio.email') }}">{{ config('studio.email') }}</a>
        </div>
        <nav aria-label="Footer">
            <ul>
                <li><a href="{{ $home }}#work">Work</a></li>
                <li><a href="{{ $home }}#services">Services</a></li>
                <li><a href="{{ route('services.agentic-ai') }}">Agentic AI</a></li>
            </ul>
            <ul>
                <li><a href="{{ $home }}#studio">Studio</a></li>
                <li><a href="{{ $home }}#own">Products</a></li>
                <li><a href="{{ $home }}#contact">Contact</a></li>
            </ul>
            <ul>
                <li><a href="/zohaib/">Zohaib’s portfolio</a></li>
                <li><a href="{{ $home }}#team">The team</a></li>
            </ul>
        </nav>
        <p>© {{ date('Y') }} {{ config('studio.legal_name') }}</p>
    </div>
</footer>
