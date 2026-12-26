import { router } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmationModal from '@/Components/Admin/ConfirmationModal';
import StatusBadge from '@/Components/Admin/StatusBadge';
import { card, formatDate, secondary } from '@/Components/Admin/ui';

const statuses = ['pending', 'contacted', 'closed'];

function meeting({ meeting_date: date, meeting_time: time }) {
    if (!date && !time) return 'No call requested';
    return [date && formatDate(`${date}T00:00:00`), time && `${time} Pakistan time`].filter(Boolean).join(', ');
}

export default function Inquiries({ auth, inquiries }) {
    const [filter, setFilter] = useState('all');
    const [selectedId, setSelectedId] = useState(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const visible = filter === 'all' ? inquiries : inquiries.filter((inquiry) => inquiry.status === filter);
    const selected = inquiries.find((inquiry) => inquiry.id === selectedId);

    const updateStatus = (status) => router.patch(`/admin/inquiries/${selected.id}/status`, { status }, { preserveState: true, preserveScroll: true });

    const remove = () => router.delete(`/admin/inquiries/${selected.id}`, {
        preserveState: true,
        onSuccess: () => setSelectedId(null),
    });

    return (
        <AdminLayout auth={auth} title="Inquiries">
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                {['all', ...statuses].map((status) => (
                    <button
                        key={status}
                        type="button"
                        aria-pressed={filter === status}
                        onClick={() => {
                            setFilter(status);
                            setSelectedId(null);
                        }}
                        className={`min-h-11 rounded-lg border px-4 font-semibold capitalize ${filter === status ? 'border-[#0047ba] bg-[#0047ba] text-white' : 'border-[#b9c6dc] bg-white hover:bg-[#e9f0fb]'}`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[5fr_6fr]">
                {visible.length > 0 ? (
                    <ul className={`${card} divide-y divide-[#d5dfee] overflow-hidden ${selected ? 'hidden lg:block' : ''}`}>
                        {visible.map((inquiry) => (
                            <li key={inquiry.id}>
                                <button
                                    type="button"
                                    aria-pressed={selectedId === inquiry.id}
                                    onClick={() => setSelectedId(inquiry.id)}
                                    className={`flex w-full items-center gap-4 p-4 text-left sm:px-5 ${selectedId === inquiry.id ? 'bg-[#dde9ff]' : 'hover:bg-[#f3f7fd]'}`}
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">{inquiry.name}</span>
                                        <span className="block truncate text-[#51607c]">
                                            {[inquiry.service, formatDate(inquiry.created_at)].filter(Boolean).join(', ')}
                                        </span>
                                    </span>
                                    <StatusBadge status={inquiry.status} />
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={`${card} p-6 text-[#51607c]`}>
                        {filter === 'all' ? 'No inquiries yet.' : `No ${filter} inquiries.`}
                    </p>
                )}

                {selected ? (
                    <article className={`${card} p-5 sm:p-7`}>
                        <button type="button" onClick={() => setSelectedId(null)} className="mb-4 min-h-11 font-semibold text-[#0047ba] lg:hidden">
                            Back to list
                        </button>
                        <h2 className="text-2xl font-bold tracking-tight">{selected.name}</h2>
                        <a href={`mailto:${selected.email}`} className="break-all font-medium text-[#0047ba] underline underline-offset-4">{selected.email}</a>

                        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                            {[
                                ['Company', selected.company ?? 'Not given'],
                                ['Phone', selected.phone ?? 'Not given'],
                                ['Service', selected.service ?? 'Not given'],
                                ['Budget', selected.budget ?? 'Not given'],
                                ['Call', meeting(selected)],
                                ['Received', formatDate(selected.created_at)],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-[#51607c]">{label}</dt>
                                    <dd className="font-semibold">{value}</dd>
                                </div>
                            ))}
                        </dl>

                        <h3 className="mt-6 text-[#51607c]">Message</h3>
                        <p className="whitespace-pre-line break-words">{selected.message || 'No message.'}</p>

                        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#d5dfee] pt-6">
                            <label className="font-semibold">
                                Status
                                <select
                                    value={selected.status}
                                    onChange={(e) => updateStatus(e.target.value)}
                                    className="mt-1.5 block min-h-11 rounded-lg border border-[#7d8cab] bg-white pl-3 pr-10 capitalize"
                                >
                                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                                </select>
                            </label>
                            <button type="button" onClick={() => setIsDeleteOpen(true)} className={`${secondary} text-[#b3261e]`}>Delete</button>
                        </div>
                    </article>
                ) : visible.length > 0 && (
                    <p className="hidden p-6 text-[#51607c] lg:block">Select an inquiry to read it.</p>
                )}
            </div>

            <ConfirmationModal
                isOpen={isDeleteOpen}
                onClose={() => setIsDeleteOpen(false)}
                onConfirm={remove}
                title="Delete this inquiry?"
                message={`The inquiry from ${selected?.name ?? 'this person'} will be deleted for good.`}
                confirmText="Delete inquiry"
            />
        </AdminLayout>
    );
}
