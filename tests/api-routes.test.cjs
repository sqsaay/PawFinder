const { test } = require("node:test");
const assert = require("node:assert/strict");

const baseUrl = process.env.API_TEST_URL;
if (!baseUrl) {
    throw new Error("Set API_TEST_URL to a running PawFinder server.");
}

test("private and owner-only endpoints fail closed", async () => {
    const endpoints = [
        ["POST", "/api/Report"],
        ["PUT", "/api/Report/1"],
        ["DELETE", "/api/Report/1"],
        ["GET", "/api/me/Report"],
        ["POST", "/api/Report/1/photos"],
        ["DELETE", "/api/Report/1/photos/1"],
        ["GET", "/api/Conversation"],
        ["POST", "/api/Conversation"],
        ["GET", "/api/Conversation/1"],
        ["GET", "/api/Conversation/1/messages"],
        ["POST", "/api/Conversation/1/messages"],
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
    const response = await fetch(`${baseUrl}/api/Message/1/read`, {
        method: "PATCH",
    });
    assert.equal(response.status, 404);
});

test("public endpoints reject invalid IDs and pagination before querying the database", async () => {
    for (const path of [
        "/api/Report/0",
        "/api/Report/2147483648",
        "/api/Report/invalid/Photo",
        "/api/Report?page=0",
        "/api/Report?limit=51",
    ]) {
        const response = await fetch(`${baseUrl}${path}`);
        assert.equal(response.status, 400, path);
        const json = await response.json();
        assert.equal(json.data, null);
        assert.ok(json.errors[0].code);
    }
});
