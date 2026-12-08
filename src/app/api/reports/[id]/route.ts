/**
 * @openapi
 * "/api/reports/{id}":
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   get:
 *     tags: [Reports]
 *     summary: "🔓 PUBLIC — Get a public report"
 *     x-required-role: PUBLIC
 *     responses:
 *       "200":
 *         description: Report details.
 *       "400":
 *         description: Invalid report ID.
 *       "404":
 *         description: Report not found.
 *       "500":
 *         description: Internal server error.
 *   put:
 *     tags: [Reports]
 *     summary: "👤 OWNER — Replace an owned report"
 *     description: Authentication is required and the signed-in account must own the report.
 *     x-required-role: OWNER
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ReportInput"
 *           example:
 *             type: MISSING
 *             caseStatus: ACTIVE
 *             originReportId: null
 *             species: Dog
 *             petName: Scout
 *             description: Brown dog missing from the east side.
 *             identifyingCharacteristics: Blue collar and scar on left ear
 *             occurredAt: "2026-12-07T18:30:00.000Z"
 *             latitude: 40.2338
 *             longitude: -111.6585
 *             city: Provo
 *     responses:
 *       "200":
 *         description: Report updated.
 *       "400":
 *         description: Invalid account, report ID, JSON, or report data.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Report not found.
 *       "415":
 *         description: Expected application/json.
 *       "500":
 *         description: Internal server error.
 *       "403":
 *         description: The signed-in account does not own the report.
 *   delete:
 *     tags: [Reports]
 *     summary: "👤 OWNER — Delete an owned report"
 *     description: Authentication is required and the signed-in account must own the report.
 *     x-required-role: OWNER
 *     responses:
 *       "200":
 *         description: Report deleted.
 *       "400":
 *         description: Invalid account or report ID.
 *       "401":
 *         description: Authentication required.
 *       "404":
 *         description: Report not found.
 *       "500":
 *         description: Internal server error.
 *       "403":
 *         description: The signed-in account does not own the report.
 */
export {
    getReportById as GET,
    updateReport as PUT,
    deleteReport as DELETE,
} from "@/lib/db/controllers/reports-controllers";
