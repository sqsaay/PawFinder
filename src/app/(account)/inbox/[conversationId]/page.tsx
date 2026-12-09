import type { Metadata } from "next";
import { Suspense } from "react";
import ConversationSection from "@/components/messaging/ConversationSection";
import SectionLoading from "@/components/ui/SectionLoading";
import type { ConversationPageProps } from "@/lib/db/interfaces/conversations";
import { BuddyPillHeading } from "@/components/branding/CardChrome";

export const metadata: Metadata = {
    title: "Conversation | PawFinder",
    description: "View and reply to a conversation about a pet report.",
    robots: { index: false, follow: false },
};

export const instant = false;

export default function ConversationPage({ params }: ConversationPageProps) {
    return (
        <section aria-labelledby="conversation-title" className="space-y-6">
            <header className="space-y-3 pl-4 sm:pl-6">
                <BuddyPillHeading as="h1">
                    <span id="conversation-title">conversation</span>
                </BuddyPillHeading>
                <p className="max-w-2xl text-base leading-7 text-muted">
                    private messages about your neighborhood reports.
                </p>
            </header>
            <Suspense
                fallback={<SectionLoading label="Loading conversation..." />}
            >
                <ConversationSection params={params} />
            </Suspense>
        </section>
    );
}
