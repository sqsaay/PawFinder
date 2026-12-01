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
 *     summary: Get a participant conversation
 *     description: Authentication is required and the signed-in account must participate.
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
 */
export { getConversation as GET } from "@/lib/db/controllers/conversations-controllers";
