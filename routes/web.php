<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\TimeSlotManagementController;
use App\Http\Controllers\InquiryManagementController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Artisan;
use Inertia\Inertia;

Route::get('/', HomeController::class)->name('home');

Route::view('/team/ibnay-hussain', 'team.ibnay-hussain')->name('team.ibnay-hussain');
Route::view('/team/waqar-ahmed', 'team.waqar-ahmed')->name('team.waqar-ahmed');

Route::get('/team/muhammad-hassaan', function () {
    return Inertia::render('Team/MuhammadHassaan');
})->name('team.muhammad-hassaan');

// Zohaib's portfolio is a static site in public/zohaib. This was its earlier address.
// Written by hand because Laravel's redirect helper drops the final slash.
Route::get('/team/zohaib-ahmed', fn () => response('', 301)->header('Location', '/zohaib/'))->name('team.zohaib-ahmed');

Route::view('/services/agentic-ai', 'services.agentic-ai')->name('services.agentic-ai');

// These two moved to the portfolio of the person who made them.
foreach (['hezzni', 'backcaps-logistics'] as $slug) {
    Route::get("/work/{$slug}", fn () => response('', 301)->header('Location', "/zohaib/work/{$slug}/"))->name("work.{$slug}");
}
Route::view('/work/delicacia-sphere', 'work.delicacia-sphere')->name('work.delicacia-sphere');

Route::get('/sitemap.xml', fn () => response()->view('sitemap')->header('Content-Type', 'application/xml'))->name('sitemap');

/*
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');
 
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});
 
require __DIR__.'/auth.php';
*/

Route::get('admin/login', [AdminController::class, 'login'])->name('login');
Route::post('admin/login', [AdminController::class, 'authenticate']);
Route::post('admin/logout', [AdminController::class, 'logout'])->name('admin.logout');

Route::post('/inquiry', [LeadController::class, 'store'])->name('inquiry.store');


Route::middleware('auth')->group(function () {
    Route::get('admin/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    
    // Inquiries Management
    Route::get('admin/inquiries', [InquiryManagementController::class, 'index'])->name('admin.inquiries.index');
    Route::patch('admin/inquiries/{id}/status', [InquiryManagementController::class, 'updateStatus'])->name('admin.inquiries.update-status');
    Route::delete('admin/inquiries/{id}', [InquiryManagementController::class, 'destroy'])->name('admin.inquiries.destroy');

    // Time Slots Management

    Route::get('admin/time-slots', [TimeSlotManagementController::class, 'index'])->name('admin.time-slots.index');
    Route::post('admin/time-slots', [TimeSlotManagementController::class, 'store'])->name('admin.time-slots.store');
    Route::patch('admin/time-slots/{id}/toggle', [TimeSlotManagementController::class, 'toggleAvailability'])->name('admin.time-slots.toggle');
    Route::delete('admin/time-slots/{id}', [TimeSlotManagementController::class, 'destroy'])->name('admin.time-slots.destroy');
});
