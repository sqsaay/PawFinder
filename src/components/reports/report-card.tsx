import Link from "next/link";
import type { ExistingReport } from "@/types/reports-types";

const reportLabels = {
    MISSING: {
        label: "Missing",
        style: "border-amber-600 bg-amber-50 text-amber-950",
        dateLabel: "Last seen",
    },
    SPOTTED: {
        label: "Spotted",
        style: "border-sky-600 bg-sky-50 text-sky-950",
        dateLabel: "Observed",
    },
    TEMPORARY_CARE: {
        label: "In temporary care",
        style: "border-emerald-600 bg-emerald-50 text-emerald-950",
        dateLabel: "Observed",
    },
} as const;

export default function ReportCard({ report }: { report: ExistingReport }) {
    const type = reportLabels[report.type];
    const occurredAt = new Date(report.occurredAt);

    return (
        <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${type.style}`}
                >
                    {type.label}
                </span>
                <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                        report.caseStatus === "ACTIVE"
                            ? "border-slate-300 bg-slate-50 text-slate-800"
                            : "border-emerald-600 bg-emerald-50 text-emerald-950"
                    }`}
                >
                    {report.caseStatus === "ACTIVE" ? "Active" : "Resolved"}
                </span>
            </div>
            <h2 className="mt-4 text-xl font-bold text-foreground">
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
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-teal-50 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
                View report
            </Link>
        </article>
    );
}
