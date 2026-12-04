/**
 * @openapi
 * /api/me/account:
 *   get:
 *     tags: [Accounts]
 *     summary: Get the signed-in account
 *     description: Authentication is required.
 *     responses:
 *       "200":
 *         description: Signed-in account retrieved successfully.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "500":
 *         description: Internal server error.
 *   put:
 *     tags: [Accounts]
 *     summary: Update the signed-in account
 *     description: Authentication is required. The signed-in account can update itself.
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
 *       "409":
 *         description: The username belongs to another account.
 *       "403":
 *         description: The signed-in user may not change their account role.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *   delete:
 *     tags: [Accounts]
 *     summary: Delete the signed-in account
 *     description: Authentication is required. The signed-in account can delete itself.
 *     responses:
 *       "200":
 *         description: Signed-in account deleted successfully.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 */
export {
    getMe as GET,
    updateMe as PUT,
    deleteMe as DELETE,
} from "@/lib/db/controllers/accounts-controllers";
