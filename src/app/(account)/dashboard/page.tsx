import Link from "next/link";
import {
    FriendlyDogBurrow,
    GrumpyCatPeeking,
} from "@/components/branding/BuddyMascots";
import {
    BuddyCornerDock,
    BuddyPillHeading,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export default function DashboardPage() {
    return (
        <section aria-labelledby="dashboard-title" className="space-y-9">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">
                    <span id="dashboard-title">dashboard</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    keep track of your pet reports and neighborhood
                    conversations in one place.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <article className="buddy-card pt-6">
                    <div className="px-6">
                        <p className="text-xs font-semibold tracking-wide text-muted">
                            your reports
                        </p>
                        <p className="mt-3 text-4xl font-bold text-foreground">
                            0
                        </p>
                        <p className="mt-1 text-sm text-muted">
                            no reports connected
                        </p>
                    </div>
                    <BuddyCornerDock
                        href="/reports/new"
                        label="create report"
                        leftSlot={
                            <Link
                                href="/reports"
                                className="text-xs font-semibold text-brand underline-offset-4 hover:underline"
                            >
                                view all
                            </Link>
                        }
                    />
                </article>

                <article className="buddy-card-warm pt-6">
                    <div className="px-6">
                        <p className="text-xs font-semibold tracking-wide text-muted">
                            inbox
                        </p>
                        <p className="mt-3 text-4xl font-bold text-foreground">
                            0
                        </p>
                        <p className="mt-1 text-sm text-muted">
                            no messages connected
                        </p>
                    </div>
                    <BuddyCornerDock href="/inbox" label="open inbox" />
                </article>

                <article className="paw-panel flex flex-col justify-between p-6 sm:col-span-2 lg:col-span-1">
                    <div>
                        <p className="text-xs font-semibold tracking-wide text-muted">
                            preferred city
                        </p>
                        <p className="mt-3 text-xl font-bold text-foreground">
                            not set
                        </p>
                        <p className="mt-1 text-sm text-muted">
                            city preferences will appear here.
                        </p>
                    </div>
                    <BuddyStepDots total={3} active={0} className="mt-6 self-start" />
                </article>
            </div>

            <div className="relative mt-14 pt-12">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-6 z-10"
                >
                    <GrumpyCatPeeking className="h-28 w-36 drop-shadow-sm" />
                </div>
                <div className="buddy-card pt-14 text-center sm:text-left">
                    <div className="flex flex-col items-center gap-6 px-6 sm:flex-row sm:px-8">
                        <FriendlyDogBurrow className="h-36 w-36 shrink-0" />
                        <div>
                            <h2 className="text-2xl font-bold text-foreground">
                                hi human, ready to get started?
                            </h2>
                            <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
                                sign-in is currently a preview. once account
                                access is available, you will be able to manage
                                reports and messages here.
                            </p>
                        </div>
                    </div>
                    <BuddyCornerDock href="/login" label="go to sign in" />
                </div>
            </div>
        </section>
    );
}
