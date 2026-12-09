import Link from "next/link";

export default function ReportNotFound() {
    return (
        <section className="paw-panel-soft mx-auto max-w-2xl space-y-4 p-6 sm:p-10">
            <p className="paw-eyebrow">Report unavailable</p>
            <h1 className="text-3xl font-bold tracking-tight">
                We couldn&apos;t find that pet report
            </h1>
            <p className="leading-7 text-muted">
                The link may be incorrect or the report may have been removed.
            </p>
            <Link href="/missing" className="paw-button-primary">
                Browse missing pets
            </Link>{" "}
            <Link href="/spotted" className="paw-button-secondary">
                Browse sightings
            </Link>
        </section>
    );
}
