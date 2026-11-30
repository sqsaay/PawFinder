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
        SELECT id, report_id AS "reportId", initiator_id AS "initiatorId",
            author_id AS "authorId", created_at AS "createdAt"
        FROM conversations WHERE initiator_id = ${accountId} OR author_id = ${accountId}
        ORDER BY created_at DESC, id DESC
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
        SELECT id, report_id AS "reportId", initiator_id AS "initiatorId",
            author_id AS "authorId", created_at AS "createdAt"
        FROM conversations WHERE id = ${id}
            AND (initiator_id = ${accountId} OR author_id = ${accountId})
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
        INSERT INTO conversations (report_id, initiator_id, author_id)
        SELECT id, ${initiatorId}, author_id FROM reports
        WHERE id = ${reportId} AND author_id <> ${initiatorId}
        RETURNING id, report_id AS "reportId", initiator_id AS "initiatorId",
            author_id AS "authorId", created_at AS "createdAt"
    `;
    if (!rows[0]) return null;
    return existingConversationSchema.parse(rows[0]);
}
