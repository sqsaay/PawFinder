"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    createConversationAction,
    getConversationAction,
    getConversationsAction,
} from "@/lib/actions/conversations-actions";

export default function ContactReporter({
    reportId,
    signedIn,
}: {
    reportId: number;
    signedIn: boolean;
}) {
    const router = useRouter();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function openConversation() {
        setPending(true);
        setError("");
        try {
            let conversation = await createConversationAction(reportId);
            if (!conversation) {
                const conversations = await getConversationsAction();
                const existing = conversations.find(
                    (item) => item.reportId === reportId,
                );
                if (existing) conversation = existing;
            }
            if (conversation) {
                const verified = await getConversationAction(conversation.id);
                if (!verified) {
                    setError("Could not open a conversation.");
                    return;
                }
                router.push(`/inbox/${conversation.id}`);
                return;
            }
            setError("Could not open a conversation.");
        } catch {
            setError("Could not open a conversation. Try again.");
        } finally {
            setPending(false);
        }
    }

    let buttonLabel = "Contact reporter privately";
    if (pending) buttonLabel = "Opening conversation…";

    if (!signedIn) {
        return (
            <div className="mt-4">
                <Link
                    href="/login"
                    className="inline-flex min-h-11 items-center rounded-lg border border-brand px-4 text-brand"
                >
                    Sign in to contact reporter
                </Link>
            </div>
        );
    }

    return (
        <div className="mt-4">
            <button
                type="button"
                onClick={openConversation}
                disabled={pending}
                className="inline-flex min-h-11 items-center rounded-lg border border-brand px-4 text-brand disabled:opacity-60"
            >
                {buttonLabel}
            </button>
            {error && (
                <p role="alert" className="mt-2 text-sm">
                    {error}
                </p>
            )}
        </div>
    );
}
