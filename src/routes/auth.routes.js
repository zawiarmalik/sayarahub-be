const express = require("express");
const validate = require("../middleware/validate.middleware");
const { loginSchema, registerSchema } = require("../validators/auth.validator");
const controller = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", validate(registerSchema), controller.register);
router.post("/login", validate(loginSchema), controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);
router.post("/verify-email", controller.verifyEmail);
router.post("/forgot-password", controller.forgotPassword);
router.post("/reset-password", controller.resetPassword);

module.exports = router;
