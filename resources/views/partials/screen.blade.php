{{-- A product screen in a plain drawn frame. $file, $alt, $w, $h; $kind phone|tablet; $sizes --}}
@php($kind ??= 'phone')
<div class="{{ $kind }}">
    <img src="{{ asset("assets/site/work/{$file}.webp") }}"
         @if ($kind === 'phone') srcset="{{ asset("assets/site/work/{$file}-360.webp") }} 360w, {{ asset("assets/site/work/{$file}.webp") }} {{ $w }}w" sizes="{{ $sizes ?? '(min-width: 1000px) 20rem, 60vw' }}" @endif
         alt="{{ $alt }}" width="{{ $w }}" height="{{ $h }}" loading="{{ $loading ?? 'lazy' }}" decoding="async">
</div>
