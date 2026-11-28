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
        SELECT id, report_id AS "reportId", storage_key AS "storageKey",
            alt_text AS "altText", sort_order AS "sortOrder", created_at AS "createdAt"
        FROM photos WHERE report_id = ${reportId} ORDER BY sort_order, id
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
        INSERT INTO photos (report_id, storage_key, alt_text, sort_order)
        SELECT id, ${photo.storageKey}, ${photo.altText}, ${photo.sortOrder}
        FROM reports WHERE id = ${reportId} AND author_id = ${authorId}
        RETURNING id, report_id AS "reportId", storage_key AS "storageKey",
            alt_text AS "altText", sort_order AS "sortOrder", created_at AS "createdAt"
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
        DELETE FROM photos USING reports
        WHERE photos.id = ${id} AND photos.report_id = ${reportId}
            AND reports.id = photos.report_id AND reports.author_id = ${authorId}
        RETURNING photos.id
    `;
    return rows.length > 0;
}
