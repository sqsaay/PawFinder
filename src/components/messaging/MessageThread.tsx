"use client";

import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";
import type { ApiResponse } from "@/types/api-responses-types";
import type { ExistingMessage } from "@/types/messages-types";

type ThreadProblem = "signed-out" | "not-found" | "unavailable" | "error";
type ThreadState =
    | { status: "loading" }
    | { status: "blocked"; reason: ThreadProblem }
    | { status: "ready"; messages: ExistingMessage[] };

const problemMessages: Record<ThreadProblem, string> = {
    "signed-out": "Sign in to view this conversation.",
    "not-found": "This conversation is unavailable or you do not have access.",
    unavailable: "Messaging is temporarily unavailable.",
    error: "We couldn't load this conversation.",
};

const dateFormat = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
});

function getProblem(status: number): ThreadProblem | null {
    if (status === 401) return "signed-out";
    if (status === 403 || status === 404) return "not-found";
    if (status === 503) return "unavailable";
    return null;
}

export default function MessageThread({
    conversationId,
}: {
    conversationId: number;
}) {
    const endpoint = `/api/conversations/${conversationId}/messages`;
    const composerId = useId();
    const [thread, setThread] = useState<ThreadState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);
    const [draft, setDraft] = useState("");
    const [sending, setSending] = useState(false);
    const [sendError, setSendError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadMessages() {
            let next: ThreadState = { status: "blocked", reason: "error" };
            try {
                const response = await fetch(endpoint, {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.ok) {
                    const payload: ApiResponse<ExistingMessage[]> =
                        await response.json();
                    if (Array.isArray(payload.data)) {
                        next = { status: "ready", messages: payload.data };
                    }
                } else {
                    next = {
                        status: "blocked",
                        reason: getProblem(response.status) ?? "error",
                    };
                }
            } catch {
                // Keep the load error state unless this request was canceled.
            }

            if (!controller.signal.aborted) setThread(next);
        }

        void loadMessages();
        return () => controller.abort();
    }, [endpoint, attempt]);

    async function sendMessage(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const body = draft.trim();
        if (thread.status !== "ready" || !body || sending) return;

        setSending(true);
        setSendError("");

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ body }),
            });

            if (!response.ok) {
                const reason = getProblem(response.status);
                if (reason === "signed-out" || reason === "not-found") {
                    setThread({ status: "blocked", reason });
                    return;
                }

                setSendError(
                    reason === "unavailable"
                        ? problemMessages.unavailable
                        : "We couldn't send your message. Please try again.",
                );
                return;
            }

            const { data: message }: ApiResponse<ExistingMessage> =
                await response.json();
            if (!message || message.conversationId !== conversationId) {
                setSendError("We couldn't confirm that your message was sent.");
                return;
            }

            setThread((current) => {
                if (current.status !== "ready") return current;
                return {
                    status: "ready",
                    messages: [...current.messages, message],
                };
            });
            setDraft("");
        } catch {
            setSendError("We couldn't confirm that your message was sent.");
        } finally {
            setSending(false);
        }
    }

    if (thread.status === "loading") {
        return (
            <p role="status" className="text-muted">
                Loading messages.
            </p>
        );
    }

    if (thread.status === "blocked") {
        return (
            <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
                <p role="status">{problemMessages[thread.reason]}</p>
                {thread.reason === "signed-out" && (
                    <Link
                        href="/login"
                        className="font-semibold text-brand underline"
                    >
                        Sign in
                    </Link>
                )}
                {(thread.reason === "error" ||
                    thread.reason === "unavailable") && (
                    <button
                        type="button"
                        className="min-h-11 font-semibold text-brand underline"
                        onClick={() => {
                            setThread({ status: "loading" });
                            setAttempt((previous) => previous + 1);
                        }}
                    >
                        Try again
                    </button>
                )}
            </div>
        );
    }

    return (
        <>
            <div className="max-h-96 overflow-y-auto rounded-xl border border-border bg-background p-4">
                {thread.messages.length === 0 ? (
                    <p className="text-muted">
                        No messages in this conversation yet.
                    </p>
                ) : (
                    <ol
                        aria-label="Conversation messages"
                        className="space-y-3"
                    >
                        {thread.messages.map((message) => (
                            <li
                                key={message.id}
                                className="rounded-lg border border-border bg-surface p-3"
                            >
                                <p className="text-sm text-muted">
                                    Member {message.senderId} ·{" "}
                                    <time dateTime={message.sentAt}>
                                        {dateFormat.format(
                                            new Date(message.sentAt),
                                        )}
                                    </time>
                                </p>
                                <p className="mt-1 whitespace-pre-wrap wrap-break-word">
                                    {message.body}
                                </p>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
            <form onSubmit={sendMessage} className="space-y-3">
                <label htmlFor={composerId} className="block font-semibold">
                    Message
                </label>
                <textarea
                    id={composerId}
                    name="body"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    required
                    readOnly={sending}
                    className="min-h-24 w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                />
                <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="min-h-11 rounded-lg bg-brand px-4 py-2.5 font-semibold text-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-60"
                >
                    {sending ? "Sending…" : "Send message"}
                </button>
                {sendError && (
                    <p role="alert" className="text-sm text-muted">
                        {sendError}
                    </p>
                )}
            </form>
        </>
    );
}
