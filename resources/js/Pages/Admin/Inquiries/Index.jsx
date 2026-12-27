import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmationModal from '@/Components/Admin/ConfirmationModal';
import StatusBadge from '@/Components/Admin/StatusBadge';
import { dangerLine, display, formatDate, statuses } from '@/Components/Admin/ui';

function meeting({ meeting_date: date, meeting_time: time }) {
    if (!date && !time) return 'No call requested';
    return [date && formatDate(`${date}T00:00:00`), time && `${time} Pakistan time`].filter(Boolean).join(', ');
}

export default function Inquiries({ auth, inquiries }) {
    // The overview links here with ?status=… or ?open=….
    const params = new URLSearchParams(usePage().url.split('?')[1]);
    const [filter, setFilter] = useState(params.get('status') in statuses ? params.get('status') : 'all');
    const [selectedId, setSelectedId] = useState(Number(params.get('open')) || null);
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
            <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                {['all', ...Object.keys(statuses)].map((status) => (
                    <button
                        key={status}
                        type="button"
                        aria-pressed={filter === status}
                        onClick={() => {
                            setFilter(status);
                            setSelectedId(null);
                        }}
                        className={`${display} min-h-11 rounded-full px-5 font-semibold transition-colors ${filter === status ? 'bg-[#0b1a38] text-white' : 'bg-[#ffe9df] hover:bg-[#ffd9c8]'}`}
                    >
                        {statuses[status]?.label ?? 'All'}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                {visible.length > 0 ? (
                    <ul className={`divide-y divide-[#f3d8cb] border-y border-[#f3d8cb] ${selected ? 'hidden xl:block' : ''}`}>
                        {visible.map((inquiry) => (
                            <li key={inquiry.id}>
                                <button
                                    type="button"
                                    aria-pressed={selectedId === inquiry.id}
                                    onClick={() => setSelectedId(inquiry.id)}
                                    className={`flex w-full items-center gap-4 px-3 py-4 text-left -outline-offset-2 transition-colors ${selectedId === inquiry.id ? 'bg-[#ffe9df]' : 'hover:bg-[#fff4ef]'}`}
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className={`${display} block truncate text-xl font-semibold`}>{inquiry.name}</span>
                                        <span className="block text-[#51607c]">
                                            {[inquiry.service, formatDate(inquiry.created_at)].filter(Boolean).join(', ')}
                                        </span>
                                    </span>
                                    <StatusBadge status={inquiry.status} />
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-lg text-[#51607c]">
                        {filter === 'all' ? 'No inquiries yet.' : `No ${statuses[filter].label.toLowerCase()} inquiries.`}
                    </p>
                )}

                {selected ? (
                    <article className={'rounded-3xl bg-[#fff1ea] p-5 sm:p-8 xl:sticky xl:top-8'}>
                        <button type="button" onClick={() => setSelectedId(null)} className="mb-3 min-h-11 font-semibold underline underline-offset-4 xl:hidden">
                            Back to list
                        </button>
                        <h2 className={`${display} break-words text-4xl font-bold tracking-[-.02em]`}>{selected.name}</h2>
                        <a href={`mailto:${selected.email}`} className="mt-1 inline-block break-all text-lg font-medium underline underline-offset-4">{selected.email}</a>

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

                        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#f0cdbd] pt-6">
                            <label className="font-semibold">
                                Status
                                <select
                                    value={selected.status}
                                    onChange={(e) => updateStatus(e.target.value)}
                                    className="mt-1.5 block min-h-11 rounded-lg border border-[#8d8791] bg-white pl-3 pr-10"
                                >
                                    {Object.entries(statuses).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
                                </select>
                            </label>
                            <button type="button" onClick={() => setIsDeleteOpen(true)} className={dangerLine}>Delete</button>
                        </div>
                    </article>
                ) : visible.length > 0 && (
                    <p className="hidden py-4 text-lg text-[#51607c] xl:block">Select an inquiry to read it.</p>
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
