import type { Metadata } from "next";
import Link from "next/link";
import RegisterForm from "@/components/forms/RegisterForm";
import { PeekingCatSide } from "@/components/branding/BuddyMascots";
import {
    BuddyBrandMark,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export const metadata: Metadata = {
    title: "Create an account | PawFinder",
    description:
        "Join PawFinder to share pet reports and connect with your community.",
};

export default function RegisterPage() {
    return (
        <section
            aria-labelledby="register-title"
            className="buddy-card w-full pt-7"
        >
            <div className="flex justify-center px-6">
                <BuddyBrandMark />
            </div>
            <div className="mt-6 flex flex-col gap-3">
                <div className="flex justify-start">
                    <Link href="/login" className="buddy-edge-pill-left">
                        sign in
                    </Link>
                </div>
                <div className="flex justify-end">
                    <span className="buddy-edge-pill-right" aria-current="page">
                        sign up
                    </span>
                </div>
            </div>
            <div className="mt-5 px-6 text-center sm:px-8">
                <h1
                    id="register-title"
                    className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                >
                    human, almost there.
                </h1>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                    keep your pet reports and conversations together.
                </p>
                <BuddyStepDots total={3} active={2} className="mt-4" />
            </div>
            <div className="relative mt-5">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 top-8 z-10 hidden sm:block"
                >
                    <PeekingCatSide className="h-24 w-20" />
                </div>
            </div>
            <RegisterForm />
            <p className="px-6 pt-4 text-center text-sm text-muted sm:px-8">
                already have an account?{" "}
                <Link
                    href="/login"
                    className="font-semibold text-brand underline-offset-4 hover:underline"
                >
                    sign in
                </Link>
            </p>
        </section>
    );
}
