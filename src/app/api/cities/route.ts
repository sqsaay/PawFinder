/**
 * @openapi
 * /api/cities:
 *   get:
 *     tags: [Cities]
 *     summary: Suggest matching cities
 *     description: Normalizes the query and returns up to 10 city-level matches from the configured geocoder.
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *     responses:
 *       "200":
 *         description: City suggestions.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [results]
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     required: [id, name, country, label]
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       country:
 *                         type: string
 *                         nullable: true
 *                       label:
 *                         type: string
 *       "400":
 *         description: Query is missing or outside the supported length.
 *       "502":
 *         description: City provider is unavailable or returned invalid data.
 *       "503":
 *         description: City search is not configured.
 */
import type { CitySearchSuggestion } from "@/lib/db/interfaces/cities";
import { toCitySearchSuggestion } from "@/lib/utils/cities-helpers";

const publicEndpoint = "https://nominatim.openstreetmap.org/search";

export async function GET(request: Request) {
    const rawQuery = new URL(request.url).searchParams.get("query");
    const query = rawQuery?.normalize("NFKC").trim().replace(/\s+/g, " ");
    if (!query || query.length < 3 || query.length > 160) {
        return Response.json(
            { error: "Enter a city query between 3 and 160 characters." },
            { status: 400 },
        );
    }

    const configuredEndpoint = process.env.PAWFINDER_GEOCODER_URL;
    const isDevelopment = process.env.NODE_ENV === "development";
    if (!configuredEndpoint && !isDevelopment) {
        return Response.json(
            { error: "City search is not configured." },
            { status: 503 },
        );
    }

    try {
        const url = new URL(configuredEndpoint || publicEndpoint);
        if (url.hostname === "nominatim.openstreetmap.org" && !isDevelopment) {
            return Response.json(
                { error: "City search is not configured." },
                { status: 503 },
            );
        }

        url.searchParams.set("q", query);
        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("limit", "10");
        url.searchParams.set("addressdetails", "1");

        const response = await fetch(url, {
            headers: {
                Accept: "application/json",
                "User-Agent":
                    "PawFinder/0.1 (https://github.com/sqsaay/PawFinder)",
            },
            signal: AbortSignal.timeout(7_000),
            cache: "no-store",
        });
        if (!response.ok) {
            throw new Error(`City provider returned ${response.status}`);
        }

        const providerResults: unknown = await response.json();
        if (!Array.isArray(providerResults)) {
            throw new Error("City provider returned an invalid response");
        }

        const seen = new Set<string>();
        const results = providerResults
            .map(toCitySearchSuggestion)
            .filter((city): city is CitySearchSuggestion => city !== null)
            .filter((city) => {
                const key = `${city.name.toLowerCase()}|${city.country?.toLowerCase() ?? ""}`;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            })
            .slice(0, 10);

        return Response.json({ results });
    } catch (error) {
        let errorName = "UnknownError";
        if (error instanceof Error) errorName = error.name;
        console.error(
            "City suggestion provider request failed.",
            errorName,
        );
        return Response.json(
            { error: "City search is unavailable. Try again later." },
            { status: 502 },
        );
    }
}
