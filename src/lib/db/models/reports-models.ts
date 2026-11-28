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
        SELECT id, author_id AS "authorId", type, case_status AS "caseStatus",
            species, pet_name AS "petName", description,
            identifying_characteristics AS "identifyingCharacteristics",
            occurred_at AS "occurredAt", latitude, longitude, city,
            created_at AS "createdAt", updated_at AS "updatedAt"
        FROM reports
        WHERE position(lower(${query}) in lower(concat_ws(' ', type, case_status, species, description, city, identifying_characteristics, pet_name))) > 0
        ORDER BY occurred_at DESC, id DESC
        LIMIT ${limit} OFFSET ${(page - 1) * limit}
    `;
    return existingReportSchema.array().parse(rows);
}

// GET ALLreports COUNT
export async function getReportsCount(query = ""): Promise<number> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT count(*)::integer AS count FROM reports
        WHERE position(lower(${query}) in lower(concat_ws(' ', type, case_status, species, description, city, identifying_characteristics, pet_name))) > 0
    `;
    return Number(rows[0].count);
}

// GET report BY ID
export async function getReportById(
    id: number,
): Promise<ExistingReport | null> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, author_id AS "authorId", type, case_status AS "caseStatus",
            species, pet_name AS "petName", description,
            identifying_characteristics AS "identifyingCharacteristics",
            occurred_at AS "occurredAt", latitude, longitude, city,
            created_at AS "createdAt", updated_at AS "updatedAt"
        FROM reports WHERE id = ${id}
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
        INSERT INTO reports (author_id, type, case_status, species, pet_name, description,
            identifying_characteristics, occurred_at, latitude, longitude, city)
        VALUES (${authorId}, ${report.type}, ${report.caseStatus}, ${report.species}, ${report.petName},
            ${report.description}, ${report.identifyingCharacteristics}, ${report.occurredAt},
            ${report.latitude}, ${report.longitude}, ${report.city})
        RETURNING id, author_id AS "authorId", type, case_status AS "caseStatus",
            species, pet_name AS "petName", description,
            identifying_characteristics AS "identifyingCharacteristics",
            occurred_at AS "occurredAt", latitude, longitude, city,
            created_at AS "createdAt", updated_at AS "updatedAt"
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
        UPDATE reports SET type = ${report.type}, case_status = ${report.caseStatus},
            species = ${report.species}, pet_name = ${report.petName}, description = ${report.description},
            identifying_characteristics = ${report.identifyingCharacteristics}, occurred_at = ${report.occurredAt},
            latitude = ${report.latitude}, longitude = ${report.longitude}, city = ${report.city}, updated_at = now()
        WHERE id = ${id} AND author_id = ${authorId}
        RETURNING id, author_id AS "authorId", type, case_status AS "caseStatus",
            species, pet_name AS "petName", description,
            identifying_characteristics AS "identifyingCharacteristics",
            occurred_at AS "occurredAt", latitude, longitude, city,
            created_at AS "createdAt", updated_at AS "updatedAt"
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
        await sql`DELETE FROM reports WHERE id = ${id} AND author_id = ${authorId} RETURNING id`;
    return rows.length > 0;
}

// GET reports BY AUTHOR
export async function getReportsByAuthor(
    authorId: number,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, author_id AS "authorId", type, case_status AS "caseStatus",
            species, pet_name AS "petName", description,
            identifying_characteristics AS "identifyingCharacteristics",
            occurred_at AS "occurredAt", latitude, longitude, city,
            created_at AS "createdAt", updated_at AS "updatedAt"
        FROM reports WHERE author_id = ${authorId} ORDER BY created_at DESC, id DESC
    `;
    return existingReportSchema.array().parse(rows);
}
