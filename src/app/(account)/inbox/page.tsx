import type { Metadata } from "next";
import ConversationList from "@/components/messaging/ConversationList";
import SectionLoading from "@/components/ui/SectionLoading";
import { BuddyPillHeading } from "@/components/branding/CardChrome";
import { Suspense } from "react";

export const metadata: Metadata = {
    title: "Inbox | PawFinder",
    description: "View your conversations about pet reports.",
    robots: { index: false, follow: false },
};

export default function InboxPage() {
    return (
        <section aria-labelledby="inbox-title" className="space-y-8">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">
                    <span id="inbox-title">inbox</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    private conversations with report authors and responders.
                </p>
            </header>
            <Suspense fallback={<SectionLoading label="Loading inbox..." />}>
                <ConversationList />
            </Suspense>
        </section>
    );
}
