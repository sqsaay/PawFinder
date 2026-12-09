/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Accounts]
 *     summary: "🔓 PUBLIC — Register a new user account"
 *     x-required-role: PUBLIC
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/AccountInput"
 *           example:
 *             email: new.user@example.com
 *             username: new_user
 *             displayName: New User
 *             preferredCity: Provo
 *             role: USER
 *             password: TestPassword123!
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
