import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PawIcon from "@/components/branding/PawIcon";
import ContactReporter from "@/components/messaging/ContactReporter";
import { getReportById } from "@/lib/db/models/reports-models";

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

    const mapUrl = new URL("https://www.openstreetmap.org/");
    mapUrl.searchParams.set("mlat", String(report.latitude));
    mapUrl.searchParams.set("mlon", String(report.longitude));
    mapUrl.hash = `map=16/${report.latitude}/${report.longitude}`;

    return (
        <article className="mx-auto max-w-3xl space-y-6">
            <Link
                href={report.type === "MISSING" ? "/missing" : "/spotted"}
                className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-brand hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand"
            >
                Back to reports
            </Link>
            <header className="paw-panel-soft p-6 sm:p-8">
                <p className="paw-eyebrow">
                    <PawIcon className="h-4 w-4" />
                    {typeLabels[report.type]} report
                </p>
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                    {report.petName || report.species}
                </h1>
                <p className="mt-2 text-muted">{report.species}</p>
                <p className="mt-5 text-base leading-7">{report.description}</p>
            </header>
            <section
                aria-labelledby="report-details-heading"
                className="paw-panel p-6 sm:p-8"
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
                    <div>
                        <dt className="text-sm text-muted">Case status</dt>
                        <dd className="mt-1 font-semibold">
                            {report.caseStatus === "ACTIVE"
                                ? "Active"
                                : "Resolved"}
                        </dd>
                    </div>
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
            </section>
        </article>
    );
}
