const express = require("express");
const router = express.Router();

const {
  generatePromotionalVideo,
} = require("../services/promotionalVideoService");

const authenticateToken = require("../middleware/authMiddleware");

// POST /api/generate/:firmId
router.post("/:firmId", authenticateToken, async (req, res) => {
  try {
    const firmId = Number(req.params.firmId);

    if (!Number.isInteger(firmId) || firmId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid firm ID.",
      });
    }

    console.log("Promotional video generation requested for firm:", firmId);

    const result = await generatePromotionalVideo(firmId);

    return res.status(200).json({
      success: true,
      message: "Promotional video generated successfully.",
      data: result,
    });
  } catch (error) {
    console.error("Promotional video generation error:", error);

    const statusCode = error.message.includes("not found") ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: "Failed to generate promotional video.",
      error: error.message,
    });
  }
});

module.exports = router;
