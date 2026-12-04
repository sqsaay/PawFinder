import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, getAccountByIdMock } = vi.hoisted(() => ({
    authMock: vi.fn(),
    getAccountByIdMock: vi.fn(),
}));

vi.mock("@/lib/auth/auth", () => ({
    auth: authMock,
}));

vi.mock("@/lib/db/models/accounts-models", () => ({
    getAccountById: getAccountByIdMock,
}));

vi.mock("next/server", () => ({
    connection: vi.fn().mockResolvedValue(undefined),
}));

import { getCurrentAccount } from "@/lib/auth/access";

describe("Current account access", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns 401 data when there is no session", async () => {
        authMock.mockResolvedValue(null);

        const result = await getCurrentAccount();

        expect(result).toBeNull();
    });

    it("throws when account lookup fails so the caller can return a JSON 500", async () => {
        const consoleError = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});
        authMock.mockResolvedValue({
            user: { id: "1" },
        });
        getAccountByIdMock.mockRejectedValue(
            new Error("Simulated account database failure"),
        );

        await expect(getCurrentAccount()).rejects.toThrow(
            "Simulated account database failure",
        );
        consoleError.mockRestore();
    });
});
