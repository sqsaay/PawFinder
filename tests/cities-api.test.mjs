import assert from "node:assert/strict";
import { test } from "node:test";

const baseUrl = process.env.API_TEST_URL;
if (!baseUrl) {
    throw new Error("Set API_TEST_URL to a running PawFinder server.");
}

test("city suggestions reject missing, short, and oversized queries", async () => {
    const urls = [
        "/api/cities",
        `/api/cities?${new URLSearchParams({ query: "  " })}`,
        `/api/cities?${new URLSearchParams({ query: "ab" })}`,
        `/api/cities?${new URLSearchParams({ query: "a".repeat(161) })}`,
    ];

    for (const path of urls) {
        const response = await fetch(`${baseUrl}${path}`);
        assert.equal(response.status, 400, path);
        const json = await response.json();
        assert.match(json.error, /3 and 160 characters/);
    }
});
