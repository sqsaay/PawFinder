"use server";

import { getAllConversations } from "@/lib/db/models/conversations-models";

export async function getConversationsAction(accountId: number) {
    return getAllConversations(accountId);
}
