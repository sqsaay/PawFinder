"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import LocationPicker from "@/components/map/LocationPicker";
import type { MapPoint } from "@/lib/db/interfaces/map";
import type { ApiFieldError } from "@/lib/db/interfaces/api-responses";
import type { ReportFormActionState } from "@/lib/db/interfaces/reports";
import {
    createReportAction,
    updateReportAction,
} from "@/lib/actions/reports-actions";
import type { ExistingReport, NewReport } from "@/lib/db/interfaces/reports";
import {
    BuddyBrandMark,
    BuddyCornerDock,
    BuddyPillHeading,
    BuddyStepDots,
} from "@/components/branding/CardChrome";

export default function ReportForm({
    initialCity = "",
    initialType = "MISSING",
    initialSpecies = "",
    initialPetName = "",
    initialReport,
    updatesOnly = false,
    originId,
}: {
    initialCity?: string | null;
    initialType?: ExistingReport["type"];
    initialSpecies?: string;
    initialPetName?: string;
    initialReport?: ExistingReport;
    updatesOnly?: boolean;
    originId?: number;
}) {
    const router = useRouter();
    const [type, setType] = useState<ExistingReport["type"]>(
        initialReport?.type ?? initialType,
    );
    let initialPoint: MapPoint | null = null;
    if (initialReport) {
        initialPoint = {
            latitude: initialReport.latitude,
            longitude: initialReport.longitude,
        };
    }
    const [point, setPoint] = useState<MapPoint | null>(initialPoint);
    const initialState: ReportFormActionState = {
        message: "",
        fieldErrors: [],
    };
    async function submitReport(
        previousState: ReportFormActionState,
        formData: FormData,
    ): Promise<ReportFormActionState> {
        if (!point) {
            return {
                message:
                    "Choose a public map point before creating your report.",
                fieldErrors: [],
            };
        }

        const read = (key: string) => String(formData.get(key) ?? "").trim();
        const date = new Date(read("occurredAt"));
        if (!Number.isFinite(date.getTime())) {
            return {
                message: "",
                fieldErrors: [
                    {
                        field: "occurredAt",
                        message: "Enter a valid date and time.",
                    },
                ],
            };
        }
        const payload: NewReport = {
            type,
            caseStatus: initialReport?.caseStatus ?? "ACTIVE",
            originReportId: originId ?? null,
            species: read("species"),
            petName: read("petName") || null,
            description: read("description"),
            identifyingCharacteristics:
                read("identifyingCharacteristics") || null,
            occurredAt: date.toISOString(),
            ...point,
            city: read("city"),
        };
        const payloadWithOrigin: NewReport & { originId?: number } = {
            ...payload,
        };
        if (originId) payloadWithOrigin.originId = originId;

        let result: ExistingReport | null = null;
        if (initialReport) {
            result = await updateReportAction(
                initialReport.id,
                payloadWithOrigin,
            );
        } else {
            result = await createReportAction(payloadWithOrigin);
        }
        if (result) {
            router.push(`/reports/${result.id}`);
            return {
                message: "Report saved.",
                fieldErrors: [],
            };
        }
        return {
            ...previousState,
            message: "Could not save the report.",
            fieldErrors: [],
        };
    }
    const [state, formAction, pending] = useActionState(
        submitReport,
        initialState,
    );
    const issues: ApiFieldError[] = state.fieldErrors;
    const error = state.message;

    const field = "paw-field";
    let occurredAtDefault = "";
    if (initialReport) {
        occurredAtDefault = new Date(initialReport.occurredAt)
            .toISOString()
            .slice(0, 16);
    }
    let reportTypeOptions;
    if (initialReport?.type === "MISSING") {
        reportTypeOptions = <option value="MISSING">Missing pet</option>;
    } else if (initialReport) {
        reportTypeOptions = (
            <>
                <option value="SPOTTED">Spotted animal</option>
                <option value="TEMPORARY_CARE">In temporary care</option>
            </>
        );
    } else if (updatesOnly) {
        reportTypeOptions = (
            <>
                <option value="SPOTTED">Spotted animal</option>
                <option value="TEMPORARY_CARE">In temporary care</option>
            </>
        );
    } else {
        reportTypeOptions = (
            <>
                <option value="MISSING">Missing pet</option>
                <option value="SPOTTED">Spotted animal</option>
                <option value="TEMPORARY_CARE">In temporary care</option>
            </>
        );
    }
    let formTitle = "Create a report";
    if (updatesOnly) formTitle = "Create a sighting or in-care update";
    if (initialReport) formTitle = "Edit report";
    let dateLabel = "Observed date and time";
    if (type === "MISSING") dateLabel = "Last seen date and time";
    let submitPendingLabel = "Creating…";
    if (initialReport) submitPendingLabel = "Saving…";
    if (updatesOnly) submitPendingLabel = "Creating update…";
    let submitLabel = "Create report";
    if (initialReport) submitLabel = "Save changes";
    if (updatesOnly) submitLabel = "Create update";
    let cancelHref = "/dashboard";
    if (initialReport) cancelHref = `/reports/${initialReport.id}`;
    let buttonText = submitLabel;
    if (pending) buttonText = submitPendingLabel;

    return (
        <section className="space-y-8">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1" tone="alert">
                    <span>{formTitle.toLowerCase()}</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    report a missing pet, spotted animal, or one you&apos;re
                    temporarily caring for.
                </p>
            </header>
            <form
                action={formAction}
                className="buddy-card mx-auto w-full max-w-3xl pt-7"
            >
                <div className="flex items-center justify-between px-6 sm:px-8">
                    <BuddyBrandMark />
                    <BuddyStepDots total={3} active={1} />
                </div>
                <fieldset
                    disabled={pending}
                    className="mt-6 space-y-5 px-6 sm:px-8"
                >
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                            report type
                        </span>
                        <select
                            name="type"
                            className={field}
                            value={type}
                            onChange={(event) =>
                                setType(
                                    event.target
                                        .value as ExistingReport["type"],
                                )
                            }
                        >
                            {reportTypeOptions}
                        </select>
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                            animal species
                        </span>
                        <input
                            name="species"
                            required
                            defaultValue={
                                initialReport?.species ?? initialSpecies
                            }
                            className={field}
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                            pet name
                        </span>
                        <input
                            name="petName"
                            required={type === "MISSING"}
                            defaultValue={
                                initialReport?.petName ?? initialPetName
                            }
                            className={field}
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                            public description
                        </span>
                        <textarea
                            name="description"
                            required
                            defaultValue={initialReport?.description}
                            className={`${field} min-h-28`}
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                            identifying characteristics
                        </span>
                        <input
                            name="identifyingCharacteristics"
                            required={type === "MISSING"}
                            defaultValue={
                                initialReport?.identifyingCharacteristics ?? ""
                            }
                            className={field}
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                            {dateLabel.toLowerCase()}
                        </span>
                        <input
                            name="occurredAt"
                            type="datetime-local"
                            required
                            defaultValue={occurredAtDefault}
                            className={field}
                        />
                    </label>
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-muted">
                            city
                        </span>
                        <input
                            name="city"
                            required
                            defaultValue={
                                initialReport?.city ?? initialCity ?? ""
                            }
                            className={field}
                        />
                    </label>
                </fieldset>
                <div className="mt-5 px-6 sm:px-8">
                    <LocationPicker value={point} onChange={setPoint} />
                </div>
                {(error || issues.length > 0) && (
                    <div
                        role="alert"
                        className="mx-6 mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:mx-8"
                    >
                        {error && <p>{error}</p>}
                        {issues.length > 0 && (
                            <ul>
                                {issues.map((issue, index) => (
                                    <li key={`${issue.field}-${index}`}>
                                        {issue.field}: {issue.message}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
                <BuddyCornerDock
                    type="submit"
                    label={buttonText.toLowerCase()}
                    disabled={pending}
                    backHref={cancelHref}
                    backLabel="Cancel and go back"
                    leftSlot={
                        <Link
                            href={cancelHref}
                            className="text-xs font-semibold text-muted underline-offset-4 hover:text-foreground hover:underline"
                        >
                            cancel
                        </Link>
                    }
                />
            </form>
        </section>
    );
}
