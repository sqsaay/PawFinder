"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ApiResponse } from "@/types/api-responses-types";
import type { InboxConversation } from "@/types/conversations-types";
import MessageThread from "./MessageThread";

type InboxState =
    | { status: "loading" | "signed-out" | "unavailable" | "error" }
    | { status: "ready"; conversations: InboxConversation[] };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const focus = "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

export default function ConversationList({ activeId }: { activeId?: number }) {
    const [inbox, setInbox] = useState<InboxState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadConversations() {
            let next: InboxState = { status: "error" };
            try {
                const response = await fetch("/api/conversations", {
                    cache: "no-store",
                    signal: controller.signal,
                });
                if (response.status === 401) next = { status: "signed-out" };
                else if (response.status === 503) next = { status: "unavailable" };
                else if (response.ok) {
                    const payload: ApiResponse<InboxConversation[]> = await response.json();
                    if (Array.isArray(payload.data)) {
                        next = { status: "ready", conversations: payload.data };
                    }
                }
            } catch {
                // Leave the error state in place if the network request fails.
            }
            if (!controller.signal.aborted) setInbox(next);
        }

        void loadConversations();
        return () => controller.abort();
    }, [attempt]);

    const conversations = inbox.status === "ready" ? inbox.conversations : [];
    const active = conversations.find((item) => item.id === activeId);
    const selected = activeId !== undefined;

    function retry() {
        setInbox({ status: "loading" });
        setAttempt((previous) => previous + 1);
    }

    const feedback = (
        <div className="space-y-2 px-4 py-5 text-sm text-muted">
            {inbox.status === "loading" && <p role="status">Loading conversations…</p>}
            {inbox.status === "ready" && conversations.length === 0 && (
                <p role="status">No conversations yet.</p>
            )}
            {inbox.status === "signed-out" && (
                <Link href="/login" className={`font-semibold text-brand underline ${focus}`}>
                    Sign in to view your conversations
                </Link>
            )}
            {(inbox.status === "unavailable" || inbox.status === "error") && (
                <>
                    <p role="status">{inbox.status === "unavailable"
                        ? "Messaging is temporarily unavailable."
                        : "We couldn't load your conversations."}</p>
                    <button type="button" onClick={retry} className={`min-h-11 font-semibold text-brand underline ${focus}`}>
                        Try again
                    </button>
                </>
            )}
        </div>
    );

    return (
        <section className="min-h-[65vh] overflow-hidden rounded-2xl border border-border bg-surface shadow-sm md:grid md:grid-cols-[minmax(13rem,18rem)_minmax(0,1fr)]">
            <aside aria-label="Inbox" className={`${selected ? "hidden md:block" : ""} md:border-r md:border-border`}>
                <h1 className="border-b border-border px-5 py-4 text-xl font-bold">Inbox</h1>
                {conversations.length > 0 ? (
                    <ul aria-label="Conversations" className="max-h-[65vh] divide-y divide-border overflow-y-auto p-2">
                        {conversations.map((conversation) => (
                            <li key={conversation.id}>
                                <Link
                                    href={`/inbox/${conversation.id}`}
                                    aria-current={conversation.id === activeId ? "page" : undefined}
                                    className={`block rounded-xl px-4 py-3 hover:bg-background ${focus} ${conversation.id === activeId ? "bg-teal-50 text-teal-950" : ""}`}
                                >
                                    <span className="block truncate font-semibold">{conversation.participantName}</span>
                                    <span className="mt-0.5 block truncate text-sm text-muted">
                                        {conversation.reportName || `Report #${conversation.reportId}`}
                                    </span>
                                    <time className="mt-1 block text-xs text-muted" dateTime={conversation.createdAt}>
                                        {dateFormat.format(new Date(conversation.createdAt))}
                                    </time>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : feedback}
            </aside>
            <div className={`${selected ? "flex" : "hidden md:flex"} min-w-0 flex-col`}>
                {!selected ? (
                    <p className="m-auto px-6 py-10 text-center text-sm text-muted">Choose a conversation to read or reply.</p>
                ) : (
                    <>
                        <header className="space-y-1 border-b border-border px-4 py-3 sm:px-6">
                            <Link href="/inbox" className={`inline-flex min-h-11 items-center text-sm font-semibold text-brand md:hidden ${focus}`}>
                                ← Back to inbox
                            </Link>
                            <h2 className="break-words text-lg font-bold">{active?.participantName ?? "Conversation"}</h2>
                            {active && (
                                <Link href={`/reports/${active.reportId}`} className={`inline-block text-sm text-brand underline ${focus}`}>
                                    {active.reportName || `Report #${active.reportId}`}
                                </Link>
                            )}
                        </header>
                        {active ? (
                            <MessageThread key={active.id} conversation={active} />
                        ) : inbox.status === "ready" ? (
                            <p role="status" className="p-5 text-sm text-muted">This conversation is unavailable or you do not have access.</p>
                        ) : feedback}
                    </>
                )}
            </div>
        </section>
    );
}
