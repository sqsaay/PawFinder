import type {
    LocationSearchResult,
    LocationSearchProviderResult,
} from "@/lib/db/interfaces/location-search";
import { toLocation } from "@/lib/utils/location-helpers";

const publicEndpoint = "https://nominatim.openstreetmap.org/search";
const cache = new Map<
    string,
    { expires: number; results: LocationSearchResult[] }
>();
let nextRequestAt = 0;

// Search public map locations for report location fields.
// Example use is in the report form location picker.
export async function searchLocations(request: Request) {
    const contentType = request.headers
        .get("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase();
    if (contentType !== "application/json") {
        return Response.json(
            {
                error: "Expected application/json.",
            },
            { status: 415 },
        );
    }
    const body = await request.json().catch(() => null);
    let query = "";
    if (typeof body?.query === "string") {
        query = body.query.trim().replace(/\s+/g, " ");
    }
    if (query.length < 3 || query.length > 160) {
        return Response.json(
            { error: "Enter a place or address between 3 and 160 characters." },
            { status: 400 },
        );
    }

    const configuredEndpoint = process.env.PAWFINDER_GEOCODER_URL;
    const isDevelopment = process.env.NODE_ENV === "development";
    if (!configuredEndpoint && !isDevelopment) {
        return Response.json(
            {
                error: "Address search is not configured. You can still use the map.",
            },
            { status: 503 },
        );
    }

    try {
        const url = new URL(configuredEndpoint || publicEndpoint);
        if (url.hostname === "nominatim.openstreetmap.org" && !isDevelopment) {
            return Response.json(
                {
                    error: "Address search is not configured. You can still use the map.",
                },
                { status: 503 },
            );
        }

        const now = Date.now();
        const key = `${url.href}|${query.toLowerCase()}`;
        const cached = cache.get(key);
        if (cached && cached.expires > now) {
            return Response.json({ results: cached.results });
        }

        if (now < nextRequestAt) {
            return Response.json(
                { error: "Please wait a moment before searching again." },
                { status: 429, headers: { "Retry-After": "1" } },
            );
        }
        nextRequestAt = now + 1_000;

        url.searchParams.set("q", query);
        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("limit", "5");
        const response = await fetch(url, {
            headers: {
                Accept: "application/json",
                "User-Agent":
                    "PawFinder/0.1 (https://github.com/sqsaay/PawFinder)",
            },
            signal: AbortSignal.timeout(7_000),
            cache: "no-store",
        });
        if (!response.ok) throw new Error("Location provider unavailable");

        const places =
            (await response.json()) as LocationSearchProviderResult[];
        const results = places
            .map(toLocation)
            .filter((place) => place !== null);
        if (cache.size >= 64) {
            const oldest = cache.keys().next().value;
            if (oldest !== undefined) cache.delete(oldest);
        }
        cache.set(key, { expires: Date.now() + 10 * 60_000, results });
        return Response.json({ results });
    } catch {
        return Response.json(
            {
                error: "Address search is unavailable. Try again or choose a point on the map.",
            },
            { status: 502 },
        );
    }
}
