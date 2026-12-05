/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Accounts]
 *     summary: Register a new user account
 *     responses:
 *       "201":
 *         description: Account registered successfully.
 *       "400":
 *         description: Invalid account data or JSON.
 *       "409":
 *         description: Email or username already exists.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 */
export { registerAccount as POST } from "@/lib/db/controllers/accounts-controllers";
