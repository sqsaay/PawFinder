import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getBaseUrl } from "./test-utils";

const { usePathnameMock } = vi.hoisted(() => ({
    usePathnameMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    usePathname: usePathnameMock,
}));

import ErrorPage from "../src/app/error";

describe("page error and not-found messages", () => {
    it.each([
        ["/missing", "missing pet reports", "Back to home"],
        ["/reports/new", "report form", "View your reports"],
        ["/reports/1/edit", "report for editing", "View your reports"],
        ["/reports/1", "pet report", "Browse missing pets"],
        ["/inbox/1", "conversation", "Back to inbox"],
        ["/admin", "admin dashboard", "Back to home"],
        ["/api-doc", "API documentation", "Back to admin"],
        ["/other", "this page", "Back to home"],
    ])("offers task-specific recovery for %s", (path, message, link) => {
        usePathnameMock.mockReturnValue(path);
        const html = renderToStaticMarkup(
            createElement(ErrorPage, {
                error: new Error("private diagnostic"),
                retry: vi.fn(),
            }),
        );
        expect(html).toContain(message);
        expect(html).toContain("Try again");
        expect(html).toContain(link);
        expect(html).not.toContain("private diagnostic");
    });

    it("shows a helpful page for an unknown URL", async () => {
        const response = await fetch(`${getBaseUrl()}/not-a-real-page`);
        const html = await response.text();
        expect(response.status).toBe(404);
        expect(html).toContain("Page not found");
        expect(html).toContain("Back to home");
    });

    it("shows a report-specific message for an invalid report", async () => {
        const response = await fetch(`${getBaseUrl()}/reports/not-a-number`);
        const html = await response.text();
        expect([200, 404]).toContain(response.status);
        expect(html).toContain("Report unavailable");
        expect(html).toContain("Browse sightings");
    });
});
