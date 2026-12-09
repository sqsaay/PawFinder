"use client";

import { useActionState } from "react";
import { authenticate } from "@/lib/actions/accounts-actions";
import { BuddyCornerDock } from "@/components/branding/CardChrome";

export default function LoginForm() {
    const [errorMessage, formAction, isPending] = useActionState(
        authenticate,
        undefined,
    );

    return (
        <form action={formAction} className="mt-5 space-y-3.5 px-6 sm:px-8">
            <div>
                <label
                    htmlFor="login-identifier"
                    className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                >
                    Email or username
                </label>
                <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    className="paw-field"
                    placeholder="you@example.com or username"
                    required
                />
            </div>
            <div>
                <label
                    htmlFor="login-password"
                    className="mb-1 block text-xs font-semibold tracking-wide text-muted"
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
                    required
                />
            </div>
            {errorMessage && (
                <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {errorMessage}
                </p>
            )}
            <BuddyCornerDock
                type="submit"
                label={isPending ? "signing in" : "sign in"}
                disabled={isPending}
                backHref="/"
                backLabel="Back to home"
            />
        </form>
    );
}
