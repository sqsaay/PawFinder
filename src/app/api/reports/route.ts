/**
 * @openapi
 * components:
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       required:
 *         - code
 *         - message
 *       properties:
 *         code:
 *           type: string
 *         message:
 *           type: string
 *         fieldErrors:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *               message:
 *                 type: string
 *     ApiResponse:
 *       type: object
 *       required:
 *         - statusCode
 *         - message
 *         - data
 *         - errors
 *       properties:
 *         statusCode:
 *           type: integer
 *         message:
 *           type: string
 *         data:
 *           nullable: true
 *         errors:
 *           type: array
 *           nullable: true
 *           items:
 *             type: object
 *             required: [code, message]
 *             properties:
 *               code:
 *                 type: string
 *               message:
 *                 type: string
 *               fieldErrors:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     field:
 *                       type: string
 *                     message:
 *                       type: string
 *     ReportInput:
 *       type: object
 *       required:
 *         - type
 *         - caseStatus
 *         - species
 *         - petName
 *         - description
 *         - identifyingCharacteristics
 *         - occurredAt
 *         - latitude
 *         - longitude
 *         - city
 *       properties:
 *         type:
 *           type: string
 *           enum:
 *             - MISSING
 *             - SPOTTED
 *             - TEMPORARY_CARE
 *         caseStatus:
 *           type: string
 *           enum:
 *             - ACTIVE
 *             - RESOLVED
 *         species:
 *           type: string
 *           minLength: 1
 *         petName:
 *           type: string
 *           nullable: true
 *           minLength: 1
 *         description:
 *           type: string
 *           minLength: 1
 *         identifyingCharacteristics:
 *           type: string
 *           nullable: true
 *           minLength: 1
 *         occurredAt:
 *           type: string
 *           description: ISO date or timestamp with timezone.
 *         latitude:
 *           type: number
 *           minimum: -90
 *           maximum: 90
 *         longitude:
 *           type: number
 *           minimum: -180
 *           maximum: 180
 *         city:
 *           type: string
 *           minLength: 1
 *     Report:
 *       allOf:
 *         - type: object
 *           required: [type, caseStatus, species, petName, description, identifyingCharacteristics, occurredAt, latitude, longitude, city]
 *           properties:
 *             type:
 *               type: string
 *               enum: [MISSING, SPOTTED, TEMPORARY_CARE]
 *             caseStatus:
 *               type: string
 *               enum: [ACTIVE, RESOLVED]
 *             species:
 *               type: string
 *               minLength: 1
 *             petName:
 *               type: string
 *               nullable: true
 *               minLength: 1
 *             description:
 *               type: string
 *               minLength: 1
 *             identifyingCharacteristics:
 *               type: string
 *               nullable: true
 *               minLength: 1
 *             occurredAt:
 *               type: string
 *               description: ISO date or timestamp with timezone.
 *             latitude:
 *               type: number
 *               minimum: -90
 *               maximum: 90
 *             longitude:
 *               type: number
 *               minimum: -180
 *               maximum: 180
 *             city:
 *               type: string
 *               minLength: 1
 *         - type: object
 *           required:
 *             - id
 *             - authorId
 *             - createdAt
 *             - updatedAt
 *           properties:
 *             id:
 *               type: integer
 *             authorId:
 *               type: integer
 *             createdAt:
 *               type: string
 *               format: date-time
 *             updatedAt:
 *               type: string
 *               format: date-time
 *     Photo:
 *       type: object
 *       required:
 *         - id
 *         - reportId
 *         - storageKey
 *         - altText
 *         - sortOrder
 *         - createdAt
 *       properties:
 *         id:
 *           type: integer
 *         reportId:
 *           type: integer
 *         storageKey:
 *           type: string
 *         altText:
 *           type: string
 *         sortOrder:
 *           type: integer
 *           minimum: 0
 *         createdAt:
 *           type: string
 *           format: date-time
 *     Conversation:
 *       type: object
 *       required:
 *         - id
 *         - reportId
 *         - initiatorId
 *         - authorId
 *         - createdAt
 *       properties:
 *         id:
 *           type: integer
 *         reportId:
 *           type: integer
 *         initiatorId:
 *           type: integer
 *         authorId:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 *     Message:
 *       type: object
 *       required:
 *         - id
 *         - conversationId
 *         - senderId
 *         - body
 *         - sentAt
 *         - readAt
 *         - read
 *       properties:
 *         id:
 *           type: integer
 *         conversationId:
 *           type: integer
 *         senderId:
 *           type: integer
 *         body:
 *           type: string
 *         sentAt:
 *           type: string
 *           format: date-time
 *         readAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         read:
 *           type: boolean
 *           description: True when readAt is set.
 *   parameters:
 *     Id:
 *       name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *     PhotoId:
 *       name: photoId
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   responses:
 *     Unavailable:
 *       description: Authentication is not configured; no private data is returned and
 *         no changes are made.
 *     BadRequest:
 *       description: Invalid identifier or pagination parameter.
 *     NotFound:
 *       description: Report not found.
 *     ServerError:
 *       description: Database or server error.
 * /api/reports:
 *   get:
 *     tags: [Reports]
 *     summary: Search public reports
 *     parameters:
 *       - name: query
 *         in: query
 *         schema:
 *           type: string
 *         description: Case-insensitive literal search.
 *       - name: section
 *         in: query
 *         schema:
 *           type: string
 *           enum: [missing, spotted]
 *         description: Missing reports or Spotted/In temporary care reports.
 *       - name: city
 *         in: query
 *         schema:
 *           type: string
 *         description: Exact city match; use all or omit to include all locations.
 *       - name: species
 *         in: query
 *         schema:
 *           type: string
 *         description: Case-insensitive exact species match.
 *       - name: dateFrom
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Include reports occurring on or after this date.
 *       - name: dateTo
 *         in: query
 *         schema:
 *           type: string
 *           format: date
 *         description: Include reports occurring on or before this date.
 *       - name: caseStatus
 *         in: query
 *         schema:
 *           type: string
 *           enum: [ACTIVE, RESOLVED]
 *         description: Filter by case status.
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 6
 *     responses:
 *       "200":
 *         description: Reports and pagination, sorted by occurrence date descending.
 *       "400":
 *         description: Invalid query parameters.
 *       "500":
 *         description: Internal server error.
 *   post:
 *     tags: [Reports]
 *     summary: Create a report (unavailable until authentication)
 *     description: Currently returns 503. Other responses describe intended behavior after authentication is connected.
 *     responses:
 *       "201":
 *         description: Report created successfully.
 *       "400":
 *         description: Invalid account, JSON, or report data.
 *       "401":
 *         description: Authentication required.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *       "503":
 *         description: Report creation is unavailable.
 */
export {
    getReports as GET,
    createReport as POST,
} from "@/lib/db/controllers/reports-controllers";
