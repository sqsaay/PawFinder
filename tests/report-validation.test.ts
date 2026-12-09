import { describe, expect, it } from "vitest";
import { newReportSchema } from "../src/lib/db/models/schemas/reports-schemas";
import { parseReportFilterInput } from "../src/lib/utils/reports-validation";

describe("Report validation", () => {
    const validReport = {
        type: "MISSING" as const,
        caseStatus: "ACTIVE" as const,
        originReportId: null,
        species: "Dog",
        petName: "Scout",
        description: "Brown dog wearing a blue collar.",
        identifyingCharacteristics: "Scar on left ear",
        occurredAt: "2026-12-07",
        latitude: 40.25,
        longitude: -111.65,
        city: "Provo",
    };

    it("accepts valid missing and update report payloads", () => {
        expect(newReportSchema.parse(validReport)).toEqual(validReport);
        expect(
            newReportSchema.parse({
                ...validReport,
                type: "SPOTTED",
                petName: null,
                identifyingCharacteristics: null,
                originReportId: 12,
            }).originReportId,
        ).toBe(12);
    });

    it("rejects strict unknown fields and invalid report values", () => {
        expect(
            newReportSchema.safeParse({
                ...validReport,
                unexpectedField: true,
            }).success,
        ).toBe(false);
        expect(
            newReportSchema.safeParse({
                ...validReport,
                occurredAt: "2026-02-30",
                latitude: 91,
                longitude: -181,
            }).success,
        ).toBe(false);
    });

    it("defaults originReportId and rejects non-positive origin IDs", () => {
        const withoutOrigin = { ...validReport };
        delete (withoutOrigin as { originReportId?: number | null }).originReportId;
        expect(newReportSchema.parse(withoutOrigin).originReportId).toBeNull();
        expect(
            newReportSchema.safeParse({
                ...validReport,
                originReportId: 0,
            }).success,
        ).toBe(false);
    });

    it("parses report filters and normalizes all-location values", () => {
        expect(
            parseReportFilterInput(
                new URLSearchParams({
                    section: "missing",
                    city: "all",
                    species: " Dog ",
                    dateFrom: "2026-12-01",
                    dateTo: "2026-12-07",
                    caseStatus: "ACTIVE",
                }),
            ),
        ).toEqual({
            success: true,
            filters: {
                section: "missing",
                species: "Dog",
                dateFrom: "2026-12-01",
                dateTo: "2026-12-07",
                caseStatus: "ACTIVE",
            },
        });
    });

    it("does not default API-wide report listings to active reports", () => {
        expect(
            parseReportFilterInput(
                new URLSearchParams({
                    city: "Provo",
                }),
            ),
        ).toEqual({
            success: true,
            filters: {
                city: "Provo",
            },
        });

        expect(
            parseReportFilterInput(
                new URLSearchParams({
                    section: "missing",
                }),
                "missing",
            ),
        ).toEqual({
            success: true,
            filters: {
                section: "missing",
                caseStatus: "ACTIVE",
            },
        });
    });

    it("rejects invalid filter sections, lengths, dates, and ranges", () => {
        expect(
            parseReportFilterInput({ section: "unknown" }).success,
        ).toBe(false);
        expect(
            parseReportFilterInput({ city: "x".repeat(121) }).success,
        ).toBe(false);
        expect(
            parseReportFilterInput({ species: "x".repeat(81) }).success,
        ).toBe(false);
        expect(
            parseReportFilterInput({ dateFrom: "2026-02-30" }).success,
        ).toBe(false);
        expect(
            parseReportFilterInput({
                dateFrom: "2026-12-08",
                dateTo: "2026-12-07",
            }).success,
        ).toBe(false);
        expect(
            parseReportFilterInput({ caseStatus: "UNKNOWN" }).success,
        ).toBe(false);
    });
});
