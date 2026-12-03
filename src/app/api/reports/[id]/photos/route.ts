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
 *     summary: List a report's public photo metadata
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
 *     summary: Attach photo metadata
 *     description: Authentication and report ownership are required. No upload provider is configured.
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
