import { notFound } from "next/navigation";
import { Suspense } from "react";
import ConversationList from "@/components/messaging/ConversationList";
import { parseId } from "@/lib/utils/helpers";
import type { ConversationPageProps } from "@/lib/db/interfaces/conversations";

export const instant = false;

export default async function ConversationPage({ params }: ConversationPageProps) {
    const { conversationId } = await params;
    const id = parseId(conversationId);

    if (id === null) notFound();
    return (
        <Suspense fallback={<p role="status">Loading conversation…</p>}>
            <ConversationList activeId={id} />
        </Suspense>
    );
}
