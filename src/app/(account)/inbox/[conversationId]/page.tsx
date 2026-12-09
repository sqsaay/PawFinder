import type { Metadata } from "next";
import { Suspense } from "react";
import ConversationSection from "@/components/messaging/ConversationSection";
import SectionLoading from "@/components/ui/SectionLoading";
import type { ConversationPageProps } from "@/lib/db/interfaces/conversations";

export const metadata: Metadata = {
    title: "Conversation | PawFinder",
    description: "View and reply to a conversation about a pet report.",
    robots: { index: false, follow: false },
};

export const instant = false;

export default function ConversationPage({ params }: ConversationPageProps) {
    return (
        <section aria-labelledby="conversation-title" className="space-y-6">
            <header className="space-y-2">
                <p className="paw-eyebrow">Messages</p>
                <h1 id="conversation-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Conversation
                </h1>
            </header>
            <Suspense fallback={<SectionLoading label="Loading conversation..." />}>
                <ConversationSection params={params} />
            </Suspense>
        </section>
    );
}
