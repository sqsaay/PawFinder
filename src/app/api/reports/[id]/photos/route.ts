/**
 * @openapi
 * "/api/reports/{id}/photos":
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   get:
 *     tags: [Photos]
 *     summary: "🔓 PUBLIC — List a report's public photo metadata"
 *     x-required-role: PUBLIC
 *     responses:
 *       "200":
 *         description: Photo metadata in display order.
 *       "400":
 *         description: Invalid report ID.
 *       "404":
 *         description: Report not found.
 *       "500":
 *         description: Internal server error.
 *   post:
 *     tags: [Photos]
 *     summary: "👤 OWNER — Attach photo metadata"
 *     description: Authentication and report ownership are required. No upload provider is configured.
 *     x-required-role: OWNER
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [storageKey, altText, sortOrder]
 *             properties:
 *               storageKey:
 *                 type: string
 *                 minLength: 1
 *               altText:
 *                 type: string
 *                 minLength: 1
 *               sortOrder:
 *                 type: integer
 *                 minimum: 0
 *           example:
 *             storageKey: reports/scout-main-photo.jpg
 *             altText: Scout wearing a blue collar
 *             sortOrder: 0
 *     responses:
 *       "201":
 *         description: Photo metadata created.
 *       "400":
 *         description: Invalid account, report ID, JSON, or photo data.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Owned report not found.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 */
export {
    getAllPhotos as GET,
    createPhoto as POST,
} from "@/lib/db/controllers/photos-controllers";
