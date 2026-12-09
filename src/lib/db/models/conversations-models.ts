import { getDatabase } from "@/lib/db/client";
import {
    existingConversationSchema,
    inboxConversationRowSchema,
    newConversationSchema,
} from "@/lib/db/models/schemas/conversations-schemas";
import type { ExistingConversation, InboxConversation } from "@/lib/db/interfaces/conversations";

// GET ALL conversations
export async function getAllConversations(
    accountId: number,
): Promise<InboxConversation[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT c.id, c.reportid AS "reportId", c.initiatorid AS "initiatorId",
            c.authorid AS "authorId", c.createdat AS "createdAt",
            a.displayname AS "participantName", r.petname AS "reportName"
        FROM "Conversation" c
        JOIN "Account" a ON a.id =
            CASE WHEN c.initiatorid = ${accountId} THEN c.authorid ELSE c.initiatorid END
        LEFT JOIN "Report" r ON r.id = c.reportid
        WHERE c.initiatorid = ${accountId} OR c.authorid = ${accountId}
        ORDER BY c.createdat DESC, c.id DESC
    `;
    return inboxConversationRowSchema.array().parse(rows).map((row) => ({
        ...row,
        viewerId: accountId,
    }));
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
