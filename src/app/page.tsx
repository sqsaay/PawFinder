import type { Metadata } from "next";
import Link from "next/link";
import {
    FriendlyDogBurrow,
    GrumpyCatPeeking,
    ScarfDogPrompt,
    YarnCatIllustration,
} from "@/components/branding/BuddyMascots";
import {
    BuddyBrandMark,
    BuddyCornerDock,
    BuddyPillHeading,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export const metadata: Metadata = {
    title: "PawFinder | Find missing pets",
    description:
        "Browse missing, spotted, and temporarily cared-for pet reports in your community.",
};

export default function Home() {
    return (
        <section className="space-y-12">
            {/* Showcase header with pill highlight */}
            <header className="space-y-4 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">pawfinder.</BuddyPillHeading>
                <p className="max-w-xl text-base leading-7 text-muted sm:text-lg">
                    lost, found, or{" "}
                    <span className="font-semibold text-brand">
                        looking for home.
                    </span>{" "}
                    every little clue helps a neighbor&apos;s buddy get back
                    safely.
                </p>
            </header>

            {/* Primary dual-card showcase mirroring screens 1 & 2 */}
            <div className="grid gap-7 lg:grid-cols-2">
                {/* Screen 1 style: Friendly dog burrow welcome card */}
                <article className="buddy-card pt-7 text-center">
                    <div className="flex justify-center px-6">
                        <BuddyBrandMark />
                    </div>

                    <div className="mt-6 flex justify-center px-6">
                        <FriendlyDogBurrow className="h-48 w-48 sm:h-52 sm:w-52" />
                    </div>

                    <div className="px-6 pt-3 sm:px-10">
                        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            hi pal.
                        </h2>
                        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">
                            ready to help a missing pet find their family?
                            browse local reports near you.
                        </p>
                        <BuddyStepDots total={3} active={0} className="mt-5" />
                    </div>

                    <BuddyCornerDock
                        href="/missing"
                        label="woof!"
                        leftSlot={
                            <Link
                                href="/spotted"
                                className="text-xs font-semibold text-brand underline-offset-4 hover:underline"
                            >
                                share a sighting
                            </Link>
                        }
                    />
                </article>

                {/* Screen 2 style: Opposite edge-docked pills + Yarn cat */}
                <article className="buddy-card-warm pt-7 text-center">
                    <div className="flex justify-center px-6">
                        <BuddyBrandMark />
                    </div>

                    <div className="mt-7 flex flex-col gap-3.5">
                        <div className="flex justify-start">
                            <Link
                                href="/missing"
                                className="buddy-edge-pill-left"
                            >
                                missing pets
                            </Link>
                        </div>
                        <div className="flex justify-end">
                            <Link
                                href="/spotted"
                                className="buddy-edge-pill-right"
                            >
                                spotted &amp; care
                            </Link>
                        </div>
                    </div>

                    <div className="mt-4 flex justify-center px-6">
                        <YarnCatIllustration className="h-36 w-52 sm:h-40 sm:w-56" />
                    </div>

                    <div className="px-6 pt-2 sm:px-10">
                        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            hi human.
                        </h2>
                        <p className="mx-auto mt-2.5 max-w-sm text-sm leading-6 text-muted">
                            looking for a missing buddy or spotted a stray
                            around your block?
                        </p>
                        <BuddyStepDots total={3} active={1} className="mt-5" />
                    </div>

                    <BuddyCornerDock
                        href="/dashboard"
                        label="continue"
                        leftSlot={
                            <Link
                                href="/register"
                                className="text-xs font-semibold text-muted underline-offset-4 hover:text-foreground hover:underline"
                            >
                                join community
                            </Link>
                        }
                    />
                </article>
            </div>

            {/* Bottom showcase row mirroring the grumpy cat story + speech-bubble prompt cards */}
            <section
                aria-labelledby="community-personalities-title"
                className="space-y-6 pt-2"
            >
                <div className="pl-4 sm:pl-6">
                    <BuddyPillHeading as="h2" tone="alert" className="text-2xl">
                        <span id="community-personalities-title">
                            neighborhood helpers
                        </span>
                    </BuddyPillHeading>
                </div>

                <div className="grid items-end gap-7 lg:grid-cols-[0.92fr_1.08fr]">
                    {/* Peeking grumpy cat card */}
                    <div className="relative mt-12 pt-12">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2 left-6 z-10"
                        >
                            <GrumpyCatPeeking className="h-32 w-40 drop-shadow-sm" />
                        </div>
                        <article className="buddy-card pt-14">
                            <div className="px-6 sm:px-8">
                                <h3 className="text-2xl font-bold leading-snug text-foreground sm:text-3xl">
                                    &lsquo;human, finally.&rsquo;
                                </h3>
                                <p className="mt-3 max-w-md text-sm leading-6 text-muted">
                                    dogs act overly friendly while cats remain
                                    proudly unimpressed — either way, small
                                    details shared quickly bring pets and
                                    families back together.
                                </p>
                            </div>
                            <BuddyCornerDock
                                href="/reports/new"
                                label="meow"
                                leftSlot={
                                    <span className="text-xs font-bold tracking-wide text-foreground">
                                        post a report
                                    </span>
                                }
                            />
                        </article>
                    </div>

                    {/* Scarf dog + speech bubble + quick steps card */}
                    <article className="buddy-card pt-7">
                        <div className="flex justify-center px-6">
                            <BuddyBrandMark />
                        </div>

                        {/* Clean 4-step boxes echoing the code boxes in screen 4 */}
                        <div
                            aria-hidden="true"
                            className="mt-6 flex justify-center gap-3 px-6"
                        >
                            <span className="buddy-otp-box text-xs">spot</span>
                            <span className="buddy-otp-box text-xs">pin</span>
                            <span className="buddy-otp-box text-xs">share</span>
                            <span className="buddy-otp-box text-xs text-brand">
                                home
                            </span>
                        </div>

                        <div className="mt-6 flex flex-col items-center justify-center gap-4 px-6 sm:flex-row">
                            <ScarfDogPrompt className="h-32 w-32 shrink-0" />
                            <div className="max-w-[220px] rounded-2xl border border-teal-200/70 bg-white/90 px-4 py-3 text-left shadow-sm">
                                <p className="text-xs font-semibold leading-5 text-foreground">
                                    &ldquo;hey hey hey, spotted a pet nearby?
                                    let their human know.&rdquo;
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 px-6 text-center sm:px-8">
                            <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                pal, let&apos;s reunite them.
                            </h3>
                            <BuddyStepDots
                                total={3}
                                active={2}
                                className="mt-4"
                            />
                        </div>

                        <BuddyCornerDock
                            href="/login"
                            label="sign in"
                            leftSlot={
                                <Link
                                    href="/reports"
                                    className="text-xs font-semibold text-muted underline-offset-4 hover:text-foreground hover:underline"
                                >
                                    your reports
                                </Link>
                            }
                        />
                    </article>
                </div>
            </section>
        </section>
    );
}
