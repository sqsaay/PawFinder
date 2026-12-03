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
 *     summary: Get a public report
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
 *     summary: Replace an owned report
 *     description: Authentication is required and the signed-in account must own the report.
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
 *     summary: Delete an owned report
 *     description: Authentication is required and the signed-in account must own the report.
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
