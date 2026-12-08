"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAccount, requireAccountAdmin } from "@/lib/auth/access";
import { validateNewData } from "@/lib/utils/validate";
import type { NewReport } from "@/lib/db/interfaces/reports";
import {
    getCaseReportsByAuthor,
    getAdminPaginatedReports,
    getAdminReportsCount,
    getOpenReportsByAuthor,
    getPaginatedReports,
    getReportFilterOptions,
    getReportById,
    getReportUpdates,
    getReportsByAuthor,
    getReportsCount,
    createReport,
    updateReportById,
    deleteReportById,
    resolveOriginReport,
} from "@/lib/db/models/reports-models";
import type {
    AdminReportFilterInput,
    PaginatedReportsData,
    ReportFilterInput,
    ReportFilterOptions,
} from "@/lib/db/interfaces/reports";
import type { ExistingReport } from "@/lib/db/interfaces/reports";

// Retrieve a report by ID.
// Example use is in a report detail page to retrieve a report by ID.
export async function getReportAction(id: number): Promise<ExistingReport | null> {
    try {
        return await getReportById(id);
    } catch (error) {
        console.error("Failed to retrieve report action:", error);
        return null;
    }
}

// Retrieve updates for a report by ID.
// Example use is in a report detail page to retrieve updates for a report by ID.
export async function getReportUpdatesAction(
    id: number,
): Promise<ExistingReport[]> {
    try {
        const report = await getReportById(id);
        if (!report) return [];
        return await getReportUpdates(report);
    } catch (error) {
        console.error("Failed to retrieve report updates action:", error);
        return [];
    }
}
    
// Retrieve reports owned by an account.
// Example use is in a profile page to retrieve reports owned by an account.
export async function getOwnedReportsAction(
    accountId: number,
): Promise<ExistingReport[]> {
    try {
        const current = await getCurrentAccount();
        if (!current) return [];
        if (current.id !== accountId) return [];
        return await getReportsByAuthor(accountId);
    } catch (error) {
        console.error("Failed to retrieve owned reports action:", error);
        return [];
    }
}

// Retrieve open reports owned by an account.
// Example use is in a profile page to retrieve open reports owned by an account.
export async function getOpenOwnedReportsAction(
    accountId: number,
): Promise<ExistingReport[]> {
    try {
        const current = await getCurrentAccount();
        if (!current) return [];
        if (current.id !== accountId) return [];
        return await getOpenReportsByAuthor(accountId);
    } catch (error) {
        console.error("Failed to retrieve open owned reports action:", error);
        return [];
    }
}

// Retrieve case reports owned by an account.
// Example use is in a profile page to retrieve case reports owned by an account.
export async function getCaseOwnedReportsAction(
    accountId: number,
    status: "ACTIVE" | "RESOLVED",
): Promise<ExistingReport[]> {
    try {
        const current = await getCurrentAccount();
        if (!current) return [];
        if (current.id !== accountId) return [];
        return await getCaseReportsByAuthor(accountId, status);
    } catch (error) {
        console.error("Failed to retrieve case reports action:", error);
        return [];
    }
}

// Retrieve public reports.
// Example use is on a public reports page to retrieve public reports with pagination and filters.
export async function getPublicReportsAction(
    page: number,
    limit: number,
    filters: ReportFilterInput,
): Promise<ExistingReport[]> {
    try {
        if (page < 1 || limit < 1) return [];
        return await getPaginatedReports("", page, limit, filters);
    } catch (error) {
        console.error("Failed to retrieve public reports action:", error);
        return [];
    }
}

// Retrieve the count of public reports.
// Example use is on a public reports page to retrieve the count of public reports with filters.
export async function getPublicReportsCountAction(
    filters: ReportFilterInput,
): Promise<number> {
    try {
        return await getReportsCount("", filters);
    } catch (error) {
        console.error("Failed to retrieve public reports count action:", error);
        return 0;
    }
}

// Retrieve filter options for public reports.
// Example use is on a public reports page to retrieve filter options for public reports.
export async function getPublicReportFilterOptionsAction(
    section: "missing" | "spotted",
): Promise<ReportFilterOptions> {
    try {
        return await getReportFilterOptions(section);
    } catch (error) {
        console.error("Failed to retrieve report filter options action:", error);
        return { cities: [], species: [] };
    }
}

// Create a report for the current authenticated account.   
// Example use is in a report creation form to create a report for the current authenticated account.
export async function createReportAction(
    report: NewReport,
): Promise<ExistingReport | null> {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        const parsed = validateNewData("report", report);
        if (!parsed.success) return null;
        const created = await createReport(current.id, parsed.data);
        if (created) {
            revalidatePath("/dashboard");
            revalidatePath("/reports");
            revalidatePath("/missing");
            revalidatePath("/spotted");
        }
        return created;
    } catch (error) {
        console.error("Failed to create report action:", error);
        return null;
    }
}

// Example use is in a report edit form to update a report owned by the current authenticated account.
// Update a report owned by the current authenticated account.
export async function updateReportAction(
    id: number,
    report: NewReport,
): Promise<ExistingReport | null> {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        const parsed = validateNewData("report", report);
        if (!parsed.success) return null;
        const existing = await getReportById(id);
        if (!existing) return null;
        if (existing.authorId !== current.id) return null;
        if (
            existing.caseStatus === "RESOLVED" &&
            existing.type !== "SPOTTED"
        ) {
            return null;
        }
        const updated = await updateReportById(id, current.id, parsed.data);
        if (updated) {
            revalidatePath(`/reports/${id}`);
            revalidatePath("/dashboard");
            revalidatePath("/reports");
            revalidatePath("/missing");
            revalidatePath("/spotted");
        }
        return updated;
    } catch (error) {
        console.error("Failed to update report action:", error);
        return null;
    }
}

// Resolve a report owned by the current authenticated account.
// Example use is in a report detail page to resolve a report owned by the current authenticated account.
export async function resolveReportAction(
    id: number,
): Promise<ExistingReport | null> {
    try {
        const current = await getCurrentAccount();
        if (!current) return null;
        const existing = await getReportById(id);
        if (!existing) return null;
        if (existing.authorId !== current.id) return null;

        let resolved: ExistingReport | null = null;
        if (existing.type === "MISSING") {
            resolved = await resolveOriginReport(id, current.id);
        } else if (existing.type === "TEMPORARY_CARE") {
            const report: NewReport = {
                type: existing.type,
                caseStatus: "RESOLVED",
                originReportId: existing.originReportId,
                species: existing.species,
                petName: existing.petName,
                description: existing.description,
                identifyingCharacteristics: existing.identifyingCharacteristics,
                occurredAt: existing.occurredAt,
                latitude: existing.latitude,
                longitude: existing.longitude,
                city: existing.city,
            };
            resolved = await updateReportById(id, current.id, report);
        } else {
            return null;
        }

        if (resolved) {
            revalidatePath(`/reports/${id}`);
            revalidatePath("/dashboard");
            revalidatePath("/reports");
            revalidatePath("/missing");
            revalidatePath("/spotted");
        }
        return resolved;
    } catch (error) {
        console.error("Failed to resolve report action:", error);
        return null;
    }
}

// Delete a report owned by the current authenticated account.
// Example use is in a report detail page to delete a report owned by the current authenticated account.
export async function deleteReportAction(id: number): Promise<boolean> {
    try {
        const current = await getCurrentAccount();
        if (!current) return false;
        const existing = await getReportById(id);
        if (!existing) return false;
        if (existing.authorId !== current.id) return false;
        if (
            existing.caseStatus === "RESOLVED" &&
            existing.type !== "SPOTTED"
        ) {
            return false;
        }
        const deleted = await deleteReportById(id, current.id);
        if (deleted) {
            revalidatePath("/dashboard");
            revalidatePath("/reports");
            revalidatePath("/missing");
            revalidatePath("/spotted");
            revalidatePath(`/reports/${id}`);
        }
        return deleted;
    } catch (error) {
        console.error("Failed to delete report action:", error);
        return false;
    }
}

// Retrieve paginated report data for the administrator dashboard.
// Example use is in the admin reports table with search and status filters.
export async function getAdminReportsAction(
    filters: AdminReportFilterInput,
): Promise<PaginatedReportsData> {
    try {
        await requireAccountAdmin();
        const page = Math.max(1, filters.page);
        const limit = Math.min(50, Math.max(1, filters.limit));
        const [reports, totalItems] = await Promise.all([
            getAdminPaginatedReports(
                filters.query,
                filters.type,
                filters.caseStatus,
                page,
                limit,
            ),
            getAdminReportsCount(
                filters.query,
                filters.type,
                filters.caseStatus,
            ),
        ]);
        return {
            reports,
            page,
            limit,
            totalItems,
            totalPages: Math.max(1, Math.ceil(totalItems / limit)),
        };
    } catch (error) {
        console.error("Failed to retrieve admin reports action:", error);
        return {
            reports: [],
            page: 1,
            limit: 10,
            totalItems: 0,
            totalPages: 1,
        };
    }
}

// Update a report for an administrator regardless of report ownership.
// Example use is in the admin reports table edit dialog.
export async function updateAdminReportAction(
    id: number,
    report: NewReport,
): Promise<ExistingReport | null> {
    try {
        await requireAccountAdmin();
        const parsed = validateNewData("report", report);
        if (!parsed.success) return null;
        const existing = await getReportById(id);
        if (!existing) return null;
        const updated = await updateReportById(id, existing.authorId, parsed.data);
        if (updated) {
            revalidatePath("/admin");
            revalidatePath(`/reports/${id}`);
            revalidatePath("/dashboard");
            revalidatePath("/reports");
            revalidatePath("/missing");
            revalidatePath("/spotted");
        }
        return updated;
    } catch (error) {
        console.error("Failed to update admin report action:", error);
        return null;
    }
}

// Delete a report for an administrator regardless of report ownership.
// Example use is in the admin reports table delete dialog.
export async function deleteAdminReportAction(id: number): Promise<boolean> {
    try {
        await requireAccountAdmin();
        const existing = await getReportById(id);
        if (!existing) return false;
        const deleted = await deleteReportById(id, existing.authorId);
        if (deleted) {
            revalidatePath("/admin");
            revalidatePath("/dashboard");
            revalidatePath("/reports");
            revalidatePath("/missing");
            revalidatePath("/spotted");
            revalidatePath(`/reports/${id}`);
        }
        return deleted;
    } catch (error) {
        console.error("Failed to delete admin report action:", error);
        return false;
    }
}
