"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ApiResponse } from "@/lib/db/interfaces/api-responses";
import type { ExistingConversation } from "@/lib/db/interfaces/conversations";

export default function ContactReporter({ reportId }: { reportId: number }) {
    const router = useRouter();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function openConversation() {
        setPending(true);
        setError("");
        try {
            const response = await fetch("/api/conversations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reportId }),
            });
            if (response.status === 401) {
                router.push("/login");
                return;
            }
            if (response.status === 409) {
                const list = await fetch("/api/conversations", { cache: "no-store" });
                if (list.ok) {
                    const payload: ApiResponse<ExistingConversation[]> = await list.json();
                    const existing = payload.data?.find(
                        (conversation) => conversation.reportId === reportId,
                    );
                    if (existing) {
                        router.push(`/inbox/${existing.id}`);
                        return;
                    }
                }
            }
            const payload: ApiResponse<ExistingConversation> = await response.json();
            if (response.ok && payload.data) {
                router.push(`/inbox/${payload.data.id}`);
                return;
            }
            setError(payload.errors?.[0]?.message ?? "Could not open a conversation.");
        } catch {
            setError("Could not open a conversation. Try again.");
        } finally {
            setPending(false);
        }
    }

    let buttonLabel = "Contact reporter privately";
    if (pending) buttonLabel = "Opening conversation…";

    return (
        <div className="mt-4">
            <button type="button" onClick={openConversation} disabled={pending}
                className="inline-flex min-h-11 items-center rounded-lg border border-brand px-4 text-brand disabled:opacity-60">
                {buttonLabel}
            </button>
            {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
        </div>
    );
}
