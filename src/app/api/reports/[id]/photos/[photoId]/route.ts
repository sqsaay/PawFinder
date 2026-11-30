/**
 * @openapi
 * "/api/reports/{id}/photos/{photoId}":
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *     - name: photoId
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   delete:
 *     tags: [Photos]
 *     summary: Remove photo metadata (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
 *     responses:
 *       "200":
 *         description: Photo metadata removed.
 *       "400":
 *         description: Invalid account, report ID, or photo ID.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Report or photo not found.
 *       "500":
 *         description: Internal server error.
 *       "503":
 *         description: Photo metadata removal is unavailable.
 */
export { deletePhoto as DELETE } from "@/lib/db/controllers/photos-controllers";
