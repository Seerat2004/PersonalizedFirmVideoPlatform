
const pool = require("../config/db");

const authorizeFirmAccess = async (req, res, next) => {
    try {
        // Get authenticated user ID from JWT middleware
        const userId = req.user.userId;

        // Get requested firm ID from URL
        const firmId = req.params.firmId;

        // Validate firm ID
        if (!firmId || !/^\d+$/.test(firmId)) {
            return res.status(400).json({
                message: "Invalid firm ID"
            });
        }

        // Check whether this user is assigned to this firm
        const result = await pool.query(
            `SELECT 1
             FROM user_firms
             WHERE user_id = $1 AND firm_id = $2`,
            [userId, firmId]
        );

        // Reject unauthorized access
        if (result.rows.length === 0) {
            return res.status(403).json({
                message: "You are not authorized to access this firm"
            });
        }

        // Access is authorized
        next();

    } catch (error) {
        console.error("Firm authorization error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = authorizeFirmAccess;
