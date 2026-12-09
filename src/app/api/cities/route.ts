/**
 * @openapi
 * /api/cities:
 *   get:
 *     tags: [Cities]
 *     summary: "🔓 PUBLIC — Suggest matching cities"
 *     description: Normalizes the query and returns up to 10 city-level matches from the configured geocoder.
 *     x-required-role: PUBLIC
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *         example: Provo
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
export { getCities as GET } from "@/lib/db/controllers/cities-controllers";
