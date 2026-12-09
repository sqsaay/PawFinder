import { getDatabase } from "@/lib/db/client";
import {
    existingReportSchema,
    newReportSchema,
} from "@/lib/db/models/schemas/reports-schemas";
import type {
    ExistingReport,
    NewReport,
    ReportFilterOptions,
    ReportFilterInput,
} from "@/lib/db/interfaces/reports";

// Report Limit Per Page
export const ITEMS_PER_PAGE = 6;

// GET PAGINATED reports
export async function getPaginatedReports(
    query = "",
    page = 1,
    limit = ITEMS_PER_PAGE,
    filters: ReportFilterInput = {},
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
            originreportid AS "originReportId",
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

// GET ALL reports COUNT
export async function getReportsCount(
    query = "",
    filters: ReportFilterInput = {},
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

// GET paginated reports for the administrator dashboard.
// Example use is in the admin reports table with search and status filters.
export async function getAdminPaginatedReports(
    query = "",
    type: "ALL" | "MISSING" | "SPOTTED" | "TEMPORARY_CARE" = "ALL",
    caseStatus: "ALL" | "ACTIVE" | "RESOLVED" = "ALL",
    page = 1,
    limit = 10,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const normalizedQuery = query.trim();
    const typeFilter = type === "ALL" ? null : type;
    const statusFilter = caseStatus === "ALL" ? null : caseStatus;
    const offset = (page - 1) * limit;
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            originreportid AS "originReportId",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report"
        WHERE position(lower(${normalizedQuery}) in lower(concat_ws(' ', type::text, casestatus, species, petname, description, city, identifyingcharacteristics))) > 0
            AND (${typeFilter}::text IS NULL OR type = ${typeFilter})
            AND (${statusFilter}::text IS NULL OR casestatus = ${statusFilter})
        ORDER BY createdat DESC, id DESC
        LIMIT ${limit} OFFSET ${offset}
    `;
    return existingReportSchema.array().parse(rows);
}

// GET the report total for the administrator dashboard.
// Example use is when calculating report table pagination.
export async function getAdminReportsCount(
    query = "",
    type: "ALL" | "MISSING" | "SPOTTED" | "TEMPORARY_CARE" = "ALL",
    caseStatus: "ALL" | "ACTIVE" | "RESOLVED" = "ALL",
): Promise<number> {
    const sql = getDatabase();
    const normalizedQuery = query.trim();
    const typeFilter = type === "ALL" ? null : type;
    const statusFilter = caseStatus === "ALL" ? null : caseStatus;
    const rows = await sql`
        SELECT count(*)::integer AS count
        FROM "Report"
        WHERE position(lower(${normalizedQuery}) in lower(concat_ws(' ', type::text, casestatus, species, petname, description, city, identifyingcharacteristics))) > 0
            AND (${typeFilter}::text IS NULL OR type = ${typeFilter})
            AND (${statusFilter}::text IS NULL OR casestatus = ${statusFilter})
    `;
    return Number(rows[0].count);
}

// GET report FILTER OPTIONS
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
            originreportid AS "originReportId",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report" WHERE id = ${id}
    `;
    if (!rows[0]) return null;
    return existingReportSchema.parse(rows[0]);
}

// GET report UPDATES BY originReportId
export async function getReportUpdates(
    report: ExistingReport,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            originreportid AS "originReportId",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
        FROM "Report"
        WHERE originreportid = ${report.id}
            AND type IN ('SPOTTED', 'TEMPORARY_CARE')
        ORDER BY occurredat DESC, id DESC
        LIMIT 12
    `;
    return existingReportSchema.array().parse(rows);
}

// CREATE report
export async function createReport(
    authorId: number,
    report: NewReport,
): Promise<ExistingReport> {
    report = newReportSchema.parse(report);
    const sql = getDatabase();
    const rows = await sql`
        INSERT INTO "Report" (authorid, type, casestatus, originreportid, species, petname, description,
            identifyingcharacteristics, occurredat, latitude, longitude, city)
        VALUES (${authorId}, ${report.type}, ${report.caseStatus}, ${report.originReportId}, ${report.species}, ${report.petName},
            ${report.description}, ${report.identifyingCharacteristics}, ${report.occurredAt},
            ${report.latitude}, ${report.longitude}, ${report.city})
        RETURNING id, authorid AS "authorId", type, casestatus AS "caseStatus",
            originreportid AS "originReportId",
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
    report: NewReport,
): Promise<ExistingReport | null> {
    report = newReportSchema.parse(report);
    const sql = getDatabase();
    const rows = await sql`
        UPDATE "Report" SET type = ${report.type}, casestatus = ${report.caseStatus},
            originreportid = ${report.originReportId},
            species = ${report.species}, petname = ${report.petName}, description = ${report.description},
            identifyingcharacteristics = ${report.identifyingCharacteristics}, occurredat = ${report.occurredAt},
            latitude = ${report.latitude}, longitude = ${report.longitude}, city = ${report.city}, updatedat = now()
        WHERE id = ${id} AND authorid = ${authorId}
        RETURNING id, authorid AS "authorId", type, casestatus AS "caseStatus",
            originreportid AS "originReportId",
            species, petname AS "petName", description,
            identifyingcharacteristics AS "identifyingCharacteristics",
            occurredat AS "occurredAt", latitude, longitude, city,
            createdat AS "createdAt", updatedat AS "updatedAt"
    `;
    if (!rows[0]) return null;
    return existingReportSchema.parse(rows[0]);
}

// RESOLVE origin REPORT BY ID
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
            originreportid AS "originReportId",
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
        WHERE originreportid = ${origin.id}
            AND type = 'TEMPORARY_CARE'
    `;

    return origin;
}

// DELETE report BY ID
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
            originreportid AS "originReportId",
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

// GET open missing and temporary-care reports BY AUTHOR ID
export async function getOpenReportsByAuthor(
    authorId: number,
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            originreportid AS "originReportId",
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

// GET case reports BY AUTHOR ID
export async function getCaseReportsByAuthor(
    authorId: number,
    caseStatus: "ACTIVE" | "RESOLVED",
): Promise<ExistingReport[]> {
    const sql = getDatabase();
    const rows = await sql`
        SELECT id, authorid AS "authorId", type, casestatus AS "caseStatus",
            originreportid AS "originReportId",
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
