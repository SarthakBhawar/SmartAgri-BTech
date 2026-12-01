const express = require("express");
const router = express.Router();
const advisorController = require("../controllers/advisorController");
const { protect } = require("../middleware/authMiddleware");

router.get("/latest", protect, advisorController.getLatestRecommendation);
router.post("/recommend", protect, advisorController.getRecommendation);

module.exports = router;
