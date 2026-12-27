import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import ConfirmationModal from '@/Components/Admin/ConfirmationModal';
import { display } from '@/Components/Admin/ui';

const links = [
    { name: 'Overview', href: '/admin/dashboard', icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
    { name: 'Inquiries', href: '/admin/inquiries', icon: 'M4 5h16v14H4zM4.5 6l7.5 6.5L19.5 6' },
    { name: 'Time slots', href: '/admin/time-slots', icon: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17M12 7.5V12l3 2' },
];
const logoutIcon = 'M10 4H5v16h5M9.5 12H20M16 8l4 4-4 4';

function Icon({ path }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5.5 flex-none fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
            <path d={path} />
        </svg>
    );
}

function Brand() {
    return (
        <Link href="/admin/dashboard" className={`${display} inline-flex items-center gap-2.5 text-2xl font-bold leading-none`}>
            <img src="/assets/site/mark-dark.svg" alt="" width="40" height="35" className="w-10" />
            BackCaps
        </Link>
    );
}

function Options({ name, onLogout }) {
    const { url } = usePage();
    const row = `${display} flex min-h-13 w-full items-center gap-3 rounded-xl px-2 text-left text-lg font-medium transition-colors`;
    const tile = 'grid size-9 flex-none place-items-center rounded-lg';

    return (
        <>
            <nav aria-label="Admin" className="mt-9 grid gap-1.5">
                {links.map((link) => {
                    const active = url.startsWith(link.href);
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={active ? 'page' : undefined}
                            className={`${row} ${active ? 'bg-white font-semibold shadow-[0_.5rem_1.25rem_-.5rem_rgb(180_70_30/.35)]' : 'hover:bg-white/60'}`}
                        >
                            <span className={`${tile} ${active ? 'bg-[linear-gradient(25deg,#ff0a6c,#ff5438_50%,#ff9a14)] text-white' : ''}`}><Icon path={link.icon} /></span>
                            {link.name}
                        </Link>
                    );
                })}
            </nav>
            <div className="mt-auto pt-8">
                <p className="truncate px-3.5 pb-2 text-[#5b4a4a]">{name}</p>
                <button type="button" onClick={onLogout} className={`${row} hover:bg-white/60`}>
                    <span className={tile}><Icon path={logoutIcon} /></span>
                    Log out
                </button>
            </div>
        </>
    );
}

export default function AdminLayout({ auth, children, title }) {
    const { url } = usePage();
    const drawer = useRef(null);
    const [isLogoutOpen, setIsLogoutOpen] = useState(false);

    // Close the small-screen sidebar once a page has been chosen.
    useEffect(() => drawer.current?.close(), [url]);

    const askLogout = () => {
        drawer.current?.close();
        setIsLogoutOpen(true);
    };

    return (
        <div className="min-h-svh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
            <Head title={title} />

            <aside className="sticky top-0 hidden h-svh flex-col overflow-y-auto bg-[#ffe9df] px-4 py-6 lg:flex">
                <div className="px-2"><Brand /></div>
                <Options name={auth.user.name} onLogout={askLogout} />
            </aside>

            <header className="sticky top-0 z-10 flex h-18 items-center justify-between bg-[#ffe9df] px-5 lg:hidden">
                <Brand />
                <button type="button" onClick={() => drawer.current?.showModal()} className={`${display} min-h-11 pl-4 text-lg font-semibold`}>Menu</button>
            </header>

            <dialog
                ref={drawer}
                aria-label="Menu"
                onClick={(e) => e.target === drawer.current && drawer.current.close()}
                className="drawer fixed inset-y-0 left-0 m-0 h-svh w-72 bg-[#ffe9df] text-[#0b1a38] backdrop:bg-[#0b1a38]/40"
            >
                <div className="flex min-h-full flex-col px-4 py-5">
                    <div className="flex items-center justify-between px-2">
                        <Brand />
                        <button type="button" onClick={() => drawer.current?.close()} aria-label="Close menu" className="-mr-2 grid size-11 place-items-center">
                            <Icon path="M6 6l12 12M18 6 6 18" />
                        </button>
                    </div>
                    <Options name={auth.user.name} onLogout={askLogout} />
                </div>
            </dialog>

            <main className="mx-auto w-full max-w-[90rem] px-5 pb-16 pt-8 sm:px-8 lg:px-12 lg:pt-10">
                <h1 className={`${display} mb-7 text-[clamp(2.25rem,3.6vw,3.25rem)] font-bold leading-none tracking-[-.02em]`}>{title}</h1>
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
