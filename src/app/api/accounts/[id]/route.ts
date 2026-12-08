/**
 * @openapi
 * "/api/accounts/{id}":
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   get:
 *     tags: [Accounts]
 *     summary: "🔑 USER/ADMIN — Get an account"
 *     description: Authentication is required. Admins may view any account; users may view themselves.
 *     x-required-role: USER_OR_ADMIN
 *     responses:
 *       "200":
 *         description: Account retrieved successfully.
 *       "400":
 *         description: Invalid account ID.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "500":
 *         description: Internal server error.
 *       "403":
 *         description: The signed-in user may not view this account.
 *   put:
 *     tags: [Accounts]
 *     summary: "🔑 USER/ADMIN — Update an account"
 *     description: Authentication is required. Admins may update any account; users may update themselves.
 *     x-required-role: USER_OR_ADMIN
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/AccountInput"
 *           example:
 *             email: user@example.com
 *             username: example_user
 *             displayName: Updated User
 *             preferredCity: Orem
 *             role: USER
 *             password: TestPassword123!
 *     responses:
 *       "200":
 *         description: Account updated successfully.
 *       "400":
 *         description: Invalid account ID, JSON, or account data.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "409":
 *         description: The email or username belongs to another account.
 *       "403":
 *         description: The signed-in user may not change account roles or update another account.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *   delete:
 *     tags: [Accounts]
 *     summary: "🔑 USER/ADMIN — Delete an account"
 *     description: Authentication is required. Admins may delete any account; users may delete themselves.
 *     x-required-role: USER_OR_ADMIN
 *     responses:
 *       "200":
 *         description: Account deleted successfully.
 *       "400":
 *         description: Invalid account ID.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "500":
 *         description: Internal server error.
 *       "403":
 *         description: The signed-in user may not delete this account.
 */
export {
    getAccountByIdRoute as GET,
    updateAccount as PUT,
    deleteAccount as DELETE,
} from "@/lib/db/controllers/accounts-controllers";
