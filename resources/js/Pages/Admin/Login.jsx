import { Head, useForm } from '@inertiajs/react';
import grain from '../../../images/grain.png';
import { input, primary } from '@/Components/Admin/ui';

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
        <div className="flex min-h-screen items-center justify-center bg-[#0047ba] p-4 text-[#0b1a38]" style={{ backgroundImage: `url(${grain})` }}>
            <Head title="Admin sign in" />

            <main className="w-full max-w-sm rounded-xl bg-white p-6 sm:p-8">
                <h1 className="text-2xl font-bold tracking-tight">BackCaps admin</h1>

                <form onSubmit={submit} className="mt-6 space-y-5">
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
                        {errors.email && <span role="alert" className="mt-1.5 block font-normal text-[#b3261e]">{errors.email}</span>}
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
                        {errors.password && <span role="alert" className="mt-1.5 block font-normal text-[#b3261e]">{errors.password}</span>}
                    </label>

                    <button type="submit" disabled={processing} className={`${primary} w-full`}>
                        {processing ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>
            </main>
        </div>
    );
}
