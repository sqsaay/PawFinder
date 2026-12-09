import type { Metadata } from "next";
import Link from "next/link";
import RegisterForm from "@/components/forms/RegisterForm";

export const metadata: Metadata = {
    title: "Create an account | PawFinder",
    description:
        "Join PawFinder to share pet reports and connect with your community.",
};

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
            <RegisterForm />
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
