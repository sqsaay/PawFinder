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
 *     summary: List private messages
 *     description: Authentication is required and the signed-in account must participate.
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
 *     summary: Send a private message
 *     description: Authentication is required and the signed-in account must participate.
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
