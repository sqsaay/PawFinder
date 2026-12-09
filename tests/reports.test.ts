import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api, cleanupPawFinderTests, login, register } from "./test-utils";

const suffix = String(Date.now()).slice(-8);
const owner = {
    email: `api_report_owner_${suffix}@example.com`,
    username: `api_report_owner_${suffix}`,
    displayName: "Report Owner",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
const visitor = {
    email: `api_report_visitor_${suffix}@example.com`,
    username: `api_report_visitor_${suffix}`,
    displayName: "Report Visitor",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
let ownerLogin: Awaited<ReturnType<typeof login>>;
let visitorLogin: Awaited<ReturnType<typeof login>>;
let reportId: number;
let originReportId: number;
let careUpdateId: number;
let spottedUpdateId: number;

const reportBody = {
    type: "MISSING",
    caseStatus: "ACTIVE",
    species: "Dog",
    petName: "API Test",
    description: "API TEST: report",
    identifyingCharacteristics: "Brown",
    occurredAt: "2026-12-02",
    latitude: 40.25,
    longitude: -111.65,
    city: "Provo",
};

describe("Report API", () => {
    beforeAll(async () => {
        await cleanupPawFinderTests();
        expect((await register(owner)).response.status).toBe(201);
        expect((await register(visitor)).response.status).toBe(201);
        ownerLogin = await login(owner);
        visitorLogin = await login(visitor);
    });

    afterAll(async () => {
        await cleanupPawFinderTests();
    });

    it("lists public reports and returns not found or invalid ID errors", async () => {
        const list = await api("GET", "/api/reports");
        expect(list.response.status).toBe(200);
        expect(Array.isArray(list.data.data.reports)).toBe(true);

        const withoutSection = await api(
            "GET",
            "/api/reports?limit=100",
        );
        expect(withoutSection.response.status).toBe(200);
        expect(list.data.data.pagination.limit).toBe(10);
        expect(withoutSection.data.data.pagination.limit).toBe(100);
        expect(
            withoutSection.data.data.filters.caseStatus,
        ).toBeUndefined();

        for (const route of [
            "/api/reports/0",
            "/api/reports/not-an-id",
            "/api/reports/2147483648",
            "/api/reports?page=0",
            "/api/reports?limit=101",
        ]) {
            const invalid = await api("GET", route);
            expect(invalid.response.status).toBe(400);
        }

        const missing = await api("GET", "/api/reports/2147483647");
        expect(missing.response.status).toBe(404);
        expect(missing.data.errors[0].code).toBe("REPORT_NOT_FOUND");
    });

    it("requires authentication and validates report payloads", async () => {
        const unauthorized = await api("POST", "/api/reports", reportBody);
        expect(unauthorized.response.status).toBe(401);

        const invalid = await api(
            "POST",
            "/api/reports",
            {
                ...reportBody,
                type: "INVALID",
                species: "",
                occurredAt: "2026-02-30",
                latitude: 91,
                longitude: -181,
                city: "",
            },
            ownerLogin.cookie,
        );
        expect(invalid.response.status).toBe(400);
        expect(invalid.data.errors[0].code).toBe("INVALID_REPORT");

        const unsupported = await fetch(
            `${process.env.API_TEST_URL}/api/reports`,
            {
                method: "POST",
                headers: { "content-type": "text/plain" },
                body: "{}",
            },
        );
        expect(unsupported.status).toBe(401);
    });

    it("creates, reads, updates, and lists an owned report", async () => {
        const created = await api(
            "POST",
            "/api/reports",
            reportBody,
            ownerLogin.cookie,
        );
        expect(created.response.status).toBe(201);
        reportId = created.data.data.id;

        const detail = await api("GET", `/api/reports/${reportId}`);
        expect(detail.response.status).toBe(200);
        expect(detail.data.data.latitude).toBe(40.25);
        expect(detail.data.data.longitude).toBe(-111.65);

        const updated = await api(
            "PUT",
            `/api/reports/${reportId}`,
            { ...reportBody, caseStatus: "RESOLVED" },
            ownerLogin.cookie,
        );
        expect(updated.response.status).toBe(200);
        expect(updated.data.data.caseStatus).toBe("RESOLVED");

        const mine = await api(
            "GET",
            "/api/me/reports",
            undefined,
            ownerLogin.cookie,
        );
        expect(mine.response.status).toBe(200);
        expect(
            mine.data.data.some(
                (report: { id: number }) => report.id === reportId,
            ),
        ).toBe(true);
    });

    it("blocks another account from updating or deleting", async () => {
        const wrongUpdate = await api(
            "PUT",
            `/api/reports/${reportId}`,
            reportBody,
            visitorLogin.cookie,
        );
        expect(wrongUpdate.response.status).toBe(404);

        const wrongDelete = await api(
            "DELETE",
            `/api/reports/${reportId}`,
            undefined,
            visitorLogin.cookie,
        );
        expect(wrongDelete.response.status).toBe(404);
    });

    it("blocks deleting a resolved owned report", async () => {
        const deleted = await api(
            "DELETE",
            `/api/reports/${reportId}`,
            undefined,
            ownerLogin.cookie,
        );
        expect(deleted.response.status).toBe(409);

        const ownerUpdate = await api(
            "PUT",
            `/api/reports/${reportId}`,
            reportBody,
            ownerLogin.cookie,
        );
        expect(ownerUpdate.response.status).toBe(409);
    });

    it("links updates to an origin report and cascades resolution to care updates", async () => {
        const origin = await api(
            "POST",
            "/api/reports",
            {
                ...reportBody,
                petName: "Origin Cascade Test",
                description: "API TEST: origin cascade",
            },
            ownerLogin.cookie,
        );
        expect(origin.response.status).toBe(201);
        originReportId = origin.data.data.id;

        const careUpdate = await api(
            "POST",
            "/api/reports",
            {
                ...reportBody,
                type: "TEMPORARY_CARE",
                petName: null,
                description: "API TEST: care cascade",
                originId: originReportId,
            },
            ownerLogin.cookie,
        );
        expect(careUpdate.response.status).toBe(201);
        careUpdateId = careUpdate.data.data.id;
        expect(careUpdate.data.data.originReportId).toBe(originReportId);

        const spottedUpdate = await api(
            "POST",
            "/api/reports",
            {
                ...reportBody,
                type: "SPOTTED",
                petName: null,
                description: "API TEST: spotted cascade",
                originId: originReportId,
            },
            ownerLogin.cookie,
        );
        expect(spottedUpdate.response.status).toBe(201);
        spottedUpdateId = spottedUpdate.data.data.id;

        const resolved = await api(
            "PUT",
            `/api/reports/${originReportId}`,
            {
                ...reportBody,
                petName: "Origin Cascade Test",
                description: "API TEST: origin cascade",
                caseStatus: "RESOLVED",
                originReportId: null,
            },
            ownerLogin.cookie,
        );
        expect(resolved.response.status).toBe(200);
        expect(resolved.data.data.caseStatus).toBe("RESOLVED");

        const careDetail = await api(
            "GET",
            `/api/reports/${careUpdateId}`,
        );
        expect(careDetail.response.status).toBe(200);
        expect(careDetail.data.data.caseStatus).toBe("RESOLVED");

        const spottedDetail = await api(
            "GET",
            `/api/reports/${spottedUpdateId}`,
        );
        expect(spottedDetail.response.status).toBe(200);
        expect(spottedDetail.data.data.caseStatus).toBe("ACTIVE");
    });

    it("rejects invalid origin updates and malformed report filters", async () => {
        const missingOrigin = await api(
            "POST",
            "/api/reports",
            {
                ...reportBody,
                description: "API TEST: missing origin",
                originId: 2147483647,
            },
            ownerLogin.cookie,
        );
        expect(missingOrigin.response.status).toBe(404);
        expect(missingOrigin.data.errors[0].code).toBe(
            "ORIGIN_REPORT_UNAVAILABLE",
        );

        const activeOrigin = await api(
            "POST",
            "/api/reports",
            {
                ...reportBody,
                petName: "Active Invalid Update Origin",
                description: "API TEST: active invalid update origin",
            },
            ownerLogin.cookie,
        );
        expect(activeOrigin.response.status).toBe(201);
        const activeOriginId = activeOrigin.data.data.id;

        const invalidUpdateType = await api(
            "POST",
            "/api/reports",
            {
                ...reportBody,
                description: "API TEST: invalid update type",
                originId: activeOriginId,
                type: "MISSING",
            },
            ownerLogin.cookie,
        );
        expect(invalidUpdateType.response.status).toBe(400);

        for (const route of [
            "/api/reports?section=invalid",
            "/api/reports?city=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            "/api/reports?species=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            "/api/reports?dateFrom=2026-02-30",
            "/api/reports?dateTo=2026-01-01&dateFrom=2026-02-01",
            "/api/reports?caseStatus=UNKNOWN",
        ]) {
            const invalidFilter = await api("GET", route);
            expect(invalidFilter.response.status).toBe(400);
        }

        const filtered = await api(
            "GET",
            "/api/reports?section=missing&city=Provo&species=Dog&caseStatus=RESOLVED",
        );
        expect(filtered.response.status).toBe(200);
        expect(
            filtered.data.data.reports.every(
                (report: { type: string; city: string; species: string }) =>
                    report.type === "MISSING" &&
                    report.city.toLowerCase() === "provo" &&
                    report.species.toLowerCase() === "dog",
            ),
        ).toBe(true);
    });
});
