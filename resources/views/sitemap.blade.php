{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
@foreach (['home', 'services.agentic-ai', 'work.delicacia-sphere', 'team.muhammad-hassaan', 'team.ibnay-hussain', 'team.waqar-ahmed'] as $name)
    <url><loc>{{ route($name) }}</loc></url>
@endforeach
@foreach (['', 'work/agentcaps/', 'work/hezzni/', 'work/backcaps-logistics/', 'work/delicacia-sphere/', 'work/spoken-buddy/', 'work/lifekarts/', 'work/loaders/', 'work/sellnest/', 'work/material-scanner/', 'work/karighar/', 'work/web/'] as $path)
    <url><loc>{{ url('/zohaib') }}/{{ $path }}</loc></url>
@endforeach
</urlset>
