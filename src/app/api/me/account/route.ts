/**
 * @openapi
 * /api/me/account:
 *   get:
 *     tags: [Accounts]
 *     summary: Get the signed-in account (unavailable until authentication)
 *     description: This route is reserved for account functionality and is not implemented yet.
 *     responses:
 *       "200":
 *         description: Signed-in account retrieved successfully.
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
 *     summary: Update the signed-in account (unavailable until authentication)
 *     description: This route is reserved for account functionality and is not implemented yet.
 *     responses:
 *       "200":
 *         description: Signed-in account updated successfully.
 *       "400":
 *         description: Invalid account JSON or account data.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "409":
 *         description: The email belongs to another account.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *       "503":
 *         description: Account updates are unavailable until authentication is configured.
 *   delete:
 *     tags: [Accounts]
 *     summary: Delete the signed-in account (unavailable until authentication)
 *     description: This route is reserved for account functionality and is not implemented yet.
 *     responses:
 *       "200":
 *         description: Signed-in account deleted successfully.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "503":
 *         description: Account deletion is unavailable until authentication is configured.
 */
export {
    getMe as GET,
    updateAccount as PUT,
    deleteAccount as DELETE,
} from "@/lib/db/controllers/accounts-controllers";
