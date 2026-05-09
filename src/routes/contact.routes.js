const express = require("express");
const { contactSeller, requestTestDrive } = require("../controllers/contact.controller");
const { optionalAuth } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { contactSellerSchema, testDriveSchema } = require("../validators/contact.validator");

const router = express.Router();

router.post("/seller", optionalAuth, validate(contactSellerSchema), contactSeller);
router.post("/test-drive", optionalAuth, validate(testDriveSchema), requestTestDrive);

module.exports = router;
