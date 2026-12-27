<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(fn () => $this->withoutVite());

it('sends visitors to the login page', function (string $page) {
    $this->get("/admin/{$page}")->assertRedirect('/admin/login');
})->with(['dashboard', 'inquiries', 'time-slots']);

it('keeps the login page out of search engines', function () {
    $this->get('/admin/login')->assertOk()->assertSee('noindex');
});

it('lets an admin sign in and open every page', function () {
    $user = User::factory()->create();

    $this->post('/admin/login', ['email' => $user->email, 'password' => 'password'])->assertRedirect('/admin/dashboard');

    foreach (['dashboard', 'inquiries', 'time-slots'] as $page) {
        $this->get("/admin/{$page}")->assertOk();
    }
});
