import { getDatabase } from "@/lib/db/client";
import {
    existingReportSchema,
    newReportSchema,
} from "@/lib/db/models/schemas/reports-schemas";
import type {
    ExistingReport,
    NewReportInput,
    ReportFilterOptions,
    ReportFilters,
} from "@/types/reports-types";

// Report Limit Per Page
export const ITEMS_PER_PAGE = 6;

// GET PAGINATED reports
export async function getPaginatedReports(
    query = "",
    page = 1,
    limit = ITEMS_PER_PAGE,
    filters: ReportFilters = {},
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const section = filters.section ?? null;
    const city = filters.city ?? null;
    const species = filters.species ?? null;
    const dateFrom = filters.dateFrom ?? null;
    const dateTo = filters.dateTo ?? null;
    const caseStatus = filters.caseStatus ?? null;
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report"
        WHERE position(lower(${query}) in lower(concat_ws(' ', type::text, casestatus, species, description, city, identifyingcharacteristics, petname))) > 0
            AND (${section}::text IS NULL
                OR (${section} = 'missing' AND type = 'MISSING')
                OR (${section} = 'spotted' AND type IN ('SPOTTED', 'TEMPORARY_CARE')))
            AND (${city}::text IS NULL OR lower(city) = lower(${city}))
            AND (${species}::text IS NULL OR lower(species) = lower(${species}))
            AND (${dateFrom}::date IS NULL OR occurredat >= ${dateFrom}::date)
            AND (${dateTo}::date IS NULL OR occurredat < (${dateTo}::date + interval '1 day'))
            AND (${caseStatus}::text IS NULL
                OR (${section} = 'spotted'
                    AND (type = 'SPOTTED' OR casestatus = ${caseStatus}))
                OR (${section} != 'spotted' AND casestatus = ${caseStatus}))
        ORDER BY occurredat DESC, id DESC
        LIMIT ${limit} OFFSET ${(page - 1) * limit}
    `;
    return existingReportSchema.array().parse(rows);
}

// GET ALLreports COUNT
export async function getReportsCount(
    query = "",
    filters: ReportFilters = {},
): Promise<number> {
    const sql = getDatabase();
    const section = filters.section ?? null;
    const city = filters.city ?? null;
    const species = filters.species ?? null;
    const dateFrom = filters.dateFrom ?? null;
    const dateTo = filters.dateTo ?? null;
    const caseStatus = filters.caseStatus ?? null;
    const rows = await sql`
        SELECT count(*)::integer AS count FROM "Report"
        WHERE position(lower(${query}) in lower(concat_ws(' ', type::text, casestatus, species, description, city, identifyingcharacteristics, petname))) > 0
            AND (${section}::text IS NULL
                OR (${section} = 'missing' AND type = 'MISSING')
                OR (${section} = 'spotted' AND type IN ('SPOTTED', 'TEMPORARY_CARE')))
            AND (${city}::text IS NULL OR lower(city) = lower(${city}))
            AND (${species}::text IS NULL OR lower(species) = lower(${species}))
            AND (${dateFrom}::date IS NULL OR occurredat >= ${dateFrom}::date)
            AND (${dateTo}::date IS NULL OR occurredat < (${dateTo}::date + interval '1 day'))
            AND (${caseStatus}::text IS NULL
                OR (${section} = 'spotted'
                    AND (type = 'SPOTTED' OR casestatus = ${caseStatus}))
                OR (${section} != 'spotted' AND casestatus = ${caseStatus}))
    `;
    return Number(rows[0].count);
}

export async function getReportFilterOptions(
    section: "missing" | "spotted",
): Promise<ReportFilterOptions> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT DISTINCT city, species
        FROM "Report"
        WHERE (${section} = 'missing' AND type = 'MISSING')
            OR (${section} = 'spotted' AND type IN ('SPOTTED', 'TEMPORARY_CARE'))
        ORDER BY city, species
    `;
    return {
        cities: [...new Set(rows.map((row) => String(row.city)))],
        species: [...new Set(rows.map((row) => String(row.species)))],
    };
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

// GET sighting and in-care updates related to a report
export async function getReportUpdates(
    report: ExistingReport,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report"
        WHERE id <> ${report.id}
            AND type IN ('SPOTTED', 'TEMPORARY_CARE')
            AND lower(city) = lower(${report.city})
            AND lower(species) = lower(${report.species})
        ORDER BY occurredat DESC, id DESC
        LIMIT 12
    `;
    return existingReportSchema.array().parse(rows);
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

export async function resolveOriginReport(
    id: number,
    authorId: number,
): Promise<ExistingReport | null> {
    const sql = getDatabase();
    const originRows = await sql`
        UPDATE "Report"
        SET casestatus = 'RESOLVED', updatedat = now()
        WHERE id = ${id}
            AND authorid = ${authorId}
            AND type = 'MISSING'
        RETURNING id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
    `;
    if (!originRows[0]) return null;

    const origin = existingReportSchema.parse(originRows[0]);
    await sql`
        UPDATE "Report"
        SET casestatus = 'RESOLVED', updatedat = now()
        WHERE type = 'TEMPORARY_CARE'
            AND lower(city) = lower(${origin.city})
            AND lower(species) = lower(${origin.species})
    `;

    return origin;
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
        FROM "Report"
        WHERE authorid = ${authorId} AND type = 'MISSING'
        ORDER BY createdat DESC, id DESC
    `;
    return existingReportSchema.array().parse(rows);
}

// GET open missing and temporary-care reports BY AUTHOR
export async function getOpenReportsByAuthor(
    authorId: number,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report"
        WHERE authorid = ${authorId}
            AND casestatus = 'ACTIVE'
            AND type IN ('MISSING', 'TEMPORARY_CARE')
        ORDER BY createdat DESC, id DESC
    `;
    return existingReportSchema.array().parse(rows);
}

export async function getCaseReportsByAuthor(
    authorId: number,
    caseStatus: "ACTIVE" | "RESOLVED",
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report"
        WHERE authorid = ${authorId}
            AND casestatus = ${caseStatus}
            AND type IN ('MISSING', 'TEMPORARY_CARE')
        ORDER BY createdat DESC, id DESC
    `;
    return existingReportSchema.array().parse(rows);
}
