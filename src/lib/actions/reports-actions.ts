"use server";

import {
    getCaseReportsByAuthor,
    getOpenReportsByAuthor,
    getPaginatedReports,
    getReportFilterOptions,
    getReportById,
    getReportUpdates,
    getReportsByAuthor,
    getReportsCount,
} from "@/lib/db/models/reports-models";
import type {
    ReportFilterInput,
    ReportFilterOptions,
} from "@/lib/db/interfaces/reports";
import type { ExistingReport } from "@/lib/db/interfaces/reports";


export async function getReportAction(id: number) {
    return getReportById(id);
}

export async function getReportUpdatesAction(id: number) {
    const report = await getReportById(id);
    if (!report) return [];
    return getReportUpdates(report);
}

export async function getOwnedReportsAction(accountId: number) {
    return getReportsByAuthor(accountId);
}

export async function getOpenOwnedReportsAction(accountId: number) {
    return getOpenReportsByAuthor(accountId);
}

export async function getCaseOwnedReportsAction(
    accountId: number,
    status: "ACTIVE" | "RESOLVED",
) {
    return getCaseReportsByAuthor(accountId, status);
}

export async function getPublicReportsAction(
    page: number,
    limit: number,
    filters: ReportFilterInput,
): Promise<ExistingReport[]> {
    return getPaginatedReports("", page, limit, filters);
}

export async function getPublicReportsCountAction(
    filters: ReportFilterInput,
): Promise<number> {
    return getReportsCount("", filters);
}

export async function getPublicReportFilterOptionsAction(
    section: "missing" | "spotted",
): Promise<ReportFilterOptions> {
    return getReportFilterOptions(section);
}
