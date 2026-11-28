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
 *     summary: List private messages (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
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
 *       "503":
 *         description: Authentication is not configured.
 *   post:
 *     tags: [Messages]
 *     summary: Send a private message (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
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
 *       "503":
 *         description: Authentication is not configured.
 */
export {
    getMessages as GET,
    createMessage as POST,
} from "@/lib/db/controllers/messages-controllers";
