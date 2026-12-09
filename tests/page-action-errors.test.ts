import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
    getReportByIdMock,
    getReportsCountMock,
    getCurrentAccountMock,
    requireAccountAdminMock,
    getAdminReportsMock,
    getAdminReportsCountMock,
    getAdminAccountsMock,
    getAccountsCountMock,
    getConversationsMock,
} = vi.hoisted(() => ({
    getReportByIdMock: vi.fn(),
    getReportsCountMock: vi.fn(),
    getCurrentAccountMock: vi.fn(),
    requireAccountAdminMock: vi.fn(),
    getAdminReportsMock: vi.fn(),
    getAdminReportsCountMock: vi.fn(),
    getAdminAccountsMock: vi.fn(),
    getAccountsCountMock: vi.fn(),
    getConversationsMock: vi.fn(),
}));

vi.mock("@/lib/db/models/reports-models", () => ({
    getReportById: getReportByIdMock,
    getReportsCount: getReportsCountMock,
    getAdminPaginatedReports: getAdminReportsMock,
    getAdminReportsCount: getAdminReportsCountMock,
}));

vi.mock("@/lib/db/models/accounts-models", () => ({
    getPaginatedAccounts: getAdminAccountsMock,
    getAccountsCount: getAccountsCountMock,
}));

vi.mock("@/lib/db/models/conversations-models", () => ({
    getAllConversations: getConversationsMock,
}));

vi.mock("@/lib/auth/auth", () => ({
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
}));

vi.mock("next-auth", () => ({
    AuthError: class AuthError extends Error {},
}));

vi.mock("@/lib/auth/access", () => ({
    getCurrentAccount: getCurrentAccountMock,
    requireAccountAdmin: requireAccountAdminMock,
}));

import {
    getPublicReportsCountAction,
    getReportAction,
    getAdminReportsAction,
} from "@/lib/actions/reports-actions";
import { getAdminAccountsAction } from "@/lib/actions/accounts-actions";
import { getConversationsAction } from "@/lib/actions/conversations-actions";

describe("page data failures", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
        getCurrentAccountMock.mockResolvedValue({ id: 1 });
        requireAccountAdminMock.mockResolvedValue({ id: 1, role: "ADMIN" });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("keeps a missing report distinct from a database error", async () => {
        getReportByIdMock.mockResolvedValueOnce(null);
        await expect(getReportAction(1)).resolves.toBeNull();

        getReportByIdMock.mockRejectedValueOnce(
            new Error("database unavailable"),
        );
        await expect(getReportAction(1)).rejects.toThrow(
            "database unavailable",
        );
    });

    it("does not turn a report count failure into an empty listing", async () => {
        getReportsCountMock.mockRejectedValueOnce(
            new Error("database unavailable"),
        );
        await expect(getPublicReportsCountAction({})).rejects.toThrow(
            "database unavailable",
        );
    });

    it("does not turn admin data failures into empty tables", async () => {
        getAdminReportsMock.mockRejectedValueOnce(
            new Error("reports unavailable"),
        );
        getAdminReportsCountMock.mockResolvedValueOnce(0);
        await expect(
            getAdminReportsAction({
                query: "",
                type: "ALL",
                caseStatus: "ALL",
                page: 1,
                limit: 10,
            }),
        ).rejects.toThrow("reports unavailable");

        getAdminAccountsMock.mockRejectedValueOnce(
            new Error("accounts unavailable"),
        );
        getAccountsCountMock.mockResolvedValueOnce(0);
        await expect(
            getAdminAccountsAction({
                query: "",
                role: "ALL",
                page: 1,
                limit: 10,
            }),
        ).rejects.toThrow("accounts unavailable");
    });

    it("lets the inbox show its existing error state when loading fails", async () => {
        getConversationsMock.mockRejectedValueOnce(
            new Error("inbox unavailable"),
        );
        await expect(getConversationsAction()).rejects.toThrow(
            "inbox unavailable",
        );
    });
});
