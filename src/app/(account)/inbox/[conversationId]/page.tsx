import { notFound } from "next/navigation";
import { Suspense } from "react";
import ConversationList from "@/components/messaging/ConversationList";
import { parseId } from "@/lib/utils/helpers";

type ConversationPageProps = {
    params: Promise<{ conversationId: string }>;
};

async function ConversationContent({ params }: ConversationPageProps) {
    const { conversationId } = await params;
    const id = parseId(conversationId);

    if (id === null) notFound();
    return <ConversationList activeId={id} />;
}

export default function ConversationPage({ params }: ConversationPageProps) {
    return (
        <Suspense fallback={<p role="status">Loading conversation…</p>}>
            <ConversationContent params={params} />
        </Suspense>
    );
}
