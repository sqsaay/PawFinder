"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { ApiResponse } from "@/lib/db/interfaces/api-responses";
import type { InboxConversation } from "@/lib/db/interfaces/conversations";
import type {
    ExistingMessage,
} from "@/lib/db/interfaces/messages";
import type {
    ConversationThreadProblem,
    ConversationThreadState,
} from "@/lib/db/types/messages-types";
import { getConversationThreadProblem } from "@/lib/utils/messages-helpers";

const problemMessages: Record<
    "signed-out" | "not-found" | "unavailable" | "error",
    string
> = {
    "signed-out": "Sign in to view this conversation.",
    "not-found": "This conversation is unavailable or you do not have access.",
    unavailable: "Messaging is temporarily unavailable.",
    error: "We couldn't load this conversation.",
};

const dateFormat = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
});


export default function MessageThread({
    conversation,
}: {
    conversation: InboxConversation;
}) {
    const { id: conversationId, viewerId, participantName } = conversation;
    const endpoint = `/api/conversations/${conversationId}/messages`;
    const messageList = useRef<HTMLDivElement>(null);
    const composerId = useId();
    const [thread, setThread] = useState<ConversationThreadState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);
    const [draft, setDraft] = useState("");
    const [sending, setSending] = useState(false);
    const [sendError, setSendError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadMessages() {
            let next: ConversationThreadState = { status: "blocked", reason: "error" };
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
                        reason: getConversationThreadProblem(response.status) ?? "error",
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

    useEffect(() => {
        const container = messageList.current;
        if (container) container.scrollTop = container.scrollHeight;
    }, [thread]);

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
                const reason = getConversationThreadProblem(response.status);
                if (reason === "signed-out" || reason === "not-found") {
                    setThread({ status: "blocked", reason });
                    return;
                }

                let sendErrorText =
                    "We couldn't send your message. Please try again.";
                if (reason === "unavailable") {
                    sendErrorText = problemMessages.unavailable;
                }
                setSendError(sendErrorText);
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
                let currentMessages: ExistingMessage[] = [];
                if (current.messages) currentMessages = current.messages;
                return {
                    status: "ready",
                    messages: [...currentMessages, message],
                };
            });
            setDraft("");
        } catch {
            setSendError("We couldn't confirm that your message was sent.");
        } finally {
            setSending(false);
        }
    }

    let sendLabel = "Send message";
    if (sending) sendLabel = "Sending…";
    let messagesContent = (
        <p className="text-muted">No messages in this conversation yet.</p>
    );
    if (thread.status === "ready" &&
        thread.messages &&
        thread.messages.length > 0) {
        messagesContent = (
            <ol aria-label="Conversation messages" className="space-y-3">
                {thread.messages.map((message) => {
                    let senderLabel = participantName;
                    let alignment = "justify-start";
                    let bubbleStyle =
                        "rounded-bl-sm border-border bg-surface";
                    if (message.senderId === viewerId) {
                        senderLabel = "You";
                        alignment = "justify-end";
                        bubbleStyle =
                            "rounded-br-sm border-teal-200 bg-teal-50 text-teal-950";
                    }
                    return (
                        <li key={message.id} className={`flex ${alignment}`}>
                            <div
                                className={`max-w-[85%] rounded-2xl border px-4 py-2.5 ${bubbleStyle}`}
                            >
                                <p className="text-xs text-muted">
                                    {senderLabel} ·{" "}
                                    <time dateTime={message.sentAt}>
                                        {dateFormat.format(new Date(message.sentAt))}
                                    </time>
                                </p>
                                <p className="mt-1 whitespace-pre-wrap wrap-break-word">
                                    {message.body}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        );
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
                <p role="status">
                    {thread.reason
                        ? problemMessages[thread.reason]
                        : problemMessages.error}
                </p>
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
            <div ref={messageList} className="min-h-72 flex-1 overflow-y-auto bg-background px-4 py-5 sm:px-6 md:max-h-[60vh]">
                {messagesContent}
            </div>
            <form onSubmit={sendMessage} className="flex flex-wrap items-end gap-2 border-t border-border bg-surface px-4 py-3 sm:px-6">
                <label htmlFor={composerId} className="sr-only">Message</label>
                <textarea
                    id={composerId}
                    name="body"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    required
                    readOnly={sending}
                    rows={1}
                    placeholder="Write a message…"
                    className="min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-border bg-surface px-3 py-2 text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                />
                <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="min-h-11 rounded-lg bg-brand px-4 py-2.5 font-semibold text-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-60"
                >
                    {sendLabel}
                </button>
                {sendError && (
                    <p role="alert" className="w-full text-sm text-muted">
                        {sendError}
                    </p>
                )}
            </form>
        </>
    );
}
