import type { Metadata } from "next";
import ConversationList from "@/components/messaging/ConversationList";
import SectionLoading from "@/components/ui/SectionLoading";
import { Suspense } from "react";

export const metadata: Metadata = {
    title: "Inbox | PawFinder",
    description: "View your conversations about pet reports.",
    robots: { index: false, follow: false },
};

export default function InboxPage() {
    return (
        <section aria-labelledby="inbox-title" className="space-y-6">
            <header className="space-y-2">
                <p className="paw-eyebrow">Messages</p>
                <h1 id="inbox-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Inbox
                </h1>
            </header>
            <Suspense fallback={<SectionLoading label="Loading inbox..." />}>
                <ConversationList />
            </Suspense>
        </section>
    );
}
