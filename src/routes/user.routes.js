const express = require("express");
const { profile, publicProfile, updateProfile, uploadAvatar } = require("../controllers/user.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const validate = require("../middleware/validate.middleware");
const { updateProfileSchema } = require("../validators/user.validator");

const router = express.Router();

router.get("/profile", requireAuth, profile);
router.put("/profile", requireAuth, validate(updateProfileSchema), updateProfile);
router.post("/upload-avatar", requireAuth, upload.array("avatar", 1), uploadAvatar);
router.get("/:userId/public", publicProfile);

module.exports = router;
