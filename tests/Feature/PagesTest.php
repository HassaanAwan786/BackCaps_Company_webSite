<?php

use App\Models\Lead;
use App\Models\TimeSlot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(fn () => $this->withoutVite());

$pages = ['/', '/services/agentic-ai', '/work/hezzni', '/work/backcaps-logistics', '/work/delicacia-sphere'];

it('shows every public page with one heading, a canonical link and a description', function (string $page) {
    $html = $this->get($page)->assertOk()->getContent();

    expect(substr_count($html, '<h1'))->toBe(1)
        ->and($html)->toContain('<link rel="canonical"')->toContain('<meta name="description"');
})->with($pages);

it('keeps the section links that other sites already use', function () {
    $html = $this->get('/')->getContent();

    foreach (['work', 'services', 'own', 'team', 'contact'] as $id) {
        expect($html)->toContain('id="'.$id.'"');
    }
});

it('shows Hassaan\'s portfolio with every picture it names', function () {
    $this->get('/team/muhammad-hassaan')->assertOk()->assertSee('Team\/MuhammadHassaan', false);

    $source = file_get_contents(resource_path('js/Pages/Team/hassaan/content.ts'));
    preg_match_all('/\$\{ROUTE\}([\w-]+\.webp)/', $source, $pictures);
    expect($pictures[1])->not->toBeEmpty();

    foreach ([...$pictures[1], 'still-night.webp', 'still-road.webp', 'still-dawn.webp', 'still-map.webp', 'still-night-tall.webp', 'still-road-tall.webp', 'still-dawn-tall.webp', 'still-map-tall.webp'] as $file) {
        expect(public_path('assets/images/team/portfolio/hassaan/route/'.$file))->toBeFile();
    }
});

it('sends the old profile address to the portfolio', function () {
    $this->get('/team/zohaib-ahmed')->assertStatus(301)->assertRedirect('/zohaib/');
});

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
    $selected = '<option selected>AI &amp; Machine Learning</option>';

    expect($this->get('/services/agentic-ai')->getContent())->toContain($selected);
    expect($this->get('/?service=ai')->getContent())->toContain($selected);
    expect($this->get('/')->getContent())->not->toContain('<option selected>');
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
        ->assertSee('Move my delivery')->assertSee('<option selected>Web Development</option>', false);
});
