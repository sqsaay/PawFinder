import Link from "next/link";

export default function DashboardPage() {
    return (
        <section aria-labelledby="dashboard-title" className="space-y-8">
            <header className="space-y-2">
                <p className="text-sm font-semibold text-brand">
                    Your PawFinder
                </p>
                <h1
                    id="dashboard-title"
                    className="text-3xl font-bold tracking-tight sm:text-4xl"
                >
                    Dashboard
                </h1>
                <p className="max-w-2xl leading-7 text-muted">
                    Keep track of your pet reports and conversations in one
                    place.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
                    <p className="text-sm font-medium text-muted">
                        Your reports
                    </p>
                    <p className="mt-3 text-3xl font-bold text-foreground">0</p>
                    <p className="mt-1 text-sm text-muted">
                        No reports connected
                    </p>
                    <div className="mt-3 flex gap-2">
                        <Link
                            href="/reports"
                            className="flex-1 inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:bg-background focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                            View all
                        </Link>
                        <Link
                            href="/reports/new"
                            className="flex-1 inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:bg-background focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                            Create report
                        </Link>
                    </div>
                </article>
                <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
                    <p className="text-sm font-medium text-muted">Inbox</p>
                    <p className="mt-3 text-3xl font-bold text-foreground">0</p>
                    <p className="mt-1 text-sm text-muted">
                        No messages connected
                    </p>
                    <Link
                        href="/inbox"
                        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:border-brand hover:bg-background focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        Open inbox
                    </Link>
                </article>
                <article className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:col-span-2 lg:col-span-1">
                    <p className="text-sm font-medium text-muted">
                        Preferred city
                    </p>
                    <p className="mt-3 text-lg font-semibold text-foreground">
                        Not set
                    </p>
                    <p className="mt-1 text-sm text-muted">
                        City preferences will appear here.
                    </p>
                </article>
            </div>

            <div className="rounded-xl border border-border bg-surface p-6 text-center sm:p-8">
                <h2 className="text-xl font-bold text-foreground">
                    Get started
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">
                    Sign-in is currently a preview. Once account access is
                    available, you will be able to manage reports and messages
                    here.
                </p>
                <Link
                    href="/login"
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-brand px-4 py-2.5 font-semibold text-brand transition-colors hover:bg-brand/5 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Go to sign in
                </Link>
            </div>
        </section>
    );
}
