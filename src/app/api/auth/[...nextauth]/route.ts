/**
 * @openapi
 * "/api/auth/{action}":
 *   get:
 *     tags: [Accounts]
 *     summary: "🔓 PUBLIC/USER — Handle NextAuth session and provider GET requests"
 *     x-required-role: PUBLIC_OR_USER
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
 *     summary: "🔓 PUBLIC/USER — Handle NextAuth credentials login and callbacks"
 *     x-required-role: PUBLIC_OR_USER
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required: [csrfToken, identifier, password, callbackUrl, redirect]
 *             properties:
 *               csrfToken:
 *                 type: string
 *                 example: csrf-token
 *               identifier:
 *                 type: string
 *                 example: admin
 *               password:
 *                 type: string
 *                 format: password
 *                 example: TestPassword123!
 *               callbackUrl:
 *                 type: string
 *                 example: /dashboard
 *               redirect:
 *                 type: string
 *                 enum: ["true", "false"]
 *                 example: "false"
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
