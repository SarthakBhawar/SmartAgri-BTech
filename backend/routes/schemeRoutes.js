const express = require("express");
const router = express.Router();
const schemeController = require("../controllers/schemeController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Public endpoints for farmers
router.get("/", schemeController.getSchemes);
router.get("/:id", schemeController.getSchemeById);

// Admin endpoints to add, edit, and delete schemes in MongoDB
router.post("/", protect, adminOnly, schemeController.createScheme);
router.put("/:id", protect, adminOnly, schemeController.updateScheme);
router.delete("/:id", protect, adminOnly, schemeController.deleteScheme);

module.exports = router;