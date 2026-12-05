/**
 * @openapi
 * /api/conversations:
 *   get:
 *     tags: [Conversations]
 *     summary: List participant conversations
 *     description: Authentication is required and only conversations for the signed-in account are returned.
 *     responses:
 *       "200":
 *         description: Conversations retrieved.
 *       "400":
 *         description: Invalid account.
 *       "401":
 *         description: Authentication required.
 *       "500":
 *         description: Internal server error.
 *   post:
 *     tags: [Conversations]
 *     summary: Start a conversation
 *     description: Authentication is required. The signed-in account becomes the initiator.
 *     responses:
 *       "201":
 *         description: Conversation created.
 *       "400":
 *         description: Invalid account, JSON, or conversation data.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Report not found or belongs to the initiator.
 *       "409":
 *         description: Conversation for this report already exists.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 */
export {
    getConversations as GET,
    createConversation as POST,
} from "@/lib/db/controllers/conversations-controllers";
