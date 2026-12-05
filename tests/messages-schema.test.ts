import { describe, expect, it } from "vitest";
import { existingMessageSchema } from "../src/lib/db/models/schemas/messages-schemas";

describe("Message database schema", () => {
    it("requires the persisted read boolean", () => {
        const row = {
            id: 1,
            conversationId: 2,
            senderId: 3,
            body: "Test message",
            sentAt: "2026-12-05T12:00:00.000Z",
            readAt: null,
        };

        expect(existingMessageSchema.safeParse(row).success).toBe(false);
    });
});
