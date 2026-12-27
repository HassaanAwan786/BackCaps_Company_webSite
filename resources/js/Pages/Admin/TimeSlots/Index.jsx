import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmationModal from '@/Components/Admin/ConfirmationModal';
import { dangerLine, display, input, primary, secondary } from '@/Components/Admin/ui';

// Slots are saved as text such as "02:30 PM"; this puts them in the order of the day.
const minutes = ({ time }) => {
    const [, hour, minute = 0, half] = time.match(/(\d+)(?::(\d+))?\s*([ap]m)?/i) ?? [null, 0];
    if (!half) return hour * 60 + Number(minute);
    return ((hour % 12) + (/p/i.test(half) ? 12 : 0)) * 60 + Number(minute);
};

export default function TimeSlots({ auth, timeSlots }) {
    const [slotToDelete, setSlotToDelete] = useState(null);
    const { data, setData, post, processing, reset, errors } = useForm({ time: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.time-slots.store'), { onSuccess: () => reset() });
    };

    return (
        <AdminLayout auth={auth} title="Time slots">
            <p className="-mt-3 mb-7 text-lg">Visitors can pick any open slot when they book a call. Times are in Pakistan time.</p>

            <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
                <label className="block w-full font-semibold sm:w-64">
                    New slot
                    <input
                        value={data.time}
                        onChange={(e) => setData('time', e.target.value)}
                        placeholder="11:00 AM"
                        className={input}
                        required
                    />
                </label>
                <button type="submit" disabled={processing} className={`${primary} min-h-13`}>{processing ? 'Adding…' : 'Add slot'}</button>
                {errors.time && <p role="alert" className="w-full text-[#b3261e]">{errors.time}</p>}
            </form>

            {timeSlots.length > 0 ? (
                <ul className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {[...timeSlots].sort((a, b) => minutes(a) - minutes(b)).map((slot) => (
                        <li key={slot.id} className={`rounded-3xl p-5 ${slot.is_available ? 'bg-[#ffe9df]' : 'border-2 border-dashed border-[#e5c3b4]'}`}>
                            <p className={`${display} text-4xl font-bold tracking-[-.02em] tabular-nums ${slot.is_available ? '' : 'text-[#51607c]'}`}>{slot.time}</p>
                            <p className="mt-1">{slot.is_available ? 'Open for booking' : 'Hidden from visitors'}</p>
                            <div className="mt-5 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => router.patch(route('admin.time-slots.toggle', slot.id), {}, { preserveScroll: true })}
                                    className={`${secondary} flex-1`}
                                >
                                    {slot.is_available ? 'Hide' : 'Open'}
                                </button>
                                <button type="button" onClick={() => setSlotToDelete(slot)} className={`${dangerLine} flex-1`}>Delete</button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-8 text-lg text-[#51607c]">No slots yet. Until you add one, the contact form won't offer a call.</p>
            )}

            <ConfirmationModal
                isOpen={slotToDelete !== null}
                onClose={() => setSlotToDelete(null)}
                onConfirm={() => router.delete(route('admin.time-slots.destroy', slotToDelete.id), { preserveScroll: true })}
                title="Delete this slot?"
                message={`${slotToDelete?.time ?? 'This slot'} will be removed for good. To stop bookings for a while, hide it instead.`}
                confirmText="Delete slot"
            />
        </AdminLayout>
    );
}
