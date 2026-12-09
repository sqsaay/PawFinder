import Link from "next/link";

export default function EditReportNotFound() {
    return (
        <section className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10">
            <p className="paw-eyebrow">Editing unavailable</p>
            <h1 className="text-3xl font-bold tracking-tight">
                This report can&apos;t be edited
            </h1>
            <p className="leading-7 text-muted">
                The report may not exist, may be resolved, or may not belong to
                your account.
            </p>
            <Link href="/reports" className="paw-button-primary">
                View your reports
            </Link>
        </section>
    );
}
