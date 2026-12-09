import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api, cleanupPawFinderTests, login, register } from "./test-utils";

const suffix = String(Date.now()).slice(-8);
const owner = {
    email: `api_photo_owner_${suffix}@example.com`,
    username: `api_photo_owner_${suffix}`,
    displayName: "Photo Owner",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
const visitor = {
    email: `api_photo_visitor_${suffix}@example.com`,
    username: `api_photo_visitor_${suffix}`,
    displayName: "Photo Visitor",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
let ownerLogin: Awaited<ReturnType<typeof login>>;
let visitorLogin: Awaited<ReturnType<typeof login>>;
let reportId: number;
let photoId: number;

describe("Photo API", () => {
    beforeAll(async () => {
        await cleanupPawFinderTests();
        expect((await register(owner)).response.status).toBe(201);
        expect((await register(visitor)).response.status).toBe(201);
        ownerLogin = await login(owner);
        visitorLogin = await login(visitor);

        const created = await api(
            "POST",
            "/api/reports",
            {
                type: "SPOTTED",
                caseStatus: "ACTIVE",
                species: "Cat",
                petName: null,
                description: "API TEST: photo fixture",
                identifyingCharacteristics: "Gray",
                occurredAt: "2026-12-02",
                latitude: 40.25,
                longitude: -111.65,
                city: "Provo",
            },
            ownerLogin.cookie,
        );
        expect(created.response.status).toBe(201);
        reportId = created.data.data.id;
    });

    afterAll(async () => {
        await cleanupPawFinderTests();
    });

    it("validates public photo list IDs and missing reports", async () => {
        const invalid = await api("GET", "/api/reports/not-an-id/photos");
        expect(invalid.response.status).toBe(400);

        const missing = await api("GET", "/api/reports/2147483647/photos");
        expect(missing.response.status).toBe(404);
    });

    it("requires authentication and validates photo input", async () => {
        const unauthorized = await api(
            "POST",
            `/api/reports/${reportId}/photos`,
            { storageKey: "test/photo.jpg", altText: "Test", sortOrder: 0 },
        );
        expect(unauthorized.response.status).toBe(401);

        const invalid = await api(
            "POST",
            `/api/reports/${reportId}/photos`,
            { storageKey: "", altText: "", sortOrder: -1 },
            ownerLogin.cookie,
        );
        expect(invalid.response.status).toBe(400);
        expect(invalid.data.errors[0].code).toBe("INVALID_PHOTO");
    });

    it("creates, lists, and deletes a photo for the report owner", async () => {
        const wrongOwner = await api(
            "POST",
            `/api/reports/${reportId}/photos`,
            { storageKey: "test/photo.jpg", altText: "Test", sortOrder: 0 },
            visitorLogin.cookie,
        );
        expect(wrongOwner.response.status).toBe(404);

        const created = await api(
            "POST",
            `/api/reports/${reportId}/photos`,
            {
                storageKey: "api-test/photo.jpg",
                altText: "API test photo",
                sortOrder: 0,
            },
            ownerLogin.cookie,
        );
        expect(created.response.status).toBe(201);
        photoId = created.data.data.id;

        const listed = await api("GET", `/api/reports/${reportId}/photos`);
        expect(listed.response.status).toBe(200);
        expect(
            listed.data.data.some(
                (photo: { id: number }) => photo.id === photoId,
            ),
        ).toBe(true);

        const wrongDelete = await api(
            "DELETE",
            `/api/reports/${reportId}/photos/${photoId}`,
            undefined,
            visitorLogin.cookie,
        );
        expect(wrongDelete.response.status).toBe(404);

        const deleted = await api(
            "DELETE",
            `/api/reports/${reportId}/photos/${photoId}`,
            undefined,
            ownerLogin.cookie,
        );
        expect(deleted.response.status).toBe(200);
    });

    it("rejects invalid photo and report IDs for delete", async () => {
        const invalid = await api(
            "DELETE",
            `/api/reports/not-an-id/photos/not-an-id`,
            undefined,
            ownerLogin.cookie,
        );
        expect(invalid.response.status).toBe(400);

        const missingPhoto = await api(
            "DELETE",
            `/api/reports/${reportId}/photos/2147483647`,
            undefined,
            ownerLogin.cookie,
        );
        expect(missingPhoto.response.status).toBe(404);

        const deletedAgain = await api(
            "DELETE",
            `/api/reports/${reportId}/photos/${photoId}`,
            undefined,
            ownerLogin.cookie,
        );
        expect(deletedAgain.response.status).toBe(404);
    });
});
