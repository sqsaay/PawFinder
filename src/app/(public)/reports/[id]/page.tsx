import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PawIcon from "@/components/branding/PawIcon";
import { BuddyBrandMark, BuddyPillHeading } from "@/components/branding/CardChrome";
import { getReportById } from "@/lib/db/models/reports-models";

type PageProps = {
    params: Promise<{ id: string }>;
};

const typeLabels = {
    MISSING: "missing",
    SPOTTED: "spotted",
    TEMPORARY_CARE: "in temporary care",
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
        <article className="mx-auto max-w-3xl space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={report.type === "MISSING" ? "/missing" : "/spotted"}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-semibold text-foreground ring-1 ring-border transition-colors hover:border-brand hover:text-brand focus-visible:ring-2 focus-visible:ring-brand"
                >
                    <span aria-hidden="true">&lsaquo;</span>
                    back to reports
                </Link>
                <BuddyBrandMark />
            </div>

            <header
                className={`${
                    report.type === "MISSING" ? "buddy-card-warm" : "buddy-card"
                } p-6 sm:p-9`}
            >
                <p className="paw-eyebrow w-fit">
                    <PawIcon className="h-4 w-4" />
                    {typeLabels[report.type]} report
                </p>
                <div className="mt-5 pl-3">
                    <BuddyPillHeading
                        as="h1"
                        tone={report.type === "MISSING" ? "alert" : "brand"}
                    >
                        {report.petName || report.species}
                    </BuddyPillHeading>
                </div>
                <p className="mt-3 text-sm font-semibold text-muted">
                    {report.species}
                </p>
                <p className="mt-5 text-base leading-7 text-foreground">
                    {report.description}
                </p>
            </header>

            <section
                aria-labelledby="report-details-heading"
                className="paw-panel overflow-hidden pt-6 sm:pt-8"
            >
                <div className="px-6 sm:px-8">
                    <h2
                        id="report-details-heading"
                        className="text-xl font-bold text-foreground"
                    >
                        report details
                    </h2>
                    <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-semibold tracking-wide text-muted">
                                city
                            </dt>
                            <dd className="mt-1 font-semibold text-foreground">
                                {report.city}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold tracking-wide text-muted">
                                {report.type === "MISSING"
                                    ? "last seen"
                                    : "observed"}
                            </dt>
                            <dd className="mt-1 font-semibold text-foreground">
                                {new Date(report.occurredAt).toLocaleString()}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-semibold tracking-wide text-muted">
                                case status
                            </dt>
                            <dd className="mt-1 font-semibold text-foreground">
                                {report.caseStatus === "ACTIVE"
                                    ? "Active"
                                    : "Resolved"}
                            </dd>
                        </div>
                        {report.identifyingCharacteristics && (
                            <div>
                                <dt className="text-xs font-semibold tracking-wide text-muted">
                                    identifying characteristics
                                </dt>
                                <dd className="mt-1 font-semibold text-foreground">
                                    {report.identifyingCharacteristics}
                                </dd>
                            </div>
                        )}
                    </dl>
                </div>
                <div className="mt-7 flex justify-end">
                    <a
                        href={mapUrl.toString()}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-12 items-center gap-2 rounded-tl-[1.35rem] bg-foreground px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                        <span>view public map point</span>
                        <span aria-hidden="true">&rsaquo;</span>
                    </a>
                </div>
            </section>
        </article>
    );
}
