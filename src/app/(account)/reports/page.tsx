import Link from "next/link";

export default function ReportsPage() {
    return (
        <section aria-labelledby="reports-title" className="space-y-6">
            <header className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-brand">
                            Your activity
                        </p>
                        <h1
                            id="reports-title"
                            className="text-3xl font-bold tracking-tight sm:text-4xl"
                        >
                            Your reports
                        </h1>
                        <p className="mt-2 max-w-2xl leading-7 text-muted">
                            Manage and track all your pet reports in one place.
                        </p>
                    </div>
                    <Link
                        href="/reports/new"
                        className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg bg-brand px-5 py-2.5 font-semibold text-white transition-colors hover:bg-brand/90 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:px-6"
                    >
                        Create report
                    </Link>
                </div>
            </header>

            <div className="space-y-3">
                <div className="rounded-xl border border-border bg-surface p-4 hover:bg-background sm:p-5">
                    <p className="text-sm font-semibold text-foreground">
                        No reports yet
                    </p>
                    <p className="mt-1 text-sm text-muted">
                        Your reports will appear here once you create one.
                    </p>
                </div>
            </div>

            <div className="pt-4">
                <Link
                    href="/dashboard"
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-4 py-2.5 font-semibold text-foreground transition-colors hover:border-brand hover:bg-background focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Back to dashboard
                </Link>
            </div>
        </section>
    );
}
