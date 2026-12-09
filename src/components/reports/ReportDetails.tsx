import Link from "next/link";
import PawIcon from "@/components/branding/PawIcon";
import { BuddyPillHeading } from "@/components/branding/CardChrome";
import ContactReporter from "@/components/messaging/ContactReporter";
import ReportUpdateCard from "@/components/reports/ReportUpdateCard";
import ResolveReportButton from "@/components/reports/ResolveReportButton";
import DeleteReportButton from "@/components/reports/DeleteReportButton";
import type { ReportDetailsProps } from "@/lib/db/interfaces/reports";

const typeLabels = {
    MISSING: "Missing",
    SPOTTED: "Spotted",
    TEMPORARY_CARE: "In temporary care",
} as const;

export default function ReportDetails({
    report,
    updates,
    ownsReport,
    signedIn,
}: ReportDetailsProps) {
    const mapUrl = new URL("https://www.openstreetmap.org/");
    mapUrl.searchParams.set("mlat", String(report.latitude));
    mapUrl.searchParams.set("mlon", String(report.longitude));
    mapUrl.hash = `map=16/${report.latitude}/${report.longitude}`;

    const updateParams = new URLSearchParams({
        type: "SPOTTED",
        city: report.city,
        originId: String(report.id),
        species: report.species,
    });
    if (report.petName) updateParams.set("petName", report.petName);
    const createUpdateHref = `/reports/new?${updateParams.toString()}`;

    let backHref = "/spotted";
    if (report.type === "MISSING") backHref = "/missing";
    let dateLabel = "Observed";
    if (report.type === "MISSING") dateLabel = "Last seen";
    let statusLabel = "Resolved";
    if (report.caseStatus === "ACTIVE") statusLabel = "Active";

    let updateControl = null;
    if (report.caseStatus === "ACTIVE") {
        if (signedIn) {
            updateControl = (
                <Link href={createUpdateHref} className="paw-button-primary">
                    Create sighting or in-care update
                </Link>
            );
        } else {
            updateControl = (
                <Link href="/login" className="paw-button-primary">
                    Sign in to add an update
                </Link>
            );
        }
    }

    let updatesContent = (
        <p role="status" className="paw-panel-soft p-5 text-sm text-muted">
            No sightings or in-care updates have been posted for this report
            yet.
        </p>
    );
    if (updates.length > 0) {
        updatesContent = (
            <div className="grid gap-4">
                {updates.map((update) => (
                    <ReportUpdateCard key={update.id} update={update} />
                ))}
            </div>
        );
    }

    return (
        <article className="mx-auto max-w-3xl space-y-6">
            <Link
                href={backHref}
                className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-brand"
            >
                Back to reports
            </Link>
            <header
                className={`p-6 sm:p-8 ${
                    report.type !== "SPOTTED" &&
                    report.caseStatus === "RESOLVED"
                        ? "buddy-card-warm grayscale-[15%]"
                        : report.type === "MISSING"
                          ? "buddy-card-warm"
                          : "buddy-card"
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
                <div className="mt-5 pl-3">
                    <BuddyPillHeading
                        as="h1"
                        tone={report.type === "MISSING" ? "alert" : "brand"}
                    >
                        {report.petName || report.species}
                    </BuddyPillHeading>
                </div>
                <p className="mt-2 text-muted">{report.species}</p>
                <p className="mt-5 text-base leading-7">{report.description}</p>
            </header>
            <section
                aria-labelledby="report-details-heading"
                className={`p-6 sm:p-8 ${
                    report.type !== "SPOTTED" &&
                    report.caseStatus === "RESOLVED"
                        ? "buddy-card-warm grayscale-[15%]"
                        : "buddy-card"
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
                        <dt className="text-sm text-muted">{dateLabel}</dt>
                        <dd className="mt-1 font-semibold">
                            {new Date(report.occurredAt).toLocaleString()}
                        </dd>
                    </div>
                    {report.type !== "SPOTTED" && (
                        <div>
                            <dt className="text-sm text-muted">Case status</dt>
                            <dd className="mt-1 font-semibold">
                                {statusLabel}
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
                    className="paw-button-primary mt-6"
                >
                    View public map point
                </a>
                <ContactReporter reportId={report.id} signedIn={signedIn} />
                {ownsReport && report.caseStatus === "ACTIVE" && (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                        <Link
                            href={`/reports/${report.id}/edit`}
                            className="paw-button-secondary w-full text-center sm:w-auto"
                        >
                            Edit report
                        </Link>
                        <DeleteReportButton reportId={report.id} />
                        {report.type === "MISSING" && (
                            <ResolveReportButton report={report} />
                        )}
                        {report.type === "TEMPORARY_CARE" && (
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
                            {updateControl}
                        </div>
                        <p className="mt-2 text-sm text-muted">
                            Recent updates in the same city and for the same
                            species, ordered newest to oldest.
                        </p>
                    </header>
                    {updatesContent}
                </section>
            )}
        </article>
    );
}
