import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api, cleanupPawFinderTests, login, register } from "./test-utils";

const suffix = String(Date.now()).slice(-8);
const owner = {
    email: `api_convo_owner_${suffix}@example.com`,
    username: `api_convo_owner_${suffix}`,
    displayName: "Conversation Owner",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
const visitor = {
    email: `api_convo_visitor_${suffix}@example.com`,
    username: `api_convo_visitor_${suffix}`,
    displayName: "Conversation Visitor",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
const third = {
    email: `api_convo_third_${suffix}@example.com`,
    username: `api_convo_third_${suffix}`,
    displayName: "Conversation Third",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
let ownerLogin: Awaited<ReturnType<typeof login>>;
let visitorLogin: Awaited<ReturnType<typeof login>>;
let thirdLogin: Awaited<ReturnType<typeof login>>;
let reportId: number;
let conversationId: number;

describe("Conversation API", () => {
    beforeAll(async () => {
        await cleanupPawFinderTests();
        expect((await register(owner)).response.status).toBe(201);
        expect((await register(visitor)).response.status).toBe(201);
        expect((await register(third)).response.status).toBe(201);
        ownerLogin = await login(owner);
        visitorLogin = await login(visitor);
        thirdLogin = await login(third);

        const report = await api(
            "POST",
            "/api/reports",
            {
                type: "SPOTTED",
                caseStatus: "ACTIVE",
                species: "Cat",
                petName: null,
                description: "API TEST: conversation fixture",
                identifyingCharacteristics: "Gray",
                occurredAt: "2026-12-02",
                latitude: 40.25,
                longitude: -111.65,
                city: "Provo",
            },
            ownerLogin.cookie,
        );
        expect(report.response.status).toBe(201);
        reportId = report.data.data.id;
    });

    afterAll(async () => {
        await cleanupPawFinderTests();
    });

    it("requires authentication and validates conversation data", async () => {
        const unauthorized = await api("GET", "/api/conversations");
        expect(unauthorized.response.status).toBe(401);

        const invalid = await api(
            "POST",
            "/api/conversations",
            {},
            visitorLogin.cookie,
        );
        expect(invalid.response.status).toBe(400);

        const invalidId = await api(
            "GET",
            "/api/conversations/not-an-id",
            undefined,
            visitorLogin.cookie,
        );
        expect(invalidId.response.status).toBe(400);
    });

    it("blocks report owners from starting and rejects missing reports", async () => {
        const ownerCreate = await api(
            "POST",
            "/api/conversations",
            { reportId },
            ownerLogin.cookie,
        );
        expect(ownerCreate.response.status).toBe(404);

        const missing = await api(
            "POST",
            "/api/conversations",
            { reportId: 2147483647 },
            visitorLogin.cookie,
        );
        expect(missing.response.status).toBe(404);
    });

    it("creates one conversation and lists it for participants", async () => {
        const created = await api(
            "POST",
            "/api/conversations",
            { reportId },
            visitorLogin.cookie,
        );
        expect(created.response.status).toBe(201);
        conversationId = created.data.data.id;

        const duplicate = await api(
            "POST",
            "/api/conversations",
            { reportId },
            visitorLogin.cookie,
        );
        expect(duplicate.response.status).toBe(409);

        const list = await api(
            "GET",
            "/api/conversations",
            undefined,
            visitorLogin.cookie,
        );
        expect(list.response.status).toBe(200);
        expect(
            list.data.data.some(
                (conversation: { id: number }) =>
                    conversation.id === conversationId,
            ),
        ).toBe(true);
    });

    it("allows participants and denies third-party access", async () => {
        const visitorGet = await api(
            "GET",
            `/api/conversations/${conversationId}`,
            undefined,
            visitorLogin.cookie,
        );
        expect(visitorGet.response.status).toBe(200);

        const ownerGet = await api(
            "GET",
            `/api/conversations/${conversationId}`,
            undefined,
            ownerLogin.cookie,
        );
        expect(ownerGet.response.status).toBe(200);

        const thirdGet = await api(
            "GET",
            `/api/conversations/${conversationId}`,
            undefined,
            thirdLogin.cookie,
        );
        expect(thirdGet.response.status).toBe(404);

        const missingConversation = await api(
            "GET",
            "/api/conversations/2147483647",
            undefined,
            visitorLogin.cookie,
        );
        expect(missingConversation.response.status).toBe(404);
    });
});
