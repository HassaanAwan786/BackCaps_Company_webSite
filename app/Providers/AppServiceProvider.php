<?php

namespace App\Providers;

use App\Models\TimeSlot;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        // The inquiry form appears on more than one page and always offers the open slots.
        View::composer('partials.inquiry', fn ($view) => $view->with(
            'timeSlots', TimeSlot::where('is_available', true)->pluck('time'),
        ));
    }
}
