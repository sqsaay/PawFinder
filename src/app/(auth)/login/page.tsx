import Link from "next/link";
import { YarnCatIllustration } from "@/components/branding/BuddyMascots";
import {
    BuddyBrandMark,
    BuddyCornerDock,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export default function LoginPage() {
    return (
        <section
            aria-labelledby="login-title"
            className="buddy-card w-full pt-7"
        >
            <div className="flex justify-center px-6">
                <BuddyBrandMark />
            </div>

            {/* Signature opposite edge-docked pills */}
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

            <div
                aria-describedby="auth-preview-note"
                className="mt-5 space-y-3.5 px-6 sm:px-8"
            >
                <div>
                    <label
                        htmlFor="login-email"
                        className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                    >
                        email address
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
                        className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                    >
                        password
                    </label>
                    <input
                        id="login-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        className="paw-field"
                        placeholder="enter your password"
                    />
                </div>
                <p
                    id="auth-preview-note"
                    className="text-center text-xs text-muted"
                >
                    Sign-in is currently a preview while account access is
                    connected.{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-brand underline-offset-4 hover:underline"
                    >
                        create an account
                    </Link>
                </p>
            </div>

            <BuddyCornerDock
                label="continue"
                disabled
                backHref="/"
                backLabel="Back to home"
                leftSlot={
                    <span className="text-xs font-medium text-muted">
                        preview mode
                    </span>
                }
            />
        </section>
    );
}
