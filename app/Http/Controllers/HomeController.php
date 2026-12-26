<?php

namespace App\Http\Controllers;

use App\Models\TimeSlot;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HomeController extends Controller
{
    /**
     * The homepage is plain server-rendered Blade so it paints without waiting for React.
     */
    public function __invoke(Request $request)
    {
        // The React portfolio pages link here through Inertia, which can't render
        // a Blade response, so ask it to do a normal page load instead.
        if ($request->header('X-Inertia')) {
            return Inertia::location(route('home'));
        }

        return view('home', [
            'timeSlots' => TimeSlot::where('is_available', true)->pluck('time'),
        ]);
    }
}
