import Link from "next/link";

export default function LoginPage() {
    return (
        <section
            aria-labelledby="login-title"
            className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
            <p className="text-sm font-semibold text-brand">Welcome back</p>
            <h1
                id="login-title"
                className="mt-2 text-3xl font-bold tracking-tight"
            >
                Sign in to PawFinder
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
                Sign in to manage your reports and messages.
            </p>

            <div
                aria-describedby="auth-preview-note"
                className="mt-6 space-y-5"
            >
                <div>
                    <label
                        htmlFor="login-email"
                        className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                        Email address
                    </label>
                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="you@example.com"
                    />
                </div>
                <div>
                    <label
                        htmlFor="login-password"
                        className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                        Password
                    </label>
                    <input
                        id="login-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="Enter your password"
                    />
                </div>
                <button
                    type="button"
                    disabled
                    className="min-h-11 w-full cursor-not-allowed rounded-lg bg-brand px-4 py-2.5 font-semibold text-white opacity-60"
                >
                    Sign in
                </button>
            </div>

            <p className="mt-6 text-center text-sm text-muted">
                New to PawFinder?{" "}
                <Link
                    href="/register"
                    className="font-semibold text-brand underline-offset-4 hover:underline"
                >
                    Create an account
                </Link>
            </p>
        </section>
    );
}
