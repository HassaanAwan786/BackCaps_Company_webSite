<?php

use App\Mail\LeadInquiryMail;
use App\Models\Lead;
use App\Models\TimeSlot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(fn () => $this->withoutVite());

it('shows only the open time slots', function () {
    TimeSlot::create(['time' => '09:00 AM', 'is_available' => true]);
    TimeSlot::create(['time' => '10:30 AM', 'is_available' => false]);

    $this->get('/')->assertOk()->assertSee('09:00 AM')->assertDontSee('10:30 AM');
});

it('asks Inertia for a full page load when coming from a portfolio page', function () {
    $this->get('/', ['X-Inertia' => 'true'])
        ->assertStatus(409)
        ->assertHeader('X-Inertia-Location', route('home'));
});

it('shows the portfolio of Ibnay Hussain', function () {
    $this->get('/team/ibnay-hussain')->assertOk()->assertSee('Syed Ibnay Hussain')->assertSee(route('home'));
});

it('saves an inquiry sent with JavaScript', function () {
    Mail::fake();

    $this->postJson('/inquiry', ['name' => 'Ada', 'email' => 'ada@example.com', 'meeting_date' => null])
        ->assertCreated();

    expect(Lead::sole()->name)->toBe('Ada');
    Mail::assertSent(LeadInquiryMail::class);
});

it('saves an inquiry sent without JavaScript', function () {
    Mail::fake();

    $this->from('/')->post('/inquiry', ['name' => 'Ada', 'email' => 'ada@example.com'])
        ->assertRedirect(route('home').'#contact')
        ->assertSessionHas('success');
});
