/**
 * @openapi
 * /api/me/reports:
 *   get:
 *     tags: [Reports]
 *     summary: List owned reports (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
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
 *       "503":
 *         description: Authentication service unavailable.
 */
export { getMyReports as GET } from "@/lib/db/controllers/reports-controllers";
