"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import type { ReportFilterInput } from "@/lib/db/interfaces/reports";
import type { ReportFilterActionState } from "@/lib/db/interfaces/reports";
import PawIcon from "@/components/branding/PawIcon";

export default function ReportFilterInputForm({
    section,
    filters,
    cities,
    species,
    initialCaseStatus = "ACTIVE",
}: {
    section: NonNullable<ReportFilterInput["section"]>;
    filters: ReportFilterInput;
    cities: string[];
    species: string[];
    initialCaseStatus?: string;
}) {
    const router = useRouter();
    let action = "/spotted";
    if (section === "missing") action = "/missing";
    let initialStatus: "ACTIVE" | "RESOLVED" | "ALL" =
        filters.caseStatus ?? "ACTIVE";
    if (initialCaseStatus === "ALL") initialStatus = "ALL";

    const initialState: ReportFilterActionState = { message: "" };
    async function applyFilters(
        previousState: ReportFilterActionState,
        formData: FormData,
    ): Promise<ReportFilterActionState> {
        const params = new URLSearchParams();

        const city = String(formData.get("city") ?? "").trim();
        params.set("city", city || "all");

        const selectedSpecies = String(formData.get("species") ?? "").trim();
        if (selectedSpecies) params.set("species", selectedSpecies);

        const caseStatus = String(formData.get("caseStatus") ?? "");
        if (caseStatus === "ACTIVE" || caseStatus === "RESOLVED") {
            params.set("caseStatus", caseStatus);
        } else {
            params.set("caseStatus", "ALL");
        }

        const dateFrom = String(formData.get("dateFrom") ?? "").trim();
        if (dateFrom) params.set("dateFrom", dateFrom);

        const dateTo = String(formData.get("dateTo") ?? "").trim();
        if (dateTo) params.set("dateTo", dateTo);

        router.push(`${action}?${params.toString()}`, { scroll: false });
        return { ...previousState, message: "" };
    }
    const [, filterAction] = useActionState(
        applyFilters,
        initialState,
    );

    function clearFilters() {
        router.push(`${action}?city=all&caseStatus=ALL`, { scroll: false });
    }

    return (
        <form
            action={filterAction}
            className="paw-panel p-5 sm:p-6"
        >
            <div className="mb-5 flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                    <PawIcon className="h-6 w-6" />
                </span>
                <div>
                    <h2 className="text-lg font-bold">Find nearby reports</h2>
                    <p className="mt-1 text-sm text-muted">
                        Narrow results by location, pet, status, or date.
                    </p>
                </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <label
                        htmlFor={`${section}-city`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        City
                    </label>
                    <input
                        id={`${section}-city`}
                        name="city"
                        type="search"
                        list={`${section}-cities`}
                        defaultValue={filters.city ?? ""}
                        maxLength={120}
                        placeholder="All locations"
                        className="paw-field"
                    />
                    <datalist id={`${section}-cities`}>
                        {cities.map((city) => (
                            <option key={city} value={city} />
                        ))}
                    </datalist>
                    <p className="mt-1 text-xs text-muted">
                        Choose a suggestion or leave blank for all locations.
                    </p>
                </div>
                <div>
                    <label
                        htmlFor={`${section}-species`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        Species
                    </label>
                    <select
                        id={`${section}-species`}
                        name="species"
                        defaultValue={filters.species ?? ""}
                        className="paw-field"
                    >
                        <option value="">All species</option>
                        {species.map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                </div>
                {section === "missing" && (
                    <div>
                        <label
                            htmlFor={`${section}-status`}
                            className="mb-1.5 block text-sm font-semibold"
                        >
                            Case status
                        </label>
                        <select
                            id={`${section}-status`}
                            name="caseStatus"
                            defaultValue={initialStatus}
                            className="paw-field"
                        >
                            <option value="ALL">All statuses</option>
                            <option value="ACTIVE">Active</option>
                            <option value="RESOLVED">Resolved</option>
                        </select>
                    </div>
                )}
                <div>
                    <label
                        htmlFor={`${section}-date-from`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        Date from
                    </label>
                    <input
                        id={`${section}-date-from`}
                        name="dateFrom"
                        type="date"
                        max={filters.dateTo}
                        defaultValue={filters.dateFrom ?? ""}
                        className="paw-field"
                    />
                </div>
                <div>
                    <label
                        htmlFor={`${section}-date-to`}
                        className="mb-1.5 block text-sm font-semibold"
                    >
                        Date to
                    </label>
                    <input
                        id={`${section}-date-to`}
                        name="dateTo"
                        type="date"
                        min={filters.dateFrom}
                        defaultValue={filters.dateTo ?? ""}
                        className="paw-field"
                    />
                </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                    type="submit"
                    className="paw-button-primary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Apply filters
                </button>
                <button
                    type="button"
                    onClick={clearFilters}
                    className="paw-button-secondary focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                    Clear filters
                </button>
            </div>
        </form>
    );
}
