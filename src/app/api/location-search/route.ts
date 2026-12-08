/**
 * @openapi
 * /api/location-search:
 *   post:
 *     tags: [Locations]
 *     summary: "🔓 PUBLIC — Search public locations"
 *     description: Search a public geocoder for report map locations.
 *     x-required-role: PUBLIC
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [query]
 *             properties:
 *               query:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 160
 *           example:
 *             query: Provo, Utah
 *     responses:
 *       "200":
 *         description: Matching public locations.
 *       "400":
 *         description: Query is missing or outside the supported length.
 *       "429":
 *         description: Provider rate limit delay is active.
 *       "502":
 *         description: Location provider is unavailable.
 *       "503":
 *         description: Location search is not configured.
 */
export { searchLocations as POST } from "@/lib/db/controllers/location-search-controllers";
