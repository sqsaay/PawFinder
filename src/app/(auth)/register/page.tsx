"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/lib/actions/accounts-actions";
import { redirect } from "next/navigation";

async function register(previousState: string | undefined, formData: FormData) {
    const account = {
        email: String(formData.get("email") || "").trim(),
        username: String(formData.get("username") || "").trim(),
        displayName: String(formData.get("name") || "").trim(),
        preferredCity: null,
        role: "USER" as const,
        password: String(formData.get("password") || ""),
    };
    try {
        await registerAction(account);
    } catch (error) {
        return "Registration failed. Check your details and try again.";
    }
    redirect("/login");
}

export default function RegisterPage() {
    const [errorMessage, formAction, isPending] = useActionState(
        register,
        undefined,
    );

    return (
        <section
            aria-labelledby="register-title"
            className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
            <p className="text-sm font-semibold text-brand">
                Join your community
            </p>
            <h1
                id="register-title"
                className="mt-2 text-3xl font-bold tracking-tight"
            >
                Create an account
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
                Keep your pet reports and conversations together.
            </p>

            <form
                action={formAction}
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
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="Your name"
                        required
                    />
                </div>
                <div>
                    <label
                        htmlFor="register-username"
                        className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                        Username
                    </label>
                    <input
                        id="register-username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="Choose a username"
                        required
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
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="you@example.com"
                        required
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
                        className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        placeholder="Create a password"
                        minLength={8}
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
                    Create account
                </button>
            </form>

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
