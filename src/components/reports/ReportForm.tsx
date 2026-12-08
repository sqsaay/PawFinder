"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import LocationPicker from "@/components/map/location-picker";
import type { MapPoint } from "@/lib/db/interfaces/map";
import type { ApiFieldError } from "@/lib/db/interfaces/api-responses";
import type { ApiResponse } from "@/lib/db/interfaces/api-responses";
import type {
    ExistingReport,
    NewReport,
} from "@/lib/db/interfaces/reports";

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
    const [pending, setPending] = useState(false);
    const [issues, setIssues] = useState<ApiFieldError[]>([]);
    const [error, setError] = useState("");

    async function submitReport(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setIssues([]);
        if (!point) {
            setError("Choose a public map point before creating your report.");
            return;
        }

        const form = new FormData(event.currentTarget);
        const read = (key: string) => String(form.get(key) ?? "").trim();
        const date = new Date(read("occurredAt"));
        if (!Number.isFinite(date.getTime())) {
            setIssues([
                {
                    field: "occurredAt",
                    message: "Enter a valid date and time.",
                },
            ]);
            return;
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

        setPending(true);
        try {
            let endpoint = "/api/reports";
            let method: "POST" | "PUT" = "POST";
            if (initialReport) {
                endpoint = `/api/reports/${initialReport.id}`;
                method = "PUT";
            }
            const response = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payloadWithOrigin),
            });
            const result: ApiResponse<ExistingReport> = await response.json();
            if (response.ok && result.data) {
                router.push(`/reports/${result.data.id}`);
                return;
            }
            setIssues(result.errors?.[0]?.fieldErrors ?? []);
            let submissionError =
                result.errors?.[0]?.message ?? "Could not create the report.";
            if (response.status === 401) {
                submissionError =
                    "Your session ended. Sign in again before submitting.";
            }
            setError(submissionError);
        } catch {
            setError("Could not create the report. Try again.");
        } finally {
            setPending(false);
        }
    }

    const field = "w-full rounded-lg border border-border bg-surface px-3 py-2";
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
        <section className="space-y-6">
            <h1 className="text-3xl font-bold">{formTitle}</h1>
            <form onSubmit={submitReport} className="max-w-3xl space-y-5">
                <fieldset disabled={pending} className="space-y-5">
                    <label className="block">
                        <span className="font-semibold">Report type</span>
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
                        <span className="font-semibold">Species</span>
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
                        <span className="font-semibold">Pet name</span>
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
                        <span className="font-semibold">
                            Public description
                        </span>
                        <textarea
                            name="description"
                            required
                            defaultValue={initialReport?.description}
                            className={field}
                        />
                    </label>
                    <label className="block">
                        <span className="font-semibold">
                            Identifying characteristics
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
                        <span className="font-semibold">{dateLabel}</span>
                        <input
                            name="occurredAt"
                            type="datetime-local"
                            required
                            defaultValue={occurredAtDefault}
                            className={field}
                        />
                    </label>
                    <label className="block">
                        <span className="font-semibold">City</span>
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
                <LocationPicker value={point} onChange={setPoint} />
                {(error || issues.length > 0) && (
                    <div role="alert">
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
                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={pending}
                        className="rounded-lg bg-brand px-4 py-2 text-white disabled:opacity-60"
                    >
                        {buttonText}
                    </button>
                    <Link href={cancelHref}>Cancel</Link>
                </div>
            </form>
        </section>
    );
}
