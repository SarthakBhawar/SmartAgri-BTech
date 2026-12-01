const express = require("express");
const { getSchemeVideos } = require("../controllers/youtubeController");

const router = express.Router();

router.get("/scheme-videos", getSchemeVideos);

module.exports = router;
