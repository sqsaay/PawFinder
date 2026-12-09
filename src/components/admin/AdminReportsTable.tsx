import type { AdminReportsTableProps } from "@/lib/db/interfaces/reports";
import AdminReportActions from "./AdminReportActions";

export default function AdminReportsTable({ reports }: AdminReportsTableProps) {
    if (reports.length === 0) {
        return (
            <div className="buddy-card p-6 text-center text-muted">
                No reports match these filters.
            </div>
        );
    }

    return (
        <>
            <div className="hidden overflow-hidden rounded-[2rem] border border-border bg-surface shadow-sm md:block">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-border bg-brand-soft/60 text-xs uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-5 py-3">Report</th>
                                <th className="px-5 py-3">Type</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Location</th>
                                <th className="px-5 py-3">Updated</th>
                                <th className="px-5 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {reports.map((report) => (
                                <tr
                                    key={report.id}
                                    className="hover:bg-background"
                                >
                                    <td className="px-5 py-4">
                                        <div className="font-semibold">
                                            {report.petName || report.species}
                                        </div>
                                        <div className="max-w-xs truncate text-xs text-muted">
                                            {report.description}
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        {report.type.replaceAll("_", " ")}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span
                                            className={
                                                report.caseStatus === "ACTIVE"
                                                    ? "rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand"
                                                    : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"
                                            }
                                        >
                                            {report.caseStatus}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">{report.city}</td>
                                    <td className="px-5 py-4">
                                        {new Date(
                                            report.updatedAt,
                                        ).toLocaleDateString()}
                                    </td>
                                    <td className="px-5 py-4 text-right">
                                        <div className="flex justify-end">
                                            <AdminReportActions
                                                report={report}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <div className="grid gap-3 md:hidden">
                {reports.map((report) => (
                    <article key={report.id} className="buddy-card p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h2 className="font-bold">
                                    {report.petName || report.species}
                                </h2>
                                <p className="text-sm text-muted">
                                    {report.type.replaceAll("_", " ")}
                                </p>
                            </div>
                            <span
                                className={
                                    report.caseStatus === "ACTIVE"
                                        ? "rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand"
                                        : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"
                                }
                            >
                                {report.caseStatus}
                            </span>
                        </div>
                        <p className="mt-3 line-clamp-2 text-sm text-muted">
                            {report.description}
                        </p>
                        <dl className="mt-4 grid gap-2 text-sm">
                            <div className="flex justify-between gap-3">
                                <dt className="text-muted">City</dt>
                                <dd>{report.city}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-muted">Updated</dt>
                                <dd>
                                    {new Date(
                                        report.updatedAt,
                                    ).toLocaleDateString()}
                                </dd>
                            </div>
                        </dl>
                        <div className="mt-4">
                            <AdminReportActions report={report} />
                        </div>
                    </article>
                ))}
            </div>
        </>
    );
}
