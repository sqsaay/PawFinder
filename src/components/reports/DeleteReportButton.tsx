"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteReportAction } from "@/lib/actions/reports-actions";

export default function DeleteReportButton({
    reportId,
}: {
    reportId: number;
}) {
    const router = useRouter();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function deleteReport() {
        if (!window.confirm("Delete this report permanently?")) return;

        setPending(true);
        setError("");

        try {
            const deleted = await deleteReportAction(reportId);
            if (!deleted) {
                setError("Could not delete this report.");
                return;
            }
            router.push("/reports");
            router.refresh();
        } catch {
            setError("Could not delete this report.");
        } finally {
            setPending(false);
        }
    }

    let buttonLabel = "Delete report";
    if (pending) buttonLabel = "Deleting…";

    return (
        <div className="flex min-w-0 flex-col items-stretch space-y-2 sm:items-start">
            <button
                type="button"
                onClick={deleteReport}
                disabled={pending}
                className="paw-button-secondary w-full border-alert text-alert focus-visible:ring-2 focus-visible:ring-alert focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
                {buttonLabel}
            </button>
            {error && (
                <p role="alert" className="text-sm text-alert">
                    {error}
                </p>
            )}
        </div>
    );
}
