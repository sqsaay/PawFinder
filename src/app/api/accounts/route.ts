/**
 * @openapi
 * components:
 *   schemas:
 *     AccountInput:
 *       type: object
 *       required: [email, username, displayName, preferredCity, role, password]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         username:
 *           type: string
 *           minLength: 3
 *           maxLength: 30
 *           pattern: "^[a-zA-Z0-9_]+$"
 *         displayName:
 *           type: string
 *           minLength: 1
 *         preferredCity:
 *           type: string
 *           nullable: true
 *           minLength: 1
 *         role:
 *           type: string
 *           enum: [USER, ADMIN]
 *         password:
 *           type: string
 *           format: password
 *           minLength: 8
 *           maxLength: 128
 *     AccountLogin:
 *       type: object
 *       required: [identifier, password]
 *       properties:
 *         identifier:
 *           type: string
 *           description: Username or email address.
 *         password:
 *           type: string
 *           format: password
 *     Account:
 *       allOf:
 *         - type: object
 *           required: [email, username, displayName, preferredCity, role]
 *           properties:
 *             email:
 *               type: string
 *               format: email
 *             username:
 *               type: string
 *             displayName:
 *               type: string
 *             preferredCity:
 *               type: string
 *               nullable: true
 *             role:
 *               type: string
 *               enum: [USER, ADMIN]
 *         - type: object
 *           required: [id, createdAt]
 *           properties:
 *             id:
 *               type: integer
 *             createdAt:
 *               type: string
 *               format: date-time
 *     LoginResult:
 *       type: object
 *       required: [id, email, username, displayName, preferredCity, role, createdAt]
 *       properties:
 *         id:
 *           type: integer
 *         email:
 *           type: string
 *           format: email
 *         username:
 *           type: string
 *         displayName:
 *           type: string
 *         preferredCity:
 *           type: string
 *           nullable: true
 *         role:
 *           type: string
 *           enum: [USER, ADMIN]
 *         createdAt:
 *           type: string
 *           format: date-time
 * /api/accounts:
 *   get:
 *     tags: [Accounts]
 *     summary: "🛡️ ADMIN — List accounts"
 *     description: Administrator access is required.
 *     x-required-role: ADMIN
 *     responses:
 *       "200":
 *         description: Accounts retrieved successfully.
 *       "401":
 *         description: Authentication required.
 *       "403":
 *         description: Administrator access is required.
 *       "500":
 *         description: Internal server error.
 *   post:
 *     tags: [Accounts]
 *     summary: "🔓 PUBLIC — Register an account"
 *     description: Public registration creates a USER account.
 *     x-required-role: PUBLIC
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/AccountInput"
 *           example:
 *             email: new.user@example.com
 *             username: new_user
 *             displayName: New User
 *             preferredCity: Provo
 *             role: USER
 *             password: TestPassword123!
 *     responses:
 *       "201":
 *         description: Account created successfully.
 *       "400":
 *         description: Invalid account data or JSON.
 *       "409":
 *         description: An account already exists with that email or username.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 */
export {
    getAccount as GET,
    registerAccount as POST,
} from "@/lib/db/controllers/accounts-controllers";
