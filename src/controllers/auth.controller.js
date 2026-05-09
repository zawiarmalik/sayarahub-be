const RefreshToken = require("../models/RefreshToken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { comparePassword, generateRandomToken, hashPassword } = require("../services/auth.service");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  accessExpiresInSeconds,
} = require("../services/token.service");

const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, phone } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    const err = new Error("Email already exists");
    err.statusCode = 409;
    err.code = "CONFLICT";
    throw err;
  }
  const user = await User.create({
    email: email.toLowerCase(),
    password: await hashPassword(password),
    firstName,
    lastName,
    phone,
    emailVerificationToken: generateRandomToken(),
  });
  return successResponse(res, { userId: user.id, email: user.email }, "Registration successful", 201);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await comparePassword(password, user.password))) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    err.code = "UNAUTHORIZED";
    throw err;
  }
  const accessToken = generateAccessToken({ sub: user.id, role: user.role });
  const refreshToken = generateRefreshToken({ sub: user.id });
  await RefreshToken.create({
    user: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
  user.password = undefined;
  return successResponse(
    res,
    { user: user.toSafeObject(), tokens: { accessToken, refreshToken, expiresIn: accessExpiresInSeconds } },
    "Login successful"
  );
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const payload = verifyRefreshToken(refreshToken);
  const exists = await RefreshToken.findOne({ token: refreshToken, user: payload.sub });
  if (!exists) {
    const err = new Error("Invalid refresh token");
    err.statusCode = 401;
    err.code = "UNAUTHORIZED";
    throw err;
  }
  const accessToken = generateAccessToken({ sub: payload.sub });
  return successResponse(res, { accessToken, expiresIn: accessExpiresInSeconds });
});

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) await RefreshToken.deleteOne({ token: refreshToken });
  return successResponse(res, {}, "Logged out successfully");
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const user = await User.findOne({ emailVerificationToken: token });
  if (!user) {
    const err = new Error("Invalid token");
    err.statusCode = 400;
    err.code = "BAD_REQUEST";
    throw err;
  }
  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  await user.save();
  return successResponse(res, {}, "Email verified");
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    user.passwordResetToken = generateRandomToken();
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
  }
  return successResponse(res, {}, "If the account exists, password reset instructions were sent");
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  const user = await User.findOne({ passwordResetToken: token });
  if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
    const err = new Error("Invalid or expired token");
    err.statusCode = 400;
    err.code = "BAD_REQUEST";
    throw err;
  }
  user.password = await hashPassword(newPassword);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  return successResponse(res, {}, "Password reset successful");
});

module.exports = { register, login, refresh, logout, verifyEmail, forgotPassword, resetPassword };
