const express = require("express");
const { uploadImages } = require("../controllers/upload.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

const router = express.Router();

router.post("/images", requireAuth, upload.array("images", 10), uploadImages);

module.exports = router;
