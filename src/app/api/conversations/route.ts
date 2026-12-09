/**
 * @openapi
 * /api/conversations:
 *   get:
 *     tags: [Conversations]
 *     summary: "🔑 USER — List participant conversations"
 *     description: Authentication is required and only conversations for the signed-in account are returned.
 *     x-required-role: USER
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
 *     summary: "🔑 USER — Start a conversation"
 *     description: Authentication is required. The signed-in account becomes the initiator.
 *     x-required-role: USER
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reportId]
 *             properties:
 *               reportId:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1
 *           example:
 *             reportId: 1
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
