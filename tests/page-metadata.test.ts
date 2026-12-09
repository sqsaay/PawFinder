import { describe, expect, it } from "vitest";
import { getBaseUrl } from "./test-utils";

describe("page metadata", () => {
    it.each([
        ["/missing", "Missing pets | PawFinder", "Browse missing pet reports"],
        ["/spotted", "Spotted pets | PawFinder", "Browse reports of pets spotted"],
        ["/location-picker", "Location picker | PawFinder", "Find a location"],
        ["/login", "Sign in | PawFinder", "Sign in to manage your pet reports"],
        ["/register", "Create an account | PawFinder", "Join PawFinder"],
    ])("renders the title and description for %s", async (path, title, description) => {
        const response = await fetch(`${getBaseUrl()}${path}`);
        const html = await response.text();

        expect(response.status).toBe(200);
        expect(html).toContain(`<title>${title}</title>`);
        expect(html).toContain(`<meta name="description" content="${description}`);
    });

    it.each([
        ["/login", 'name="identifier"'],
        ["/register", 'name="username"'],
    ])("still renders the interactive form for %s", async (path, field) => {
        const response = await fetch(`${getBaseUrl()}${path}`);
        expect(await response.text()).toContain(field);
    });
});
