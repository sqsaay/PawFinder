import Link from "next/link";
import { SamoyedMascot } from "@/components/branding/BuddyMascots";
import {
    BuddyCornerDock,
    BuddyPillHeading,
} from "@/components/branding/CardChrome";

export default function ReportsPage() {
    return (
        <section aria-labelledby="reports-title" className="space-y-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-3 pl-4 sm:pl-6">
                    <BuddyPillHeading as="h1">
                        <span id="reports-title">your reports</span>
                    </BuddyPillHeading>
                    <p className="max-w-2xl text-base leading-7 text-muted">
                        manage and track all your pet reports in one place.
                    </p>
                </div>
                <Link
                    href="/reports/new"
                    className="paw-button-primary whitespace-nowrap focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    create report
                </Link>
            </header>

            <div className="buddy-card pt-8 text-center sm:text-left">
                <div className="flex flex-col items-center gap-6 px-6 sm:flex-row sm:px-8">
                    <SamoyedMascot className="h-36 w-36 shrink-0" />
                    <div>
                        <p className="text-2xl font-bold text-foreground">
                            no reports yet.
                        </p>
                        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                            your reports will appear here once you create one.
                            add the first details and let your neighbors help.
                        </p>
                    </div>
                </div>
                <BuddyCornerDock
                    href="/reports/new"
                    label="create report"
                    backHref="/dashboard"
                    backLabel="Back to dashboard"
                />
            </div>
        </section>
    );
}
