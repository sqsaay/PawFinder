import { getDatabase } from "@/lib/db/client";
import {
    existingReportSchema,
    newReportSchema,
} from "@/lib/db/models/schemas/reports-schemas";
import type { ExistingReport, NewReportInput } from "@/types/reports-types";

// Report Limit Per Page
export const ITEMS_PER_PAGE = 6;

// GET PAGINATED reports
export async function getPaginatedReports(
    query = "",
    page = 1,
    limit = ITEMS_PER_PAGE,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report"
        WHERE position(lower(${query}) in lower(concat_ws(' ', type::text, casestatus, species, description, city, identifyingcharacteristics, petname))) > 0
        ORDER BY occurredat DESC, id DESC
        LIMIT ${limit} OFFSET ${(page - 1) * limit}
    `;
    return existingReportSchema.array().parse(rows);
}

// GET ALLreports COUNT
export async function getReportsCount(query = ""): Promise<number> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT count(*)::integer AS count FROM "Report"
        WHERE position(lower(${query}) in lower(concat_ws(' ', type::text, casestatus, species, description, city, identifyingcharacteristics, petname))) > 0
    `;
    return Number(rows[0].count);
}

// GET report BY ID
export async function getReportById(
    id: number,
): Promise<ExistingReport | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report" WHERE id = ${id}
    `;
    if (!rows[0]) return null;
    return existingReportSchema.parse(rows[0]);
}

// CREATE report
export async function createReport(
    authorId: number,
    report: NewReportInput,
): Promise<ExistingReport> {
    report = newReportSchema.parse(report);
    const sql = getDatabase();
    const rows = await sql`
        INSERT INTO "Report" (authorid, type, casestatus, species, petname, description,
            identifyingcharacteristics, occurredat, latitude, longitude, city)
        VALUES (${authorId}, ${report.type}, ${report.caseStatus}, ${report.species}, ${report.petName},
            ${report.description}, ${report.identifyingCharacteristics}, ${report.occurredAt},
            ${report.latitude}, ${report.longitude}, ${report.city})
        RETURNING id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
    `;
    return existingReportSchema.parse(rows[0]);
}

// UPDATE report BY ID
export async function updateReportById(
    id: number,
    authorId: number,
    report: NewReportInput,
): Promise<ExistingReport | null> {
    report = newReportSchema.parse(report);
    const sql = getDatabase();
    const rows = await sql`
        UPDATE "Report" SET type = ${report.type}, casestatus = ${report.caseStatus},
            species = ${report.species}, petname = ${report.petName}, description = ${report.description},
            identifyingcharacteristics = ${report.identifyingCharacteristics}, occurredat = ${report.occurredAt},
            latitude = ${report.latitude}, longitude = ${report.longitude}, city = ${report.city}, updatedat = now()
        WHERE id = ${id} AND authorid = ${authorId}
        RETURNING id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
    `;
    if (!rows[0]) return null;
    return existingReportSchema.parse(rows[0]);
}

// DELETE report
export async function deleteReportById(
    id: number,
    authorId: number,
): Promise<boolean> {
    const sql = getDatabase();
    const rows =
        await sql`DELETE FROM "Report" WHERE id = ${id} AND authorid = ${authorId} RETURNING id`;
    return rows.length > 0;
}

// GET reports BY AUTHOR
export async function getReportsByAuthor(
    authorId: number,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report" WHERE authorid = ${authorId} ORDER BY createdat DESC, id DESC
    `;
    return existingReportSchema.array().parse(rows);
}
