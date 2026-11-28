import { getDatabase } from "@/lib/db/client";
import {
    existingMessageSchema,
    newMessageSchema,
} from "@/lib/db/models/schemas/messages-schemas";
import type { ExistingMessage, NewMessageInput } from "@/types/messages-types";

// GET ALL messages
export async function getAllMessages(
    conversationId: number,
    accountId: number,
): Promise<ExistingMessage[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT m.id, m.conversation_id AS "conversationId", m.sender_id AS "senderId",
            m.body, m.sent_at AS "sentAt", m.read_at AS "readAt"
        FROM messages m JOIN conversations c ON c.id = m.conversation_id
        WHERE c.id = ${conversationId} AND (c.initiator_id = ${accountId} OR c.author_id = ${accountId})
        ORDER BY m.sent_at, m.id
    `;
    return existingMessageSchema.array().parse(rows);
}

// CREATE message
export async function createMessage(
    conversationId: number,
    senderId: number,
    message: NewMessageInput,
): Promise<ExistingMessage | null> {
    message = newMessageSchema.parse(message);
    const sql = getDatabase();
    const rows = await sql`
        INSERT INTO messages (conversation_id, sender_id, body)
        SELECT id, ${senderId}, ${message.body} FROM conversations
        WHERE id = ${conversationId} AND (initiator_id = ${senderId} OR author_id = ${senderId})
        RETURNING id, conversation_id AS "conversationId", sender_id AS "senderId",
            body, sent_at AS "sentAt", read_at AS "readAt"
    `;
    if (!rows[0]) return null;
    return existingMessageSchema.parse(rows[0]);
}

// UPDATE message BY ID
export async function updateMessageById(
    messageId: number,
    accountId: number,
): Promise<ExistingMessage | null> {
    const sql = getDatabase();
    const rows = await sql`
        UPDATE messages AS m SET read_at = COALESCE(m.read_at, now())
        FROM conversations c
        WHERE m.id = ${messageId} AND c.id = m.conversation_id
            AND (c.initiator_id = ${accountId} OR c.author_id = ${accountId})
            AND m.sender_id <> ${accountId}
        RETURNING m.id, m.conversation_id AS "conversationId", m.sender_id AS "senderId",
            m.body, m.sent_at AS "sentAt", m.read_at AS "readAt"
    `;
    if (!rows[0]) return null;
    return existingMessageSchema.parse(rows[0]);
}
