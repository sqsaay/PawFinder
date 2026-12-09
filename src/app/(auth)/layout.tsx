import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth/auth";
import {
    FriendlyDogBurrow,
    GrumpyCatPeeking,
} from "@/components/branding/BuddyMascots";
import {
    BuddyBrandMark,
    BuddyCornerDock,
    BuddyPillHeading,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export const instant = false;

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <AuthContent>{children}</AuthContent>
        </Suspense>
    );
}

async function AuthContent({ children }: { children: ReactNode }) {
    await connection();
    const session = await auth();
    if (session) {
        redirect("/dashboard");
    }
    return (
        <div className="mx-auto w-full max-w-5xl space-y-8 py-2">
            <div className="pl-4 sm:pl-6">
                <BuddyPillHeading as="p">login</BuddyPillHeading>
            </div>
            <div className="grid items-stretch gap-7 lg:grid-cols-[0.95fr_1.05fr]">
                <div className="flex flex-col justify-between gap-6">
                    <aside className="buddy-card pt-7 text-center">
                        <BuddyBrandMark className="mx-auto" />
                        <div className="mt-4 flex justify-center px-6">
                            <FriendlyDogBurrow className="h-40 w-40 sm:h-44 sm:w-44" />
                        </div>
                        <div className="px-6 pt-2">
                            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                hi pal.
                            </h2>
                            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted">
                                ready to help a lost neighbor find their way
                                back home?
                            </p>
                            <BuddyStepDots
                                total={3}
                                active={0}
                                className="mt-4"
                            />
                        </div>
                        <BuddyCornerDock href="/missing" label="woof!" />
                    </aside>
                    <aside className="relative mt-14 pt-12">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2 left-6 z-10"
                        >
                            <GrumpyCatPeeking className="h-28 w-36 drop-shadow-sm" />
                        </div>
                        <div className="buddy-card-warm px-6 pb-6 pt-12 sm:px-8">
                            <h3 className="text-xl font-bold leading-snug text-foreground">
                                &lsquo;human, finally.&rsquo;
                            </h3>
                            <p className="mt-2.5 text-sm leading-6 text-muted">
                                friendly dogs and independent cats each have
                                their own personality — PawFinder brings
                                neighbors together to keep every buddy safe.
                            </p>
                            <p className="mt-4 text-xs font-bold tracking-wide text-foreground">
                                meow.
                            </p>
                        </div>
                    </aside>
                </div>
                <div className="flex items-start lg:items-stretch">
                    {children}
                </div>
            </div>
        </div>
    );
}
