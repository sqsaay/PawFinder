/**
 * @openapi
 * "/api/auth/{action}":
 *   get:
 *     tags: [Accounts]
 *     summary: Handle NextAuth session and provider GET requests
 *     responses:
 *       "200":
 *         description: NextAuth response returned successfully.
 *       "400":
 *         description: Invalid NextAuth action or request.
 *       "401":
 *         description: Authentication required.
 *       "500":
 *         description: Internal server error.
 *   post:
 *     tags: [Accounts]
 *     summary: Handle NextAuth credentials login and callbacks
 *     responses:
 *       "200":
 *         description: Authentication request processed.
 *       "400":
 *         description: Invalid login request.
 *       "401":
 *         description: Invalid credentials.
 *       "500":
 *         description: Internal server error.
 */
import { handlers } from "@/lib/auth/auth";

export const GET = handlers.GET;
export const POST = handlers.POST;
