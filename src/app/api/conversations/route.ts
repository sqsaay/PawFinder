/**
 * @openapi
 * /api/conversations:
 *   get:
 *     tags: [Conversations]
 *     summary: List participant conversations (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
 *     responses:
 *       "200":
 *         description: Conversations retrieved.
 *       "400":
 *         description: Invalid account.
 *       "401":
 *         description: Authentication required.
 *       "500":
 *         description: Internal server error.
 *       "503":
 *         description: Authentication is not configured.
 *   post:
 *     tags: [Conversations]
 *     summary: Start a conversation (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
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
 *       "503":
 *         description: Authentication is not configured.
 */
export {
    getConversations as GET,
    createConversation as POST,
} from "@/lib/db/controllers/conversations-controllers";
