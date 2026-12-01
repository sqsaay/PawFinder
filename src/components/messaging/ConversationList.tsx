"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ApiResponse } from "@/types/api-responses-types";
import type { ExistingConversation } from "@/types/conversations-types";

type InboxState =
    | { status: "loading" | "signed-out" | "unavailable" | "error" }
    | { status: "ready"; conversations: ExistingConversation[] };

const dateFormat = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
});

export default function ConversationList() {
    const [inbox, setInbox] = useState<InboxState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadConversations() {
            let result: InboxState;
            try {
                const response = await fetch("/api/conversations", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    result = { status: "signed-out" };
                } else if (response.status === 503) {
                    result = { status: "unavailable" };
                } else if (response.ok) {
                    const payload: ApiResponse<ExistingConversation[]> =
                        await response.json();
                    result = Array.isArray(payload.data)
                        ? { status: "ready", conversations: payload.data }
                        : { status: "error" };
                } else {
                    result = { status: "error" };
                }
            } catch {
                result = { status: "error" };
            }

            if (!controller.signal.aborted) setInbox(result);
        }

        void loadConversations();
        return () => controller.abort();
    }, [attempt]);

    const panelClass = "rounded-xl border border-border bg-surface p-4 sm:p-5";
    const actionClass =
        "inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-brand underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

    if (inbox.status === "loading") {
        return (
            <p role="status" className="text-muted">
                Loading conversations…
            </p>
        );
    }

    if (inbox.status === "signed-out") {
        return (
            <div className={panelClass}>
                <p role="status">Sign in to view your private conversations.</p>
                <Link href="/login" className={actionClass}>
                    Sign in
                </Link>
            </div>
        );
    }

    if (inbox.status === "unavailable" || inbox.status === "error") {
        return (
            <div className={panelClass}>
                <p role="status">
                    {inbox.status === "unavailable"
                        ? "Messaging is temporarily unavailable."
                        : "We couldn't load your conversations."}
                </p>
                <button
                    type="button"
                    className={actionClass}
                    onClick={() => {
                        setInbox({ status: "loading" });
                        setAttempt((previous) => previous + 1);
                    }}
                >
                    Try again
                </button>
            </div>
        );
    }

    if (inbox.status === "ready" && inbox.conversations.length > 0) {
        return (
            <ul aria-label="Conversations" className="space-y-3">
                {inbox.conversations.map((conversation) => (
                    <li key={conversation.id}>
                        <Link
                            href={`/inbox/${conversation.id}`}
                            className={`${panelClass} block hover:bg-background focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2`}
                        >
                            <span className="block font-semibold">
                                Report #{conversation.reportId}
                            </span>
                            <time
                                dateTime={conversation.createdAt}
                                className="text-sm text-muted"
                            >
                                {dateFormat.format(
                                    new Date(conversation.createdAt),
                                )}
                            </time>
                        </Link>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <div role="status" className={panelClass}>
            <p className="font-semibold">No conversations yet</p>
            <p className="mt-1 text-sm text-muted">
                Your conversations will appear here.
            </p>
        </div>
    );
}
