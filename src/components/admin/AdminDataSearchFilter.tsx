"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import type {
    AdminDataSearchFilterProps,
} from "@/lib/db/interfaces/accounts";

export default function AdminDataSearchFilter({
    section,
    query,
    role,
    reportType,
    caseStatus,
}: AdminDataSearchFilterProps) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState(query);
    const [selectedRole, setSelectedRole] = useState(role);
    const [selectedReportType, setSelectedReportType] = useState(reportType);
    const [selectedCaseStatus, setSelectedCaseStatus] = useState(caseStatus);

    function updateFilters(
        nextQuery: string,
        nextRole: "ALL" | "USER" | "ADMIN",
        nextReportType: "ALL" | "MISSING" | "SPOTTED" | "TEMPORARY_CARE",
        nextCaseStatus: "ALL" | "ACTIVE" | "RESOLVED",
    ) {
        const params = new URLSearchParams();
        params.set("section", section);
        const cleanedQuery = nextQuery.trim();
        if (cleanedQuery) params.set("query", cleanedQuery);
        if (section === "users") {
            if (nextRole === "USER" || nextRole === "ADMIN") {
                params.set("role", nextRole);
            }
        } else {
            if (nextReportType === "MISSING" ||
                nextReportType === "SPOTTED" ||
                nextReportType === "TEMPORARY_CARE") {
                params.set("reportType", nextReportType);
            }
            if (nextCaseStatus === "ACTIVE" ||
                nextCaseStatus === "RESOLVED") {
                params.set("caseStatus", nextCaseStatus);
            }
        }
        params.set("page", "1");
        router.push(`/admin?${params.toString()}`);
    }

    const debouncedSearch = useDebouncedCallback(
        (nextQuery: string) => {
            updateFilters(
                nextQuery,
                selectedRole,
                selectedReportType,
                selectedCaseStatus,
            );
        },
        300,
    );

    return (
        <div className="paw-panel p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_12rem_12rem] lg:items-end">
                <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold">
                        Search
                    </span>
                    <input
                        name="query"
                        type="search"
                        value={searchQuery}
                        onChange={(event) => {
                            const nextQuery = event.target.value;
                            setSearchQuery(nextQuery);
                            debouncedSearch(nextQuery);
                        }}
                        placeholder={
                            section === "users"
                                ? "Name, username, email, or role"
                                : "Species, city, description, or status"
                        }
                        className="paw-field"
                    />
                </label>
                {section === "users" && (
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-semibold">
                            Role
                        </span>
                        <select
                            name="role"
                            value={selectedRole}
                            onChange={(event) => {
                                const nextRole =
                                    event.target.value as "ALL" | "USER" | "ADMIN";
                                setSelectedRole(nextRole);
                                updateFilters(
                                    searchQuery,
                                    nextRole,
                                    selectedReportType,
                                    selectedCaseStatus,
                                );
                            }}
                            className="paw-field"
                        >
                            <option value="ALL">All roles</option>
                            <option value="USER">User</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </label>
                )}
                {section === "reports" && (
                    <>
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-semibold">
                                Report type
                            </span>
                            <select
                                name="reportType"
                                value={selectedReportType}
                                onChange={(event) => {
                                    const nextReportType =
                                        event.target.value as
                                            | "ALL"
                                            | "MISSING"
                                            | "SPOTTED"
                                            | "TEMPORARY_CARE";
                                    setSelectedReportType(nextReportType);
                                    updateFilters(
                                        searchQuery,
                                        selectedRole,
                                        nextReportType,
                                        selectedCaseStatus,
                                    );
                                }}
                                className="paw-field"
                            >
                                <option value="ALL">All types</option>
                                <option value="MISSING">Missing</option>
                                <option value="SPOTTED">Spotted</option>
                                <option value="TEMPORARY_CARE">
                                    Temporary care
                                </option>
                            </select>
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block text-sm font-semibold">
                                Case status
                            </span>
                            <select
                                name="caseStatus"
                                value={selectedCaseStatus}
                                onChange={(event) => {
                                    const nextCaseStatus =
                                        event.target.value as
                                            | "ALL"
                                            | "ACTIVE"
                                            | "RESOLVED";
                                    setSelectedCaseStatus(nextCaseStatus);
                                    updateFilters(
                                        searchQuery,
                                        selectedRole,
                                        selectedReportType,
                                        nextCaseStatus,
                                    );
                                }}
                                className="paw-field"
                            >
                                <option value="ALL">All statuses</option>
                                <option value="ACTIVE">Active</option>
                                <option value="RESOLVED">Resolved</option>
                            </select>
                        </label>
                    </>
                )}
            </div>
        </div>
    );
}
