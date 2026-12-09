"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { InboxConversation } from "@/lib/db/interfaces/conversations";
import type { ConversationInboxState } from "@/lib/db/types/conversations-types";
import type { ReactNode } from "react";
import { getConversationsAction } from "@/lib/actions/conversations-actions";
import MessageThread from "./MessageThread";
import SectionLoading from "@/components/ui/SectionLoading";
import { ScarfDogPrompt } from "@/components/branding/BuddyMascots";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const focus =
    "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

export default function ConversationList({ activeId }: { activeId?: number }) {
    const [inbox, setInbox] = useState<ConversationInboxState>({
        status: "loading",
    });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadConversations() {
            let next: ConversationInboxState = { status: "error" };
            try {
                const conversations = await getConversationsAction();
                next = { status: "ready", conversations };
            } catch {
                // Leave the error state in place if the network request fails.
            }
            if (!controller.signal.aborted) setInbox(next);
        }

        void loadConversations();
        return () => controller.abort();
    }, [attempt]);

    let conversations: InboxConversation[] = [];
    if (inbox.status === "ready" && inbox.conversations) {
        conversations = inbox.conversations;
    }
    const active = conversations.find((item) => item.id === activeId);
    let selected = false;
    if (activeId !== undefined) selected = true;

    function retry() {
        setInbox({ status: "loading" });
        setAttempt((previous) => previous + 1);
    }

    let feedbackStatusText = "We couldn't load your conversations.";
    if (inbox.status === "unavailable") {
        feedbackStatusText = "Messaging is temporarily unavailable.";
    }
    const feedback = (
        <div className="space-y-2 px-4 py-5 text-sm text-muted">
            {inbox.status === "loading" && (
                <SectionLoading label="Loading conversations..." />
            )}
            {inbox.status === "ready" && conversations.length === 0 && (
                <div className="buddy-card-warm flex flex-col items-center gap-3 p-5 text-center">
                    <ScarfDogPrompt className="h-24 w-24" />
                    <div>
                        <p role="status" className="font-bold text-foreground">
                            no messages yet.
                        </p>
                        <p className="mt-1 text-sm leading-6 text-muted">
                            conversations with report authors and responders
                            will show up here.
                        </p>
                    </div>
                </div>
            )}
            {inbox.status === "signed-out" && (
                <Link
                    href="/login"
                    className={`font-semibold text-brand underline ${focus}`}
                >
                    Sign in to view your conversations
                </Link>
            )}
            {(inbox.status === "unavailable" || inbox.status === "error") && (
                <>
                    <p role="status">{feedbackStatusText}</p>
                    <button
                        type="button"
                        onClick={retry}
                        className={`min-h-11 font-semibold text-brand underline ${focus}`}
                    >
                        Try again
                    </button>
                </>
            )}
        </div>
    );

    let conversationAside = feedback;
    if (conversations.length > 0) {
        conversationAside = (
            <ul
                aria-label="Conversations"
                className="max-h-[65vh] divide-y divide-border overflow-y-auto p-2"
            >
                {conversations.map((conversation) => {
                    let ariaCurrent: "page" | undefined = undefined;
                    if (conversation.id === activeId) ariaCurrent = "page";
                    let conversationName = `Report #${conversation.reportId}`;
                    if (conversation.reportName) {
                        conversationName = conversation.reportName;
                    }
                    return (
                        <li key={conversation.id}>
                            <Link
                                href={`/inbox/${conversation.id}`}
                                aria-current={ariaCurrent}
                                className={`block rounded-xl px-4 py-3 hover:bg-background ${focus}`}
                            >
                                <span className="block truncate font-semibold">
                                    {conversation.participantName}
                                </span>
                                <span className="mt-0.5 block truncate text-sm text-muted">
                                    {conversationName}
                                </span>
                                <time
                                    className="mt-1 block text-xs text-muted"
                                    dateTime={conversation.createdAt}
                                >
                                    {dateFormat.format(
                                        new Date(conversation.createdAt),
                                    )}
                                </time>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        );
    }
    let mainPane: ReactNode = (
        <p className="m-auto px-6 py-10 text-center text-sm text-muted">
            Choose a conversation to read or reply.
        </p>
    );
    if (selected) {
        let threadPane: ReactNode = feedback;
        if (active) {
            threadPane = (
                <MessageThread key={active.id} conversation={active} />
            );
        } else if (inbox.status === "ready") {
            threadPane = (
                <p role="status" className="p-5 text-sm text-muted">
                    This conversation is unavailable or you do not have access.
                </p>
            );
        }
        let activeReportLink: ReactNode = null;
        if (active) {
            let activeReportName = `Report #${active.reportId}`;
            if (active.reportName) activeReportName = active.reportName;
            activeReportLink = (
                <Link
                    href={`/reports/${active.reportId}`}
                    className={`inline-block text-sm text-brand underline ${focus}`}
                >
                    {activeReportName}
                </Link>
            );
        }
        let participantName = "Conversation";
        if (active?.participantName) participantName = active.participantName;
        mainPane = (
            <>
                <header className="space-y-1 border-b border-border px-4 py-3 sm:px-6">
                    <Link
                        href="/inbox"
                        className={`inline-flex min-h-11 items-center text-sm font-semibold text-brand md:hidden ${focus}`}
                    >
                        ← Back to inbox
                    </Link>
                    <h2 className="break-words text-lg font-bold">
                        {participantName}
                    </h2>
                    {activeReportLink}
                </header>
                {threadPane}
            </>
        );
    }

    return (
        <section className="buddy-card min-h-[65vh] overflow-hidden md:grid md:grid-cols-[minmax(13rem,18rem)_minmax(0,1fr)]">
            <aside
                aria-label="Inbox"
                className={`${selected ? "hidden md:block" : ""} md:border-r md:border-border`}
            >
                <h1 className="border-b border-border px-5 py-4 text-xl font-bold">
                    inbox
                </h1>
                {conversationAside}
            </aside>
            <div
                className={`${selected ? "flex" : "hidden md:flex"} min-w-0 flex-col`}
            >
                {mainPane}
            </div>
        </section>
    );
}
