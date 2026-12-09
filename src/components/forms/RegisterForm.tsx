"use client";

import { useActionState } from "react";
import { registerFormAction } from "@/lib/actions/accounts-actions";
import { BuddyCornerDock } from "@/components/branding/CardChrome";

export default function RegisterForm() {
    const [errorMessage, formAction, isPending] = useActionState(
        registerFormAction,
        undefined,
    );

    return (
        <form action={formAction} className="mt-5 space-y-3.5 px-6 sm:px-8">
            <div>
                <label
                    htmlFor="register-name"
                    className="mb-1 block text-xs font-semibold tracking-wide text-muted"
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
                    required
                />
            </div>
            <div>
                <label
                    htmlFor="register-username"
                    className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                >
                    Username
                </label>
                <input
                    id="register-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    className="paw-field"
                    placeholder="Choose a username"
                    required
                />
            </div>
            <div>
                <label
                    htmlFor="register-email"
                    className="mb-1 block text-xs font-semibold tracking-wide text-muted"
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
                    required
                />
            </div>
            <div>
                <label
                    htmlFor="register-password"
                    className="mb-1 block text-xs font-semibold tracking-wide text-muted"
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
                    minLength={8}
                    maxLength={128}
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
                label={isPending ? "creating account" : "create account"}
                disabled={isPending}
                backHref="/login"
                backLabel="Back to sign in"
            />
        </form>
    );
}
