
/**
 * @swagger
 * /api/firms/{firmId}:
 *   get:
 *     summary: Get firm details
 *     description: Retrieves firm details if the authenticated user has access.
 *     tags:
 *       - Firms
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: firmId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Firm ID
 *     responses:
 *       200:
 *         description: Firm details retrieved successfully
 *       400:
 *         description: Invalid firm ID
 *       401:
 *         description: Missing or invalid JWT
 *       403:
 *         description: User is not authorized for this firm
 *       404:
 *         description: Firm not found
 */



const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeFirmAccess = require("../middleware/firmAuthorization");

// Get an authorized firm's details
router.get(
    "/:firmId",
    authenticateToken,
    authorizeFirmAccess,
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT firm_id, business_name, business_type
                 FROM firms
                 WHERE firm_id = $1`,
                [req.params.firmId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Firm not found"
                });
            }

            res.status(200).json({
                message: "Firm details retrieved successfully",
                firm: result.rows[0]
            });

        } catch (error) {
            console.error("Get firm error:", error);

            res.status(500).json({
                message: "Internal server error"
            });
        }
    }
);

module.exports = router;
