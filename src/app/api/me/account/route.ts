/**
 * @openapi
 * /api/me/account:
 *   get:
 *     tags: [Accounts]
 *     summary: "🔑 USER — Get the signed-in account"
 *     description: Authentication is required.
 *     x-required-role: USER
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
 *     summary: "🔑 USER — Update the signed-in account"
 *     description: Authentication is required. The signed-in account can update itself.
 *     x-required-role: USER
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/AccountInput"
 *           example:
 *             email: user@example.com
 *             username: example_user
 *             displayName: Example User
 *             preferredCity: Provo
 *             role: USER
 *             password: TestPassword123!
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
 *         description: The email or username belongs to another account.
 *       "403":
 *         description: The signed-in user may not change their account role.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *   delete:
 *     tags: [Accounts]
 *     summary: "🔑 USER — Delete the signed-in account"
 *     description: Authentication is required. The signed-in account can delete itself.
 *     x-required-role: USER
 *     responses:
 *       "200":
 *         description: Signed-in account deleted successfully.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *   patch:
 *     tags: [Accounts]
 *     summary: "🔑 USER — Update the signed-in user's profile"
 *     description: Authentication is required. Only displayName and preferredCity can be changed.
 *     x-required-role: USER
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             additionalProperties: false
 *             properties:
 *               displayName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *               preferredCity:
 *                 type: string
 *                 maxLength: 255
 *                 nullable: true
 *           example:
 *             displayName: Example User
 *             preferredCity: Provo
 *     responses:
 *       "200":
 *         description: Signed-in user's profile updated successfully.
 *       "400":
 *         description: Invalid JSON or profile data.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Account not found.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 */
export {
    getMe as GET,
    updateMe as PUT,
    updateMyProfile as PATCH,
    deleteMe as DELETE,
} from "@/lib/db/controllers/accounts-controllers";
