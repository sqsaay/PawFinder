import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MessageThread from "@/components/messaging/MessageThread";
import { parseId } from "@/lib/utils/helpers";

type ConversationPageProps = {
    params: Promise<{ conversationId: string }>;
};

async function ConversationContent({ params }: ConversationPageProps) {
    const { conversationId } = await params;
    const id = parseId(conversationId);

    if (id === null) notFound();

    return <MessageThread key={id} conversationId={id} />;
}

export default function ConversationPage({ params }: ConversationPageProps) {
    return (
        <section
            aria-labelledby="conversation-title"
            className="paw-panel mx-auto w-full max-w-3xl space-y-6 p-5 sm:p-8"
        >
            <header className="space-y-2">
                <Link
                    href="/inbox"
                    className="inline-flex min-h-11 items-center font-semibold text-brand underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-brand"
                >
                    ← Back to inbox
                </Link>
                <h1 id="conversation-title" className="text-2xl font-bold">
                    Conversation
                </h1>
            </header>
            <Suspense fallback={<p role="status">Loading conversation.</p>}>
                <ConversationContent params={params} />
            </Suspense>
        </section>
    );
}
