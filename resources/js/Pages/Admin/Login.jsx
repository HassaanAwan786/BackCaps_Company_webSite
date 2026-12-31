import { Head, useForm } from '@inertiajs/react';
import { display, input, primary } from '@/Components/Admin/ui';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/admin/login', { onFinish: () => reset('password') });
    };

    return (
        <div className="grid min-h-svh grid-rows-[auto_1fr] overflow-hidden bg-[radial-gradient(58rem_46rem_at_78%_58%,#ffc9ad,#ffdfe0_42%,rgb(255_255_255/0)_72%)] px-5 sm:px-[4vw]">
            <Head title="Admin sign in" />

            <header className="py-5">
                <a href="/" className={`${display} inline-flex items-center gap-2.5 text-2xl font-bold leading-none`}>
                    <img src="/assets/site/mark-dark.svg" alt="" width="40" height="35" className="w-10" />
                    BackCAPS
                </a>
            </header>

            <main className="grid items-center gap-x-[5vw] pb-12 lg:grid-cols-[5fr_7fr] lg:pb-16">
                <div className="mx-auto w-full max-w-md lg:mx-0">
                    <h1 className={`${display} text-[clamp(2.9rem,5vw,4.75rem)] font-bold leading-[.97] tracking-[-.028em]`}>Welcome back</h1>
                    <p className="mt-4 text-[1.1875rem]">Sign in to see your inquiries and time slots.</p>

                    <form onSubmit={submit} className="mt-8 space-y-5">
                        <label className="block font-semibold">
                            Email
                            <input
                                type="email"
                                autoComplete="username"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className={input}
                                required
                            />
                            {errors.email && <span role="alert" className="mt-1.5 block font-medium text-[#a11d16]">{errors.email}</span>}
                        </label>

                        <label className="block font-semibold">
                            Password
                            <input
                                type="password"
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className={input}
                                required
                            />
                            {errors.password && <span role="alert" className="mt-1.5 block font-medium text-[#a11d16]">{errors.password}</span>}
                        </label>

                        <button type="submit" disabled={processing} className={`${primary} min-h-13 w-full text-lg`}>
                            {processing ? 'Signing in…' : 'Sign in'}
                        </button>
                    </form>
                </div>

                <img
                    src="/assets/site/hero.webp"
                    alt=""
                    width="1320"
                    height="1200"
                    className="hidden max-h-[82svh] w-full object-contain lg:block"
                />
            </main>
        </div>
    );
}
