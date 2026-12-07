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
        SELECT m.id, m.conversationid AS "conversationId", m.senderid AS "senderId",
            m.body, m.sentat AS "sentAt", m.readat AS "readAt", m."read"
        FROM "Message" AS m JOIN "Conversation" AS c ON c.id = m.conversationid
        WHERE c.id = ${conversationId} AND (c.initiatorid = ${accountId} OR c.authorid = ${accountId})
        ORDER BY m.sentat, m.id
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
        INSERT INTO "Message" (conversationid, senderid, body, "read")
        SELECT id, ${senderId}, ${message.body}, false FROM "Conversation"
        WHERE id = ${conversationId} AND (initiatorid = ${senderId} OR authorid = ${senderId})
        RETURNING id, conversationid AS "conversationId", senderid AS "senderId",
            body, sentat AS "sentAt", readat AS "readAt", "read"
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
        UPDATE "Message" AS m
        SET "read" = true, readat = COALESCE(m.readat, now())
        FROM "Conversation" AS c
        WHERE m.id = ${messageId} AND c.id = m.conversationid
            AND (c.initiatorid = ${accountId} OR c.authorid = ${accountId})
            AND m.senderid <> ${accountId}
        RETURNING m.id, m.conversationid AS "conversationId", m.senderid AS "senderId",
            m.body, m.sentat AS "sentAt", m.readat AS "readAt", m."read"
    `;
    if (!rows[0]) return null;
    return existingMessageSchema.parse(rows[0]);
}
