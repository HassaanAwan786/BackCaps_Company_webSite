import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmationModal from '@/Components/Admin/ConfirmationModal';

const links = [
    { name: 'Overview', href: '/admin/dashboard' },
    { name: 'Inquiries', href: '/admin/inquiries' },
    { name: 'Time slots', href: '/admin/time-slots' },
];

export default function AdminLayout({ auth, children, title }) {
    const { url } = usePage();
    const [isLogoutOpen, setIsLogoutOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#f3f7fd] text-[#0b1a38]">
            <Head title={title} />

            <header className="bg-[#0047ba] text-[#fffdee]">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 px-4 sm:px-6">
                    <Link href="/admin/dashboard" className="flex items-center gap-2.5 py-4 text-xl font-bold">
                        <img src="/assets/site/mark.svg" alt="" width="34" height="30" />
                        BackCaps
                    </Link>
                    <nav aria-label="Admin" className="order-last flex w-full gap-6 sm:order-none sm:w-auto sm:flex-1">
                        {links.map((link) => {
                            const active = url.startsWith(link.href);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`border-b-[3px] py-4 font-medium ${active ? 'border-[#ff7a1f]' : 'border-transparent hover:border-[#fffdee]/50'}`}
                                >
                                    {link.name}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="ml-auto flex items-center gap-4">
                        <span className="hidden max-w-40 truncate md:block">{auth.user.name}</span>
                        <button type="button" onClick={() => setIsLogoutOpen(true)} className="min-h-11 font-semibold underline-offset-4 hover:underline">
                            Log out
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
                <h1 className="mb-6 text-3xl font-bold tracking-tight">{title}</h1>
                {children}
            </main>

            <ConfirmationModal
                isOpen={isLogoutOpen}
                onClose={() => setIsLogoutOpen(false)}
                onConfirm={() => router.post('/admin/logout')}
                title="Log out?"
                message="You'll need to sign in again to manage inquiries."
                confirmText="Log out"
                type="primary"
            />
        </div>
    );
}
