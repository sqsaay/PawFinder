import { getDatabase } from "@/lib/db/client";
import {
    existingConversationSchema,
    newConversationSchema,
} from "@/lib/db/models/schemas/conversations-schemas";
import type { ExistingConversation } from "@/types/conversations-types";
// GET ALL conversations
export async function getAllConversations(
    accountId: number,
): Promise<ExistingConversation[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, reportid AS "reportId", initiatorid AS "initiatorId",
            authorid AS "authorId", createdat AS "createdAt"
        FROM "Conversation" WHERE initiatorid = ${accountId} OR authorid = ${accountId}
        ORDER BY createdat DESC, id DESC
    `;
    return existingConversationSchema.array().parse(rows);
}

// GET conversation BY ID
export async function getConversationById(
    id: number,
    accountId: number,
): Promise<ExistingConversation | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, reportid AS "reportId", initiatorid AS "initiatorId",
            authorid AS "authorId", createdat AS "createdAt"
        FROM "Conversation" WHERE id = ${id}
            AND (initiatorid = ${accountId} OR authorid = ${accountId})
    `;
    if (!rows[0]) return null;
    return existingConversationSchema.parse(rows[0]);
}

// CREATE conversation
export async function createConversation(
    reportId: number,
    initiatorId: number,
): Promise<ExistingConversation | null> {
    ({ reportId } = newConversationSchema.parse({ reportId }));
    const sql = getDatabase();
    const rows = await sql`
        INSERT INTO "Conversation" (reportid, initiatorid, authorid)
        SELECT id, ${initiatorId}, authorid FROM "Report"
        WHERE id = ${reportId} AND authorid <> ${initiatorId}
        RETURNING id, reportid AS "reportId", initiatorid AS "initiatorId",
            authorid AS "authorId", createdat AS "createdAt"
    `;
    if (!rows[0]) return null;
    return existingConversationSchema.parse(rows[0]);
}
