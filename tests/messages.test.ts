import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { api, cleanupPawFinderTests, login, register } from "./test-utils";

const suffix = String(Date.now()).slice(-8);
const owner = {
    email: `api_message_owner_${suffix}@example.com`,
    username: `api_message_owner_${suffix}`,
    displayName: "Message Owner",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
const visitor = {
    email: `api_message_visitor_${suffix}@example.com`,
    username: `api_message_visitor_${suffix}`,
    displayName: "Message Visitor",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
const third = {
    email: `api_message_third_${suffix}@example.com`,
    username: `api_message_third_${suffix}`,
    displayName: "Message Third",
    preferredCity: null,
    role: "USER" as const,
    password: "TestPassword123!",
};
let ownerLogin: Awaited<ReturnType<typeof login>>;
let visitorLogin: Awaited<ReturnType<typeof login>>;
let thirdLogin: Awaited<ReturnType<typeof login>>;
let conversationId: number;

describe("Message API", () => {
    beforeAll(async () => {
        await cleanupPawFinderTests();
        await register(owner);
        await register(visitor);
        await register(third);
        ownerLogin = await login(owner);
        visitorLogin = await login(visitor);
        thirdLogin = await login(third);

        const report = await api(
            "POST",
            "/api/reports",
            {
                type: "TEMPORARY_CARE",
                caseStatus: "ACTIVE",
                species: "Dog",
                petName: null,
                description: "API TEST: message fixture",
                identifyingCharacteristics: "White",
                occurredAt: "2026-12-02",
                latitude: 40.25,
                longitude: -111.65,
                city: "Provo",
            },
            ownerLogin.cookie,
        );
        expect(report.response.status).toBe(201);

        const conversation = await api(
            "POST",
            "/api/conversations",
            { reportId: report.data.data.id },
            visitorLogin.cookie,
        );
        expect(conversation.response.status).toBe(201);
        conversationId = conversation.data.data.id;
    });

    afterAll(async () => {
        await cleanupPawFinderTests();
    });

    it("requires authentication and validates conversation and message IDs", async () => {
        const unauthorized = await api(
            "GET",
            `/api/conversations/${conversationId}/messages`,
        );
        expect(unauthorized.response.status).toBe(401);

        const invalidId = await api(
            "GET",
            "/api/conversations/not-an-id/messages",
            undefined,
            visitorLogin.cookie,
        );
        expect(invalidId.response.status).toBe(400);

        const invalidBody = await api(
            "POST",
            `/api/conversations/${conversationId}/messages`,
            { body: " " },
            visitorLogin.cookie,
        );
        expect(invalidBody.response.status).toBe(400);
    });

    it("sends and lists messages for both participants", async () => {
        const visitorMessage = await api(
            "POST",
            `/api/conversations/${conversationId}/messages`,
            { body: "API TEST: visitor message" },
            visitorLogin.cookie,
        );
        expect(visitorMessage.response.status).toBe(201);
        expect(visitorMessage.data.data.read).toBe(false);
        expect(visitorMessage.data.data.readAt).toBeNull();

        const ownerMessage = await api(
            "POST",
            `/api/conversations/${conversationId}/messages`,
            { body: "API TEST: owner reply" },
            ownerLogin.cookie,
        );
        expect(ownerMessage.response.status).toBe(201);

        const visitorList = await api(
            "GET",
            `/api/conversations/${conversationId}/messages`,
            undefined,
            visitorLogin.cookie,
        );
        expect(visitorList.response.status).toBe(200);
        expect(visitorList.data.data).toHaveLength(2);
        expect(
            visitorList.data.data.every(
                (message: { read: boolean }) =>
                    typeof message.read === "boolean",
            ),
        ).toBe(true);

        const ownerList = await api(
            "GET",
            `/api/conversations/${conversationId}/messages`,
            undefined,
            ownerLogin.cookie,
        );
        expect(ownerList.response.status).toBe(200);
    });

    it("denies third-party send and list access", async () => {
        const send = await api(
            "POST",
            `/api/conversations/${conversationId}/messages`,
            { body: "API TEST: third-party message" },
            thirdLogin.cookie,
        );
        expect(send.response.status).toBe(404);

        const list = await api(
            "GET",
            `/api/conversations/${conversationId}/messages`,
            undefined,
            thirdLogin.cookie,
        );
        expect(list.response.status).toBe(404);

        const missingConversation = await api(
            "GET",
            "/api/conversations/2147483647/messages",
            undefined,
            visitorLogin.cookie,
        );
        expect(missingConversation.response.status).toBe(404);

        const unsupportedMedia = await fetch(
            `${process.env.API_TEST_URL}/api/conversations/${conversationId}/messages`,
            {
                method: "POST",
                headers: { "content-type": "text/plain", cookie: visitorLogin.cookie },
                body: "{}",
            },
        );
        expect(unsupportedMedia.status).toBe(415);
    });
});
