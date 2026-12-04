import Link from "next/link";
import type { ExistingReport } from "@/types/reports-types";

const reportLabels = {
    MISSING: {
        label: "Missing",
        style: "border-amber-200 bg-alert-soft text-amber-900",
        dateLabel: "Last seen",
        accent: "border-l-amber-500",
    },
    SPOTTED: {
        label: "Spotted",
        style: "border-sky-200 bg-sky-50 text-sky-900",
        dateLabel: "Observed",
        accent: "border-l-sky-500",
    },
    TEMPORARY_CARE: {
        label: "In temporary care",
        style: "border-emerald-200 bg-emerald-50 text-emerald-900",
        dateLabel: "Observed",
        accent: "border-l-emerald-500",
    },
} as const;

export default function ReportCard({ report }: { report: ExistingReport }) {
    const type = reportLabels[report.type];
    const occurredAt = new Date(report.occurredAt);

    return (
        <article
            className={`flex h-full flex-col rounded-[1.75rem] border border-l-4 border-border bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${type.accent}`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${type.style}`}
                >
                    {type.label}
                </span>
                <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                        report.caseStatus === "ACTIVE"
                            ? "border-teal-100 bg-brand-soft text-brand"
                            : "border-emerald-200 bg-emerald-50 text-emerald-900"
                    }`}
                >
                    {report.caseStatus === "ACTIVE" ? "Active" : "Resolved"}
                </span>
            </div>
            <h2 className="mt-4 text-xl font-bold tracking-tight text-foreground">
                {report.petName || report.species}
            </h2>
            <p className="mt-1 text-sm font-medium text-muted">
                {report.species}
            </p>
            <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-muted">
                {report.description}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
                <div>
                    <dt className="text-muted">{type.dateLabel}</dt>
                    <dd className="mt-1 font-semibold">
                        {occurredAt.toLocaleDateString()}
                    </dd>
                </div>
                <div>
                    <dt className="text-muted">City</dt>
                    <dd className="mt-1 font-semibold">{report.city}</dd>
                </div>
            </dl>
            <Link
                href={`/reports/${report.id}`}
                className="paw-button-secondary mt-5 w-full focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
                View report
            </Link>
        </article>
    );
}
