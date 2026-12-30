<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use App\Mail\LeadInquiryMail;

class LeadController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'company' => 'nullable|string|max:255',
            'budget' => 'nullable|string|max:255',
            'service' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            // A call is optional, but a time needs a day, and both have to still be open in Pakistan.
            'meeting_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:'.now('Asia/Karachi')->toDateString(), 'required_with:meeting_time'],
            'meeting_time' => ['nullable', 'string', Rule::exists('time_slots', 'time')->where('is_available', true)],
            'message' => 'nullable|string|max:10000',
        ], [
            'meeting_date.required_with' => 'Choose a date for that call time, or clear the time.',
            'meeting_date.after_or_equal' => 'That date has already passed in Pakistan. Choose a later one.',
            'meeting_time.exists' => 'That call time is no longer open. Choose another one.',
        ]);

        $lead = Lead::create($validated);

        // Email the admin once the response is out, so the visitor isn't kept waiting on the mail server.
        dispatch(function () use ($lead) {
            try {
                Mail::to(config('mail.admin_address'))->send(new LeadInquiryMail($lead));
            } catch (\Exception $e) {
                \Log::error("Mail failed: " . $e->getMessage());
            }
        })->afterResponse();

        if ($request->expectsJson()) {
            return response()->json(['ok' => true], 201);
        }

        return back()->withFragment('contact')->with('success', 'Your inquiry has been sent.');
    }
}
