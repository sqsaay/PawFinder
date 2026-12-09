import { notFound } from "next/navigation";
import { parseId } from "@/lib/utils/helpers";
import type { ConversationPageProps } from "@/lib/db/interfaces/conversations";
import ConversationList from "./ConversationList";

export default async function ConversationSection({
    params,
}: ConversationPageProps) {
    const { conversationId } = await params;
    const id = parseId(conversationId);
    if (id === null) notFound();

    return <ConversationList activeId={id} />;
}
