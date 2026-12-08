"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ApiResponse } from "@/lib/db/interfaces/api-responses";
import type { ExistingReport } from "@/lib/db/interfaces/reports";

export default function ResolveReportButton({
    report,
    label,
}: {
    report: ExistingReport;
    label?: string;
}) {
    const router = useRouter();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function resolveReport() {
        setPending(true);
        setError("");

        try {
            const response = await fetch(`/api/reports/${report.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: report.type,
                    caseStatus: "RESOLVED",
                    originReportId: report.originReportId,
                    species: report.species,
                    petName: report.petName,
                    description: report.description,
                    identifyingCharacteristics:
                        report.identifyingCharacteristics,
                    occurredAt: report.occurredAt,
                    latitude: report.latitude,
                    longitude: report.longitude,
                    city: report.city,
                }),
            });
            const result: ApiResponse<ExistingReport> = await response.json();

            if (!response.ok || !result.data) {
                setError(
                    result.errors?.[0]?.message ??
                        "Could not mark this report as resolved.",
                );
                return;
            }
            router.refresh();
        } catch {
            setError("Could not mark this report as resolved.");
        } finally {
            setPending(false);
        }
    }

    let actionLabel = label ?? "Mark report resolved";
    if (pending) actionLabel = "Resolving…";

    return (
        <div className="flex min-w-0 flex-col items-stretch space-y-2 sm:items-start">
            <button
                type="button"
                onClick={resolveReport}
                disabled={pending}
                className="paw-button-secondary w-full whitespace-nowrap focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
                {actionLabel}
            </button>
            {error && (
                <p role="alert" className="text-sm text-alert">
                    {error}
                </p>
            )}
        </div>
    );
}
