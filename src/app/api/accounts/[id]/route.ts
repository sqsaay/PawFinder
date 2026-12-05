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
 *     summary: Get an account
 *     description: Authentication is required. Admins may view any account; users may view themselves.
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
 *     summary: Update an account
 *     description: Authentication is required. Admins may update any account; users may update themselves.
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
 *       "403":
 *         description: The signed-in user may not update this account.
 *   delete:
 *     tags: [Accounts]
 *     summary: Delete an account
 *     description: Authentication is required. Admins may delete any account; users may delete themselves.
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
