import { getDatabase } from "@/lib/db/client";
import {
    existingPhotoSchema,
    newPhotoSchema,
} from "@/lib/db/models/schemas/photos-schemas";
import type { ExistingPhoto, NewPhotoInput } from "@/types/photos-types";

// GET photos BY REPORT
export async function getPhotosByReportId(
    reportId: number,
): Promise<ExistingPhoto[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, reportid AS "reportId", storagekey AS "storageKey",
            alttext AS "altText", sortorder AS "sortOrder", createdat AS "createdAt"
        FROM "Photo" WHERE reportid = ${reportId} ORDER BY sortorder, id
    `;
    return existingPhotoSchema.array().parse(rows);
}

// CREATE photo
export async function createPhoto(
    reportId: number,
    authorId: number,
    photo: NewPhotoInput,
): Promise<ExistingPhoto | null> {
    photo = newPhotoSchema.parse(photo);
    const sql = getDatabase();
    const rows = await sql`
        INSERT INTO "Photo" (reportid, storagekey, alttext, sortorder)
        SELECT id, ${photo.storageKey}, ${photo.altText}, ${photo.sortOrder}
        FROM "Report" WHERE id = ${reportId} AND authorid = ${authorId}
        RETURNING id, reportid AS "reportId", storagekey AS "storageKey",
            alttext AS "altText", sortorder AS "sortOrder", createdat AS "createdAt"
    `;
    if (!rows[0]) return null;
    return existingPhotoSchema.parse(rows[0]);
}

// DELETE photo
export async function deletePhotoById(
    id: number,
    reportId: number,
    authorId: number,
): Promise<boolean> {
    const sql = getDatabase();
    const rows = await sql`
        DELETE FROM "Photo" AS p USING "Report" AS r
        WHERE p.id = ${id} AND p.reportid = ${reportId}
            AND r.id = p.reportid AND r.authorid = ${authorId}
        RETURNING p.id
    `;
    return rows.length > 0;
}
