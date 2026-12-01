const express = require("express");
const multer = require("multer");
const { predictDisease } = require("../controllers/diseaseController");

const router = express.Router();
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      return callback(new Error("Upload a JPG, PNG, or WebP image."));
    }
    callback(null, true);
  },
});

router.post("/predict", upload.single("image"), predictDisease);

module.exports = router;