import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/forms/LoginForm";

export const metadata: Metadata = {
    title: "Sign in | PawFinder",
    description: "Sign in to manage your pet reports and conversations.",
};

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
            <LoginForm />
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
