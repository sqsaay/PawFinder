import { describe, expect, it } from "vitest";
import { api } from "./test-utils";

describe("Location search API", () => {
    it("rejects short and invalid POST bodies", async () => {
        const short = await api("POST", "/api/location-search", {
            query: "ab",
        });
        expect(short.response.status).toBe(400);

        const missing = await api("POST", "/api/location-search", {});
        expect(missing.response.status).toBe(400);

        const unsupportedMethod = await api("GET", "/api/location-search");
        expect(unsupportedMethod.response.status).toBe(405);

        const unsupportedMedia = await fetch(
            `${process.env.API_TEST_URL}/api/location-search`,
            {
                method: "POST",
                headers: { "content-type": "text/plain" },
                body: "{}",
            },
        );
        expect(unsupportedMedia.status).toBe(415);
    });

    it("returns results or a documented unconfigured response", async () => {
        const searched = await api("POST", "/api/location-search", {
            query: "Provo Utah",
        });
        expect([200, 502, 503]).toContain(searched.response.status);
    });
});
