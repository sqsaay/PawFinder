/**
 * @openapi
 * "/api/conversations/{id}":
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   get:
 *     tags: [Conversations]
 *     summary: Get a participant conversation (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
 *     responses:
 *       "200":
 *         description: Conversation retrieved.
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
 */
export { getConversation as GET } from "@/lib/db/controllers/conversations-controllers";
