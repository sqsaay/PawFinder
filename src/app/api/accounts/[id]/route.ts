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
 *     summary: Get an account (unavailable until authentication)
 *     description: This route is reserved for account functionality and is not implemented yet.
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
 *       "503":
 *         description: Account access is unavailable until authentication is configured.
 *   put:
 *     tags: [Accounts]
 *     summary: Update an account (unavailable until authentication)
 *     description: This route is reserved for account functionality and is not implemented yet.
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
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *       "503":
 *         description: Account updates are unavailable until authentication is configured.
 *   delete:
 *     tags: [Accounts]
 *     summary: Delete an account (unavailable until authentication)
 *     description: This route is reserved for account functionality and is not implemented yet.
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
 *       "503":
 *         description: Account deletion is unavailable until authentication is configured.
 */
export {
    getAccount as GET,
    updateAccount as PUT,
    deleteAccount as DELETE,
} from "@/lib/db/controllers/accounts-controllers";
