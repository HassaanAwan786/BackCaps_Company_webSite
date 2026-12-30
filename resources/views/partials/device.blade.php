{{-- A phone standing in space. $screens: [file, height, alt]; the first is shown, the rest fade in. --}}
<div class="device {{ $class ?? '' }}" data-device>
    <div class="device-body">
        @foreach ($screens as $i => [$file, $h, $alt])
            <img src="{{ asset("assets/site/work/{$file}.webp") }}" srcset="{{ asset("assets/site/work/{$file}-360.webp") }} 360w, {{ asset("assets/site/work/{$file}.webp") }} 720w" sizes="(min-width: 1000px) 21rem, 56vw" width="720" height="{{ $h }}" alt="{{ $alt }}" loading="lazy" decoding="async" data-screen>
        @endforeach
        <i class="device-shine"></i>
    </div>
</div>
