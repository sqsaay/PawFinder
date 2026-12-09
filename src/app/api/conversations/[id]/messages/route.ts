/**
 * @openapi
 * "/api/conversations/{id}/messages":
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   get:
 *     tags: [Messages]
 *     summary: "🔒 PARTICIPANT — List private messages"
 *     description: Authentication is required and the signed-in account must participate.
 *     x-required-role: PARTICIPANT
 *     responses:
 *       "200":
 *         description: Messages retrieved.
 *       "400":
 *         description: Invalid account or conversation ID.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Conversation not found or inaccessible.
 *       "500":
 *         description: Internal server error.
 *   post:
 *     tags: [Messages]
 *     summary: "🔒 PARTICIPANT — Send a private message"
 *     description: Authentication is required and the signed-in account must participate.
 *     x-required-role: PARTICIPANT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [body]
 *             properties:
 *               body:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 5000
 *           example:
 *             body: I may have seen this pet near Central Park.
 *     responses:
 *       "201":
 *         description: Message sent.
 *       "400":
 *         description: Invalid account, conversation ID, JSON, or message data.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Conversation not found or inaccessible.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 */
export {
    getMessages as GET,
    createMessage as POST,
} from "@/lib/db/controllers/messages-controllers";
