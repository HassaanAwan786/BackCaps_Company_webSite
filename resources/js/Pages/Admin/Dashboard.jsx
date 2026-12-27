import { Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatusBadge from '@/Components/Admin/StatusBadge';
import { display, formatDate, statuses } from '@/Components/Admin/ui';

const notes = { pending: 'waiting for a reply', contacted: 'contacted', closed: 'closed' };

export default function Dashboard({ auth, leads = [] }) {
    const count = (status) => leads.filter((lead) => lead.status === status).length;

    return (
        <AdminLayout auth={auth} title="Overview">
            <p className="text-xl">
                {leads.length === 1 ? '1 inquiry so far' : `${leads.length} inquiries so far`}
            </p>

            {/* One bar holding every inquiry; each stage takes its share of the width. */}
            <ul className="mt-4 flex flex-col overflow-hidden rounded-3xl sm:flex-row">
                {Object.entries(statuses).map(([status, { solid }]) => (
                    <li key={status} style={{ '--share': count(status) || (leads.length ? 0 : 1) }} className="sm:min-w-44 sm:[flex:var(--share)_1_0%]">
                        <Link
                            href={`/admin/inquiries?status=${status}`}
                            className={`${solid} flex h-full items-baseline gap-x-3 px-6 py-4 underline-offset-4 -outline-offset-4 hover:underline sm:flex-col sm:py-6`}
                        >
                            <span className={`${display} min-w-10 text-4xl font-bold leading-none tabular-nums sm:text-6xl`}>{count(status)}</span>
                            <span className="text-lg font-medium sm:mt-2">{notes[status]}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="mt-12 flex items-baseline justify-between gap-4">
                <h2 className={`${display} text-3xl font-semibold tracking-[-.015em]`}>Latest inquiries</h2>
                {leads.length > 0 && <Link href="/admin/inquiries" className="font-semibold underline underline-offset-4">See all</Link>}
            </div>

            {leads.length > 0 ? (
                <ul className="mt-4 divide-y divide-[#f3d8cb] border-y border-[#f3d8cb]">
                    {leads.slice(0, 6).map((lead) => (
                        <li key={lead.id}>
                            <Link
                                href={`/admin/inquiries?open=${lead.id}`}
                                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-4 transition-colors hover:bg-[#fff4ef] md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_7rem_7rem] md:px-3"
                            >
                                <span className="min-w-0">
                                    <span className={`${display} block truncate text-xl font-semibold`}>{lead.name}</span>
                                    <span className="block truncate text-[#51607c]">{lead.email}</span>
                                </span>
                                <span className="order-last truncate md:order-none">{lead.service ?? 'No service chosen'}</span>
                                <span className="order-last text-right text-[#51607c] md:order-none md:text-left">{formatDate(lead.created_at)}</span>
                                <span className="justify-self-end"><StatusBadge status={lead.status} /></span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-3 text-[#51607c]">Nothing yet. They'll appear here when someone sends the contact form.</p>
            )}
        </AdminLayout>
    );
}
