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
const publicEndpoint = "https://nominatim.openstreetmap.org/search";
const cityTypes = new Set([
    "city",
    "town",
    "village",
    "municipality",
    "hamlet",
]);

type CitySuggestion = {
    id: number;
    name: string;
    country: string | null;
    label: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function toCitySuggestion(value: unknown): CitySuggestion | null {
    if (!isRecord(value)) return null;
    const address = isRecord(value.address) ? value.address : null;
    const type =
        typeof value.addresstype === "string" ? value.addresstype : value.type;
    if (!address || typeof type !== "string" || !cityTypes.has(type)) {
        return null;
    }

    const name = ["city", "town", "village", "municipality", "hamlet"]
        .map((key) => address[key])
        .find(
            (item): item is string =>
                typeof item === "string" && item.trim().length > 0,
        )
        ?.trim();
    if (
        !name ||
        typeof value.place_id !== "number" ||
        !Number.isSafeInteger(value.place_id)
    ) {
        return null;
    }

    const country =
        typeof address.country === "string" && address.country.trim()
            ? address.country.trim()
            : null;
    return {
        id: value.place_id,
        name,
        country,
        label: country ? `${name}, ${country}` : name,
    };
}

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
            .map(toCitySuggestion)
            .filter((city): city is CitySuggestion => city !== null)
            .filter((city) => {
                const key = `${city.name.toLowerCase()}|${city.country?.toLowerCase() ?? ""}`;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            })
            .slice(0, 10);

        return Response.json({ results });
    } catch (error) {
        console.error(
            "City suggestion provider request failed.",
            error instanceof Error ? error.name : "UnknownError",
        );
        return Response.json(
            { error: "City search is unavailable. Try again later." },
            { status: 502 },
        );
    }
}
