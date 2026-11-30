const { test } = require("node:test");
const assert = require("node:assert/strict");

const baseUrl = process.env.API_TEST_URL;
if (!baseUrl) {
    throw new Error("Set API_TEST_URL to a running PawFinder server.");
}

test("private and owner-only endpoints fail closed", async () => {
    const endpoints = [
        ["POST", "/api/reports"],
        ["PUT", "/api/reports/1"],
        ["DELETE", "/api/reports/1"],
        ["GET", "/api/me/reports"],
        ["POST", "/api/reports/1/photos"],
        ["DELETE", "/api/reports/1/photos/1"],
        ["GET", "/api/conversations"],
        ["POST", "/api/conversations"],
        ["GET", "/api/conversations/1"],
        ["GET", "/api/conversations/1/messages"],
        ["POST", "/api/conversations/1/messages"],
    ];
    for (const [method, path] of endpoints) {
        const response = await fetch(`${baseUrl}${path}`, {
            method,
            headers: { "x-account-id": "1" },
        });
        const json = await response.json();
        assert.equal(response.status, 503, `${method} ${path}`);
        assert.equal(json.errors[0].code, "AUTHENTICATION_UNAVAILABLE");
        assert.equal(json.data, null);
    }
});

test("the standalone message read route is unavailable", async () => {
    const response = await fetch(`${baseUrl}/api/messages/1/read`, {
        method: "PATCH",
    });
    assert.equal(response.status, 404);
});

test("public endpoints reject invalid IDs, pagination, and report filters before querying the database", async () => {
    for (const path of [
        "/api/reports/0",
        "/api/reports/2147483648",
        "/api/reports/invalid/photos",
        "/api/reports?page=0",
        "/api/reports?limit=51",
        "/api/reports?section=other",
        "/api/reports?caseStatus=UNKNOWN",
        "/api/reports?dateFrom=2025-02-30",
        "/api/reports?dateFrom=2025-02-02&dateTo=2025-02-01",
    ]) {
        const response = await fetch(`${baseUrl}${path}`);
        assert.equal(response.status, 400, path);
        const json = await response.json();
        assert.equal(json.data, null);
        assert.ok(json.errors[0].code);
    }
});
