"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import type { InboxConversation } from "@/lib/db/interfaces/conversations";
import type {
    ExistingMessage,
    MessageFormActionState,
} from "@/lib/db/interfaces/messages";
import type {
    ConversationThreadProblem,
    ConversationThreadState,
} from "@/lib/db/types/messages-types";
import { getConversationThreadProblem } from "@/lib/utils/messages-helpers";
import SectionLoading from "@/components/ui/SectionLoading";
import {
    getConversationMessagesAction,
    sendConversationMessageAction,
} from "@/lib/actions/conversations-actions";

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
    const messageList = useRef<HTMLDivElement>(null);
    const composerId = useId();
    const [thread, setThread] = useState<ConversationThreadState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);
    const [draft, setDraft] = useState("");
    const initialSendState: MessageFormActionState = {
        message: "",
        sentMessage: null,
    };
    async function sendMessage(
        previousState: MessageFormActionState,
        formData: FormData,
    ): Promise<MessageFormActionState> {
        const body = String(formData.get("body") ?? "").trim();
        if (thread.status !== "ready" || !body) {
            return {
                ...previousState,
                message: "Write a message before sending.",
            };
        }
        const message = await sendConversationMessageAction(
            conversationId,
            body,
        );
        if (!message) {
            return {
                ...previousState,
                message: "We couldn't send your message. Please try again.",
                sentMessage: null,
            };
        }
        if (message.conversationId !== conversationId) {
            return {
                ...previousState,
                message: "We couldn't confirm that your message was sent.",
                sentMessage: null,
            };
        }
        setDraft("");
        return {
            message: "",
            sentMessage: message,
        };
    }
    const [sendState, sendMessageAction, sending] = useActionState(
        sendMessage,
        initialSendState,
    );

    useEffect(() => {
        const controller = new AbortController();

        async function loadMessages() {
            let next: ConversationThreadState = { status: "blocked", reason: "error" };
            try {
                const messages = await getConversationMessagesAction(
                    conversationId,
                );
                if (messages) {
                    next = { status: "ready", messages };
                }
            } catch {
                // Keep the load error state unless this request was canceled.
            }

            if (!controller.signal.aborted) setThread(next);
        }

        void loadMessages();
        return () => controller.abort();
    }, [conversationId, attempt]);

    useEffect(() => {
        const container = messageList.current;
        if (container) container.scrollTop = container.scrollHeight;
    }, [thread]);

    useEffect(() => {
        const sentMessage = sendState.sentMessage;
        if (sentMessage) {
            setThread((current) => {
                if (current.status !== "ready") return current;
                let currentMessages: ExistingMessage[] = [];
                if (current.messages) currentMessages = current.messages;
                return {
                    status: "ready",
                    messages: [...currentMessages, sentMessage],
                };
            });
        }
    }, [sendState.sentMessage]);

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
            <SectionLoading label="Loading messages..." />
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
            <form action={sendMessageAction} className="flex flex-wrap items-end gap-2 border-t border-border bg-surface px-4 py-3 sm:px-6">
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
                    {sending ? "Sending…" : "Send message"}
                </button>
                {sendState.message && (
                    <p role="alert" className="w-full text-sm text-muted">
                        {sendState.message}
                    </p>
                )}
            </form>
        </>
    );
}
