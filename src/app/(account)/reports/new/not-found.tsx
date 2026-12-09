import Link from "next/link";

export default function NewReportNotFound() {
    return (
        <section className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10">
            <p className="paw-eyebrow">Report unavailable</p>
            <h1 className="text-3xl font-bold tracking-tight">
                We couldn&apos;t open that report form
            </h1>
            <p className="leading-7 text-muted">
                The report you want to update may no longer be active or
                available. Make sure you&apos;re signed in and try again.
            </p>
            <Link href="/reports/new" className="paw-button-primary">
                Create a new report
            </Link>
        </section>
    );
}
