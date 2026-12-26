import { Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatusBadge from '@/Components/Admin/StatusBadge';
import { card, formatDate } from '@/Components/Admin/ui';

export default function Dashboard({ auth, leads = [] }) {
    const count = (status) => leads.filter((lead) => lead.status === status).length;
    const stats = [
        ['All inquiries', leads.length],
        ['Waiting for a reply', count('pending')],
        ['Contacted', count('contacted')],
        ['Closed', count('closed')],
    ];

    return (
        <AdminLayout auth={auth} title="Overview">
            <dl className={`${card} grid grid-cols-2 gap-6 p-5 sm:p-6 lg:grid-cols-4`}>
                {stats.map(([label, value]) => (
                    <div key={label} className="flex flex-col-reverse">
                        <dt className="text-[#51607c]">{label}</dt>
                        <dd className="text-3xl font-bold tabular-nums">{value}</dd>
                    </div>
                ))}
            </dl>

            <div className="mb-3 mt-10 flex items-baseline justify-between">
                <h2 className="text-xl font-semibold">Latest inquiries</h2>
                <Link href="/admin/inquiries" className="font-semibold text-[#0047ba] underline-offset-4 hover:underline">See all</Link>
            </div>

            {leads.length > 0 ? (
                <ul className={`${card} divide-y divide-[#d5dfee]`}>
                    {leads.slice(0, 5).map((lead) => (
                        <li key={lead.id} className="grid gap-x-6 gap-y-1 p-4 sm:grid-cols-[2fr_2fr_1fr_auto] sm:items-center sm:px-6">
                            <div className="min-w-0">
                                <p className="truncate font-semibold">{lead.name}</p>
                                <p className="truncate text-[#51607c]">{lead.email}</p>
                            </div>
                            <p>{lead.service ?? 'No service chosen'}</p>
                            <p className="text-[#51607c]">{formatDate(lead.created_at)}</p>
                            <div><StatusBadge status={lead.status} /></div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={`${card} p-6 text-[#51607c]`}>No inquiries yet. They'll appear here when someone sends the contact form.</p>
            )}
        </AdminLayout>
    );
}
