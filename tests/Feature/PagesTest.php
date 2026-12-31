<?php

use App\Models\Lead;
use App\Models\TimeSlot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(fn () => $this->withoutVite());

$pages = ['/', '/services/agentic-ai', '/work/delicacia-sphere', '/team/waqar-ahmed'];

it('shows every public page with one heading, a canonical link and a description', function (string $page) {
    $html = $this->get($page)->assertOk()->getContent();

    expect(substr_count($html, '<h1'))->toBe(1)
        ->and($html)->toContain('<link rel="canonical"')->toContain('<meta name="description"');
})->with($pages);

it('keeps the section links that other sites already use', function () {
    $html = $this->get('/')->getContent();

    foreach (['work', 'projects', 'services', 'own', 'team', 'contact'] as $id) {
        expect($html)->toContain('id="'.$id.'"');
    }
});

it('sends the old profile address to the portfolio', function () {
    $this->get('/team/zohaib-ahmed')->assertStatus(301)->assertRedirect('/zohaib/');
});

it('sends moved projects to the portfolio they belong to', function (string $slug) {
    $this->get("/work/{$slug}")->assertStatus(301)->assertRedirect("/zohaib/work/{$slug}/");
    expect(public_path("zohaib/work/{$slug}/index.html"))->toBeFile();
})->with(['hezzni', 'backcaps-logistics']);

it('opens every project on the homepage at a place that exists', function () {
    foreach (config('studio.projects') as [$scene, $name, , $link, $about]) {
        expect(strlen($about))->toBeGreaterThan(80);
        [$path, $id] = array_pad(explode('#', $link), 2, null);
        $people = json_decode(file_get_contents(resource_path('data/showcase.json')), true);
        expect(public_path("assets/site/work/shelf-{$scene}.webp"))->toBeFile();
        if (str_starts_with($path, '/zohaib')) {
            expect(public_path(ltrim($path, '/').'index.html'))->toBeFile();
        } elseif ($path === '/team/muhammad-hassaan') {
            expect(array_column($people['hassaan'], 'id'))->toContain($id);
        } else {
            expect($this->get($path)->getContent())->toContain('id="'.$id.'"');
        }
    }
});

it('names nobody beside the projects on the homepage', function () {
    $html = $this->get('/')->getContent();
    $list = substr($html, strpos($html, 'id="projects"'), strpos($html, 'also-title') - strpos($html, 'id="projects"'));

    expect($list)->toContain('Emberlog')->not->toContain('Zohaib Ahmed')->not->toContain('Waqar Ahmed')->not->toContain('Hassaan</');
});

it('always writes the name with capital letters', function (string $page) {
    expect($this->get($page)->getContent())->not->toMatch('/Back[Cc]aps/');
})->with(['/', '/services/agentic-ai', '/team/waqar-ahmed', '/team/ibnay-hussain']);

it('lists only pages that exist in the sitemap', function () {
    $xml = simplexml_load_string($this->get('/sitemap.xml')->assertOk()->getContent());

    foreach ($xml->url as $url) {
        $path = parse_url((string) $url->loc, PHP_URL_PATH) ?: '/';
        if (str_starts_with($path, '/zohaib')) {
            expect(public_path(ltrim($path, '/').'index.html'))->toBeFile();
        } else {
            $this->get($path)->assertOk();
        }
    }
});

it('shows a useful page when nothing is found', function () {
    $this->get('/nothing-here')->assertNotFound()->assertSee('Go to the homepage');
});

it('starts AI inquiries on the right service', function () {
    $selected = 'value="AI &amp; Machine Learning" checked';

    expect($this->get('/services/agentic-ai')->getContent())->toContain($selected);
    expect($this->get('/?service=ai')->getContent())->toContain($selected);
    expect($this->get('/')->getContent())->not->toMatch('/name="service"[^>]*checked/');
});

describe('call requests', function () {
    beforeEach(function () {
        Mail::fake();
        TimeSlot::create(['time' => '09:00 AM', 'is_available' => true]);
        TimeSlot::create(['time' => '10:30 AM', 'is_available' => false]);
        // 20:30 in London is already the next day in Pakistan.
        $this->travelTo('2027-03-01 20:30:00');
    });

    $send = fn (array $call) => test()->postJson('/inquiry', ['name' => 'Ada', 'email' => 'ada@example.com', 'service' => 'AI & Machine Learning'] + $call);

    it('accepts an open slot and keeps the service', function () use ($send) {
        $send(['meeting_date' => '2027-03-02', 'meeting_time' => '09:00 AM'])->assertCreated();
        expect(Lead::sole()->service)->toBe('AI & Machine Learning');
    });

    it('accepts a date without a time', fn () => $send(['meeting_date' => '2027-03-05'])->assertCreated());

    it('accepts no call at all', fn () => $send(['meeting_date' => '', 'meeting_time' => ''])->assertCreated());

    it('refuses what cannot be booked', function (array $call, string $field) use ($send) {
        $send($call)->assertUnprocessable()->assertJsonValidationErrors($field);
        expect(Lead::count())->toBe(0);
    })->with([
        'time without a date' => [['meeting_time' => '09:00 AM'], 'meeting_date'],
        'yesterday in Pakistan' => [['meeting_date' => '2027-03-01', 'meeting_time' => '09:00 AM'], 'meeting_date'],
        'closed slot' => [['meeting_date' => '2027-03-05', 'meeting_time' => '10:30 AM'], 'meeting_time'],
        'not a date' => [['meeting_date' => 'soon'], 'meeting_date'],
    ]);
});

it('gives back what was typed when a plain form post fails', function () {
    $this->from('/')->followingRedirects()
        ->post('/inquiry', ['name' => 'Ada', 'email' => 'not-an-email', 'message' => 'Move my delivery', 'service' => 'Web Development'])
        ->assertSee('Move my delivery')->assertSee('value="Web Development" checked', false);
});
