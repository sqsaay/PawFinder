import Link from "next/link";

export default function RegisterPage() {
    return (
        <section
            aria-labelledby="register-title"
            className="paw-panel w-full p-6 sm:p-9"
        >
            <p className="paw-eyebrow">Join your community</p>
            <h1
                id="register-title"
                className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
            >
                Create an account
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
                Keep your pet reports and conversations together.
            </p>

            <div
                aria-describedby="auth-preview-note"
                className="mt-6 space-y-5"
            >
                <div>
                    <label
                        htmlFor="register-name"
                        className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                        Name
                    </label>
                    <input
                        id="register-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        className="paw-field"
                        placeholder="Your name"
                    />
                </div>
                <div>
                    <label
                        htmlFor="register-email"
                        className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                        Email address
                    </label>
                    <input
                        id="register-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className="paw-field"
                        placeholder="you@example.com"
                    />
                </div>
                <div>
                    <label
                        htmlFor="register-password"
                        className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                        Password
                    </label>
                    <input
                        id="register-password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        className="paw-field"
                        placeholder="Create a password"
                    />
                </div>
                <button
                    type="button"
                    disabled
                    className="paw-button-primary w-full"
                >
                    Create account
                </button>
            </div>

            <p className="mt-6 text-center text-sm text-muted">
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="font-semibold text-brand underline-offset-4 hover:underline"
                >
                    Sign in
                </Link>
            </p>
        </section>
    );
}
