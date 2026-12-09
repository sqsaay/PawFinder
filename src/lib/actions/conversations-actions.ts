"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAccount } from "@/lib/auth/access";
import {
    getAllConversations,
    getConversationById,
    createConversation,
} from "@/lib/db/models/conversations-models";
import {
    getAllMessages,
    createMessage,
} from "@/lib/db/models/messages-models";
import { validateNewData } from "@/lib/utils/validate";

// Retrieve conversations for the current authenticated account.
// Example use is in an inbox page to retrieve conversations for the current authenticated account.
export async function getConversationsAction() {
    try {
        const current = await getCurrentAccount();
        if (!current) return [];
        return await getAllConversations(current.id);
    } catch (error) {
        console.error("Failed to retrieve conversations action:", error);
        throw error;
    }
}

// Retrieve a conversation by ID for the current authenticated account.
// Example use is in an inbox page to retrieve a conversation by ID for the current authenticated account.
export async function getConversationAction(conversationId: number) {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        return await getConversationById(conversationId, current.id);
    } catch (error) {
        console.error("Failed to retrieve conversation action:", error);
        return null;
    }
}

// Create a conversation for the current authenticated account.
// Example use is in a report detail page to create a conversation for the current authenticated account.
export async function createConversationAction(reportId: number) {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        const parsed = validateNewData("conversation", { reportId });
        if (!parsed.success) return null;
        const conversation = await createConversation(
            parsed.data.reportId,
            current.id,
        );
        if (conversation) {
            revalidatePath("/inbox");
            revalidatePath(`/inbox/${conversation.id}`);
        }
        return conversation;
    } catch (error) {
        console.error("Failed to create conversation action:", error);
        try {
            const current = await getCurrentAccount();
            if (current) {
                const conversations = await getAllConversations(current.id);
                const existing = conversations.find(
                    (conversation) => conversation.reportId === reportId,
                );
                if (existing) return existing;
            }
        } catch (lookupError) {
            console.error("Failed duplicate conversation lookup:", lookupError);
        }
        return null;
    }
}

// Retrieve messages for a conversation for the current authenticated account.
// Example use is in a conversation detail page to retrieve messages for a conversation for the current authenticated account.
export async function getConversationMessagesAction(
    conversationId: number,
) {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        return await getAllMessages(conversationId, current.id);
    } catch (error) {
        console.error("Failed to retrieve conversation messages action:", error);
        return null;
    }
}

// Send a message in a conversation for the current authenticated account.
// Example use is in a conversation detail page to send a message in a conversation for the current authenticated account.
export async function sendConversationMessageAction(
    conversationId: number,
    body: string,
) {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        const parsed = validateNewData("message", { body });
        if (!parsed.success) return null;
        const message = await createMessage(
            conversationId,
            current.id,
            parsed.data,
        );
        if (message) {
            revalidatePath(`/inbox/${conversationId}`);
            revalidatePath("/inbox");
        }
        return message;
    } catch (error) {
        console.error("Failed to send conversation message action:", error);
        return null;
    }
}
