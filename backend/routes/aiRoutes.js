const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { rateLimit } = require("../middleware/rateLimiter");
const { generateFarmerAssistantReply, getSessionHistory } = require("../services/geminiService");

router.get("/session", protect, (req, res) => {
  const history = getSessionHistory(req.user._id?.toString(), req.query.sessionId || null);
  return res.json({ success: true, history });
});

router.post("/farmer-assistant", protect, rateLimit, async (req, res) => {
  try {
    const { message, sessionId, weather, marketPrices, schemes, diseaseSummary } = req.body || {};

    const reply = await generateFarmerAssistantReply({
      user: req.user,
      message,
      sessionId,
      weather,
      marketPrices,
      schemes,
      diseaseSummary
    });

    return res.json({ success: true, reply });
  } catch (error) {
    console.error("Farmer assistant error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to generate an AI answer right now."
    });
  }
});

module.exports = router;
