import Link from "next/link";

export default function LoginPage() {
    return (
        <section
            aria-labelledby="login-title"
            className="paw-panel w-full p-6 sm:p-9"
        >
            <p className="paw-eyebrow">Welcome back</p>
            <h1
                id="login-title"
                className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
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
                        className="paw-field"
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
                        className="paw-field"
                        placeholder="Enter your password"
                    />
                </div>
                <button
                    type="button"
                    disabled
                    className="paw-button-primary w-full"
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
