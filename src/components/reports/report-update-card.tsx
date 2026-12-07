import Link from "next/link";
import type { ExistingReport } from "@/types/reports-types";

export default function ReportUpdateCard({
    update,
}: {
    update: ExistingReport;
}) {
    const isInCare = update.type === "TEMPORARY_CARE";
    const occurredAt = new Date(update.occurredAt);

    return (
        <article className="rounded-2xl border border-border border-l-4 border-l-brand bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                            isInCare
                                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                : "border-sky-200 bg-sky-50 text-sky-900"
                        }`}
                    >
                        {isInCare ? "In temporary care" : "Sighting"}
                    </span>
                    <h3 className="mt-3 text-lg font-bold">
                        {update.petName || update.species}
                    </h3>
                </div>
                <time
                    dateTime={update.occurredAt}
                    className="text-sm font-semibold text-muted"
                >
                    {occurredAt.toLocaleDateString()} ·{" "}
                    {occurredAt.toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                    })}
                </time>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">
                {update.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-sm">
                    <span className="text-muted">City:</span>{" "}
                    <span className="font-semibold">{update.city}</span>
                </p>
                <Link
                    href={`/reports/${update.id}`}
                    className="paw-button-secondary text-sm focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    View update
                </Link>
            </div>
        </article>
    );
}
