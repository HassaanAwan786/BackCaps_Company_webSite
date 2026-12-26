import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmationModal from '@/Components/Admin/ConfirmationModal';
import { card, input, primary, secondary } from '@/Components/Admin/ui';

export default function TimeSlots({ auth, timeSlots }) {
    const [slotToDelete, setSlotToDelete] = useState(null);
    const { data, setData, post, processing, reset, errors } = useForm({ time: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.time-slots.store'), { onSuccess: () => reset() });
    };

    return (
        <AdminLayout auth={auth} title="Time slots">
            <p className="-mt-3 mb-6 text-[#51607c]">Visitors can pick any open slot when they book a call. Times are in Pakistan time.</p>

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
                <button type="submit" disabled={processing} className={primary}>{processing ? 'Adding…' : 'Add slot'}</button>
                {errors.time && <p role="alert" className="w-full text-[#b3261e]">{errors.time}</p>}
            </form>

            {timeSlots.length > 0 ? (
                <ul className={`${card} mt-8 divide-y divide-[#d5dfee]`}>
                    {timeSlots.map((slot) => (
                        <li key={slot.id} className="flex flex-wrap items-center gap-3 p-4 sm:px-6">
                            <div className="flex-1">
                                <p className="text-lg font-semibold tabular-nums">{slot.time}</p>
                                <p className="text-[#51607c]">{slot.is_available ? 'Open for booking' : 'Hidden from visitors'}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => router.patch(route('admin.time-slots.toggle', slot.id), {}, { preserveScroll: true })}
                                className={secondary}
                            >
                                {slot.is_available ? 'Hide' : 'Open'}
                            </button>
                            <button type="button" onClick={() => setSlotToDelete(slot)} className={`${secondary} text-[#b3261e]`}>Delete</button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={`${card} mt-8 p-6 text-[#51607c]`}>No slots yet. Until you add one, the contact form won't offer a call.</p>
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
