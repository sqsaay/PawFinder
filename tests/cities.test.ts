import { afterEach, describe, expect, it, vi } from "vitest";
import { getCities as GET } from "../src/lib/db/controllers/cities-controllers";

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

describe("Cities API", () => {
    it("rejects queries outside the supported length without calling the provider", async () => {
        vi.stubEnv("NODE_ENV", "production");
        const providerFetch = vi.fn();
        vi.stubGlobal("fetch", providerFetch);

        for (const query of [null, "  ", "ab", "a".repeat(161)]) {
            const url = new URL("http://localhost/api/cities");
            if (query !== null) url.searchParams.set("query", query);

            const response = await GET(new Request(url));

            expect(response.status).toBe(400);
            expect(await response.json()).toEqual({
                error: "Enter a city query between 3 and 160 characters.",
            });
        }

        expect(providerFetch).not.toHaveBeenCalled();
    });

    it("normalizes the query and returns unique city-level suggestions", async () => {
        vi.stubEnv("NODE_ENV", "production");
        vi.stubEnv("PAWFINDER_GEOCODER_URL", "https://geocoder.test/search");
        const providerFetch = vi.fn<typeof fetch>().mockResolvedValue(
            Response.json([
                {
                    place_id: 1,
                    addresstype: "city",
                    address: { city: " Provo ", country: " United States " },
                },
                {
                    place_id: 2,
                    type: "town",
                    address: { town: "provo", country: "united states" },
                },
                {
                    place_id: 3,
                    addresstype: "road",
                    address: { city: "Main Street", country: "United States" },
                },
                {
                    place_id: 4,
                    addresstype: "village",
                    address: { village: "Springfield", country: " " },
                },
            ]),
        );
        vi.stubGlobal("fetch", providerFetch);

        const response = await GET(
            new Request(
                "http://localhost/api/cities?query=%20%20%EF%BC%B0%EF%BD%92%EF%BD%8F%EF%BD%96%EF%BD%8F%20%20%20Utah%20%20",
            ),
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
            results: [
                {
                    id: 1,
                    name: "Provo",
                    country: "United States",
                    label: "Provo, United States",
                },
                {
                    id: 4,
                    name: "Springfield",
                    country: null,
                    label: "Springfield",
                },
            ],
        });

        const calledUrl = new URL(String(providerFetch.mock.calls[0][0]));
        expect(calledUrl.searchParams.get("q")).toBe("Provo Utah");
        expect(calledUrl.searchParams.get("format")).toBe("jsonv2");
        expect(calledUrl.searchParams.get("limit")).toBe("10");
        expect(calledUrl.searchParams.get("addressdetails")).toBe("1");
    });

    it("limits the results to ten suggestions", async () => {
        vi.stubEnv("NODE_ENV", "production");
        vi.stubEnv("PAWFINDER_GEOCODER_URL", "https://geocoder.test/search");
        vi.stubGlobal(
            "fetch",
            vi.fn<typeof fetch>().mockResolvedValue(
                Response.json(
                    Array.from({ length: 12 }, (_, index) => ({
                        place_id: index + 1,
                        addresstype: "city",
                        address: { city: `City ${index + 1}` },
                    })),
                ),
            ),
        );

        const response = await GET(
            new Request("http://localhost/api/cities?query=City"),
        );
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.results).toHaveLength(10);
    });

    it("returns an explicit unconfigured response outside development", async () => {
        vi.stubEnv("NODE_ENV", "production");
        vi.stubEnv("PAWFINDER_GEOCODER_URL", "");
        const providerFetch = vi.fn();
        vi.stubGlobal("fetch", providerFetch);

        const response = await GET(
            new Request("http://localhost/api/cities?query=Provo"),
        );

        expect(response.status).toBe(503);
        expect(await response.json()).toEqual({
            error: "City search is not configured.",
        });
        expect(providerFetch).not.toHaveBeenCalled();
    });

    it("reports provider failures as unavailable", async () => {
        vi.stubEnv("NODE_ENV", "production");
        vi.stubEnv("PAWFINDER_GEOCODER_URL", "https://geocoder.test/search");
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.stubGlobal(
            "fetch",
            vi.fn<typeof fetch>().mockResolvedValue(
                new Response(null, { status: 503 }),
            ),
        );

        const response = await GET(
            new Request("http://localhost/api/cities?query=Provo"),
        );

        expect(response.status).toBe(502);
        expect(await response.json()).toEqual({
            error: "City search is unavailable. Try again later.",
        });
        expect(console.error).toHaveBeenCalledWith(
            "City suggestion provider request failed.",
            "Error",
        );
    });
});
