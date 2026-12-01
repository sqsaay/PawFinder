/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Accounts]
 *     summary: Login with username or email (unavailable until authentication)
 *     description: Reserved for future authentication. It does not implement NextAuth or create sessions.
 *     responses:
 *       "200":
 *         description: Login credentials are valid and account data is returned.
 *       "400":
 *         description: Invalid login JSON or credentials.
 *       "401":
 *         description: Invalid username, email, or password.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *       "503":
 *         description: Login is unavailable until authentication is configured.
 */
export { login as POST } from "@/lib/db/controllers/accounts-controllers";
