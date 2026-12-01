"use client";

import Link from "next/link";
import { useActionState } from "react";
import { authenticate } from "@/lib/actions/accounts-actions";

export default function LoginPage() {
    const [errorMessage, formAction, isPending] = useActionState(
        authenticate,
        undefined,
    );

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

            <form
                action={formAction}
                aria-describedby="auth-preview-note"
                className="mt-6 space-y-5"
            >
                <div>
                    <label
                        htmlFor="login-identifier"
                        className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                        Email or username
                    </label>
                    <input
                        id="login-identifier"
                        name="identifier"
                        type="text"
                        autoComplete="username"
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="you@example.com or username"
                        required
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
                        required
                    />
                </div>
                {errorMessage && (
                    <p
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                    >
                        {errorMessage}
                    </p>
                )}
                <button
                    type="submit"
                    aria-disabled={isPending}
                    className="min-h-11 w-full rounded-lg bg-brand px-4 py-2.5 font-semibold text-white transition-colors hover:bg-brand/90 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Sign in
                </button>
            </form>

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
