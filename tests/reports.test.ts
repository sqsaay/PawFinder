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

        for (const route of [
            "/api/reports/0",
            "/api/reports/not-an-id",
            "/api/reports/2147483648",
            "/api/reports?page=0",
            "/api/reports?limit=51",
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

    it("deletes an owned report and returns not found afterward", async () => {
        const deleted = await api(
            "DELETE",
            `/api/reports/${reportId}`,
            undefined,
            ownerLogin.cookie,
        );
        expect(deleted.response.status).toBe(200);

        const missing = await api("GET", `/api/reports/${reportId}`);
        expect(missing.response.status).toBe(404);
    });
});
