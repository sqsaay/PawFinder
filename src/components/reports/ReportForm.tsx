"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import LocationPicker, { type MapPoint } from "@/components/map/location-picker";
import type { ApiFieldError, ReportResponse } from "@/types/api-responses-types";
import type {
    ExistingReport,
    NewReportInput,
    ReportType,
} from "@/types/reports-types";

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
    initialType?: ReportType;
    initialSpecies?: string;
    initialPetName?: string;
    initialReport?: ExistingReport;
    updatesOnly?: boolean;
    originId?: number;
}) {
    const router = useRouter();
    const [type, setType] = useState<ReportType>(
        initialReport?.type ?? initialType,
    );
    const [point, setPoint] = useState<MapPoint | null>(
        initialReport
            ? {
                  latitude: initialReport.latitude,
                  longitude: initialReport.longitude,
              }
            : null,
    );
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
            setIssues([{ field: "occurredAt", message: "Enter a valid date and time." }]);
            return;
        }
        const payload: NewReportInput = {
            type,
            caseStatus: initialReport?.caseStatus ?? "ACTIVE",
            species: read("species"),
            petName: read("petName") || null,
            description: read("description"),
            identifyingCharacteristics: read("identifyingCharacteristics") || null,
            occurredAt: date.toISOString(),
            ...point,
            city: read("city"),
        };
        const payloadWithOrigin = originId
            ? { ...payload, originId }
            : payload;

        setPending(true);
        try {
            const endpoint = initialReport
                ? `/api/reports/${initialReport.id}`
                : "/api/reports";
            const response = await fetch(endpoint, {
                method: initialReport ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payloadWithOrigin),
            });
            const result: ReportResponse = await response.json();
            if (response.ok && result.data) {
                router.push(`/reports/${result.data.id}`);
                return;
            }
            setIssues(result.errors?.[0]?.fieldErrors ?? []);
            setError(response.status === 401
                ? "Your session ended. Sign in again before submitting."
                : result.errors?.[0]?.message ?? "Could not create the report.");
        } catch {
            setError("Could not create the report. Try again.");
        } finally {
            setPending(false);
        }
    }

    const field = "w-full rounded-lg border border-border bg-surface px-3 py-2";
    const occurredAtDefault = initialReport
        ? new Date(initialReport.occurredAt).toISOString().slice(0, 16)
        : "";
    let reportTypeOptions;
    if (initialReport?.type === "MISSING") {
        reportTypeOptions = (
            <option value="MISSING">Missing pet</option>
        );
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

    return (
        <section className="space-y-6">
            <h1 className="text-3xl font-bold">
                {updatesOnly
                    ? "Create a sighting or in-care update"
                    : initialReport
                      ? "Edit report"
                      : "Create a report"}
            </h1>
            <form onSubmit={submitReport} className="max-w-3xl space-y-5">
                <fieldset disabled={pending} className="space-y-5">
                    <label className="block">
                        <span className="font-semibold">Report type</span>
                        <select name="type" className={field} value={type}
                            onChange={(event) => setType(event.target.value as ReportType)}>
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
                        <span className="font-semibold">Public description</span>
                        <textarea
                            name="description"
                            required
                            defaultValue={initialReport?.description}
                            className={field}
                        />
                    </label>
                    <label className="block">
                        <span className="font-semibold">Identifying characteristics</span>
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
                        <span className="font-semibold">{type === "MISSING" ? "Last seen" : "Observed"} date and time</span>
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
                            <ul>{issues.map((issue, index) => (
                                <li key={`${issue.field}-${index}`}>{issue.field}: {issue.message}</li>
                            ))}</ul>
                        )}
                    </div>
                )}
                <div className="flex gap-4">
                    <button type="submit" disabled={pending}
                        className="rounded-lg bg-brand px-4 py-2 text-white disabled:opacity-60">
                        {pending
                            ? initialReport
                                ? "Saving…"
                                : updatesOnly
                                  ? "Creating update…"
                                  : "Creating…"
                            : initialReport
                              ? "Save changes"
                              : updatesOnly
                                ? "Create update"
                              : "Create report"}
                    </button>
                    <Link
                        href={
                            initialReport
                                ? `/reports/${initialReport.id}`
                                : "/dashboard"
                        }
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </section>
    );
}
