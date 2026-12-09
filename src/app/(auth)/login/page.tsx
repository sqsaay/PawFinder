import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/forms/LoginForm";
import { YarnCatIllustration } from "@/components/branding/BuddyMascots";
import {
    BuddyBrandMark,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export const metadata: Metadata = {
    title: "Sign in | PawFinder",
    description: "Sign in to manage your pet reports and conversations.",
};

export default function LoginPage() {
    return (
        <section
            aria-labelledby="login-title"
            className="buddy-card w-full pt-7"
        >
            <div className="flex justify-center px-6">
                <BuddyBrandMark />
            </div>
            <div className="mt-6 flex flex-col gap-3">
                <div className="flex justify-start">
                    <span className="buddy-edge-pill-left" aria-current="page">
                        sign in
                    </span>
                </div>
                <div className="flex justify-end">
                    <Link href="/register" className="buddy-edge-pill-right">
                        sign up
                    </Link>
                </div>
            </div>
            <div className="mt-3 flex justify-center px-6">
                <YarnCatIllustration className="h-32 w-48 sm:h-36 sm:w-52" />
            </div>
            <div className="px-6 text-center sm:px-8">
                <h1
                    id="login-title"
                    className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                >
                    hi human.
                </h1>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted">
                    sign in to manage your reports and neighborhood messages.
                </p>
                <BuddyStepDots total={3} active={1} className="mt-4" />
            </div>
            <LoginForm />
            <p className="px-6 pt-4 text-center text-sm text-muted sm:px-8">
                new to PawFinder?{" "}
                <Link
                    href="/register"
                    className="font-semibold text-brand underline-offset-4 hover:underline"
                >
                    create an account
                </Link>
            </p>
        </section>
    );
}
