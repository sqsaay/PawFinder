import Link from "next/link";
import type { ExistingReport } from "@/types/reports-types";

const reportLabels = {
    MISSING: {
        label: "missing",
        style: "border-amber-200 bg-alert-soft text-amber-900",
        dateLabel: "last seen",
        cardTint: "border-amber-200/70 bg-alert-soft/50",
    },
    SPOTTED: {
        label: "spotted",
        style: "border-sky-200 bg-sky-50 text-sky-900",
        dateLabel: "observed",
        cardTint: "border-border bg-white",
    },
    TEMPORARY_CARE: {
        label: "in temporary care",
        style: "border-emerald-200 bg-emerald-50 text-emerald-900",
        dateLabel: "observed",
        cardTint: "border-teal-200/60 bg-brand-soft/60",
    },
} as const;

export default function ReportCard({ report }: { report: ExistingReport }) {
    const type = reportLabels[report.type];
    const occurredAt = new Date(report.occurredAt);

    return (
        <article
            className={`flex h-full flex-col overflow-hidden rounded-[2rem] border pt-6 shadow-[0_16px_38px_rgba(15,23,42,0.06)] transition-all hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(15,23,42,0.1)] ${type.cardTint}`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2 px-6">
                <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${type.style}`}
                >
                    {type.label}
                </span>
                <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
                        report.caseStatus === "ACTIVE"
                            ? "border-teal-200/80 bg-brand-soft text-brand"
                            : "border-emerald-200 bg-emerald-50 text-emerald-900"
                    }`}
                >
                    {report.caseStatus === "ACTIVE" ? "active" : "resolved"}
                </span>
            </div>

            <div className="mt-4 flex flex-1 flex-col px-6">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                    {report.petName || report.species}
                </h2>
                <p className="mt-0.5 text-sm font-medium text-muted">
                    {report.species}
                </p>
                <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-muted">
                    {report.description}
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border/80 pt-4 text-sm">
                    <div>
                        <dt className="text-xs text-muted">{type.dateLabel}</dt>
                        <dd className="mt-0.5 font-semibold text-foreground">
                            {occurredAt.toLocaleDateString()}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs text-muted">city</dt>
                        <dd className="mt-0.5 font-semibold text-foreground">
                            {report.city}
                        </dd>
                    </div>
                </dl>
            </div>

            <div className="mt-5 flex items-center justify-end">
                <Link
                    href={`/reports/${report.id}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-tl-[1.25rem] bg-foreground px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    <span>view report</span>
                    <span aria-hidden="true">&rsaquo;</span>
                </Link>
            </div>
        </article>
    );
}
