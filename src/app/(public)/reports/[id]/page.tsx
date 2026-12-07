import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PawIcon from "@/components/branding/PawIcon";
import ContactReporter from "@/components/messaging/ContactReporter";
import ReportUpdateCard from "@/components/reports/report-update-card";
import ResolveReportButton from "@/components/reports/ResolveReportButton";
import DeleteReportButton from "@/components/reports/DeleteReportButton";
import { getCurrentAccount } from "@/lib/auth/access";
import {
    getReportById,
    getReportUpdates,
} from "@/lib/db/models/reports-models";

type PageProps = {
    params: Promise<{ id: string }>;
};

const typeLabels = {
    MISSING: "Missing",
    SPOTTED: "Spotted",
    TEMPORARY_CARE: "In temporary care",
} as const;

export default function ReportDetailsPage({ params }: PageProps) {
    return (
        <Suspense
            fallback={
                <p role="status" className="py-12 text-center text-muted">
                    Loading report details...
                </p>
            }
        >
            <ReportDetailsContent params={params} />
        </Suspense>
    );
}

async function ReportDetailsContent({ params }: PageProps) {
    const { id: idParam } = await params;
    if (!/^[1-9]\d*$/.test(idParam)) notFound();

    const id = Number(idParam);
    if (!Number.isSafeInteger(id)) notFound();

    const report = await getReportById(id);
    if (!report) notFound();

    const account = await getCurrentAccount();
    const ownsReport = account?.id === report.authorId;
    const updates = await getReportUpdates(report);

    const mapUrl = new URL("https://www.openstreetmap.org/");
    mapUrl.searchParams.set("mlat", String(report.latitude));
    mapUrl.searchParams.set("mlon", String(report.longitude));
    mapUrl.hash = `map=16/${report.latitude}/${report.longitude}`;
    const updateParams = new URLSearchParams({
        type: "SPOTTED",
        city: report.city,
        originId: String(report.id),
        species: report.species,
        ...(report.petName ? { petName: report.petName } : {}),
    });
    const createUpdateHref = `/reports/new?${updateParams.toString()}`;

    return (
        <article className="mx-auto max-w-3xl space-y-6">
            <Link
                href={report.type === "MISSING" ? "/missing" : "/spotted"}
                className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-brand hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand"
            >
                Back to reports
            </Link>
            <header
                className={`p-6 sm:p-8 ${
                    report.type !== "SPOTTED" &&
                    report.caseStatus === "RESOLVED"
                        ? "paw-panel-soft grayscale-[15%]"
                        : "paw-panel-soft"
                }`}
            >
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
                    {typeLabels[report.type]} report
                </p>
                {report.type !== "SPOTTED" &&
                    report.caseStatus === "RESOLVED" && (
                    <div
                        role="status"
                        className="mt-4 inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900"
                    >
                        Resolved
                    </div>
                )}
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                    {report.petName || report.species}
                </h1>
                <p className="mt-2 text-muted">{report.species}</p>
                <p className="mt-5 text-base leading-7">{report.description}</p>
            </header>
            <section
                aria-labelledby="report-details-heading"
                className={`p-6 sm:p-8 ${
                    report.type !== "SPOTTED" &&
                    report.caseStatus === "RESOLVED"
                        ? "paw-panel border-slate-200 bg-slate-100 text-slate-600"
                        : "paw-panel"
                }`}
            >
                <h2 id="report-details-heading" className="text-xl font-bold">
                    Report details
                </h2>
                <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                        <dt className="text-sm text-muted">City</dt>
                        <dd className="mt-1 font-semibold">{report.city}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">
                            {report.type === "MISSING"
                                ? "Last seen"
                                : "Observed"}
                        </dt>
                        <dd className="mt-1 font-semibold">
                            {new Date(report.occurredAt).toLocaleString()}
                        </dd>
                    </div>
                    {report.type !== "SPOTTED" && (
                        <div>
                            <dt className="text-sm text-muted">Case status</dt>
                            <dd className="mt-1 font-semibold">
                                {report.caseStatus === "ACTIVE"
                                    ? "Active"
                                    : "Resolved"}
                            </dd>
                        </div>
                    )}
                    {report.identifyingCharacteristics && (
                        <div>
                            <dt className="text-sm text-muted">
                                Identifying characteristics
                            </dt>
                            <dd className="mt-1 font-semibold">
                                {report.identifyingCharacteristics}
                            </dd>
                        </div>
                    )}
                </dl>
                <a
                    href={mapUrl.toString()}
                    target="_blank"
                    rel="noreferrer"
                    className="paw-button-primary mt-6 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    View public map point
                </a>
                <ContactReporter reportId={report.id} />
                {ownsReport && report.caseStatus === "ACTIVE" && (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                        <Link
                            href={`/reports/${report.id}/edit`}
                            className="paw-button-secondary w-full text-center focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:w-auto"
                        >
                            Edit report
                        </Link>
                        <DeleteReportButton reportId={report.id} />
                        {report.type === "MISSING" &&
                            report.caseStatus === "ACTIVE" && (
                                <ResolveReportButton report={report} />
                            )}
                        {report.type === "TEMPORARY_CARE" &&
                            report.caseStatus === "ACTIVE" && (
                                <ResolveReportButton
                                    report={report}
                                    label="Close in-care report"
                                />
                            )}
                    </div>
                )}
            </section>
            {report.type === "MISSING" && (
                <section
                    aria-labelledby="report-updates-heading"
                    className="space-y-4"
                >
                    <header>
                        <p className="text-sm font-semibold text-brand">
                            Community updates
                        </p>
                        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
                            <h2
                                id="report-updates-heading"
                                className="text-2xl font-bold"
                            >
                                Sightings &amp; in-care updates
                            </h2>
                            {report.caseStatus === "ACTIVE" &&
                                (account ? (
                                    <Link
                                        href={createUpdateHref}
                                        className="paw-button-primary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                                    >
                                        Create sighting or in-care update
                                    </Link>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="paw-button-primary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                                    >
                                        Sign in to add an update
                                    </Link>
                                ))}
                        </div>
                        <p className="mt-2 text-sm text-muted">
                            Recent updates in the same city and for the same species,
                            ordered newest to oldest.
                        </p>
                    </header>
                    {updates.length > 0 ? (
                        <div className="grid gap-4">
                            {updates.map((update) => (
                                <ReportUpdateCard
                                    key={update.id}
                                    update={update}
                                />
                            ))}
                        </div>
                    ) : (
                        <p
                            role="status"
                            className="paw-panel-soft p-5 text-sm text-muted"
                        >
                            No sightings or in-care updates have been posted for
                            this report yet.
                        </p>
                    )}
                </section>
            )}
        </article>
    );
}
