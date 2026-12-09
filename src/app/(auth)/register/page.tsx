import Link from "next/link";
import { PeekingCatSide } from "@/components/branding/BuddyMascots";
import {
    BuddyBrandMark,
    BuddyCornerDock,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export default function RegisterPage() {
    return (
        <section
            aria-labelledby="register-title"
            className="buddy-card w-full pt-7"
        >
            <div className="flex justify-center px-6">
                <BuddyBrandMark />
            </div>

            {/* Signature opposite edge-docked pills */}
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

            <div className="relative mt-5">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 top-8 z-10 hidden sm:block"
                >
                    <PeekingCatSide className="h-24 w-20" />
                </div>

                <div
                    aria-describedby="auth-preview-note"
                    className="space-y-3.5 px-6 sm:px-8 sm:pr-20"
                >
                    <div>
                        <label
                            htmlFor="register-name"
                            className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                        >
                            full name
                        </label>
                        <input
                            id="register-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            className="paw-field"
                            placeholder="your name"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="register-email"
                            className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                        >
                            email address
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
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[0.42fr_0.58fr]">
                        <div>
                            <label
                                htmlFor="register-city"
                                className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                            >
                                city
                            </label>
                            <input
                                id="register-city"
                                name="city"
                                type="text"
                                className="paw-field"
                                placeholder="your city"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="register-password"
                                className="mb-1 block text-xs font-semibold tracking-wide text-muted"
                            >
                                password
                            </label>
                            <input
                                id="register-password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                className="paw-field"
                                placeholder="create a password"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-6 px-6 text-center sm:px-8">
                <h1
                    id="register-title"
                    className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                >
                    human, almost there.
                </h1>
                <p
                    id="auth-preview-note"
                    className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted"
                >
                    keep your pet reports and conversations together.{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-brand underline-offset-4 hover:underline"
                    >
                        already have an account?
                    </Link>
                </p>
                <BuddyStepDots total={3} active={2} className="mt-4" />
            </div>

            <BuddyCornerDock
                label="complete"
                disabled
                backHref="/login"
                backLabel="Back to sign in"
                leftSlot={
                    <span className="text-xs font-medium text-muted">
                        preview mode
                    </span>
                }
            />
        </section>
    );
}
