/**
 * @openapi
 * /api/me/reports:
 *   get:
 *     tags: [Reports]
 *     summary: "🔑 USER — List owned reports"
 *     description: Authentication is required and only reports owned by the signed-in account are returned.
 *     x-required-role: USER
 *     responses:
 *       "200":
 *         description: Reports retrieved successfully.
 *       "400":
 *         description: Invalid request.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "500":
 *         description: Internal server error.
 */
export { getMyReports as GET } from "@/lib/db/controllers/reports-controllers";
