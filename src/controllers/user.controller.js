const Car = require("../models/Car");
const Favorite = require("../models/Favorite");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { uploadFiles } = require("../services/upload.service");

const profile = asyncHandler(async (req, res) => {
  const [totalListings, activeListings, soldListings, favoritesCount] = await Promise.all([
    Car.countDocuments({ seller: req.user.id }),
    Car.countDocuments({ seller: req.user.id, status: "active" }),
    Car.countDocuments({ seller: req.user.id, status: "sold" }),
    Favorite.countDocuments({ user: req.user.id }),
  ]);
  return successResponse(res, {
    id: req.user.id,
    firstName: req.user.firstName,
    lastName: req.user.lastName,
    email: req.user.email,
    phone: req.user.phone,
    avatar: req.user.avatar,
    location: req.user.location,
    memberSince: req.user.createdAt,
    rating: req.user.rating,
    reviewCount: req.user.reviewCount,
    stats: { totalListings, activeListings, soldListings, favoritesCount },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["firstName", "lastName", "phone", "location"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  await req.user.save();
  return successResponse(res, req.user.toSafeObject(), "Profile updated");
});

const publicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) throw Object.assign(new Error("User not found"), { statusCode: 404, code: "NOT_FOUND" });
  return successResponse(res, {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    memberSince: user.createdAt,
    rating: user.rating,
    reviewCount: user.reviewCount,
    location: user.location,
  });
});

const uploadAvatar = asyncHandler(async (req, res) => {
  const [avatar] = await uploadFiles(req.files || []);
  if (!avatar) throw Object.assign(new Error("Avatar file is required"), { statusCode: 422, code: "VALIDATION_ERROR" });
  req.user.avatar = avatar.url;
  await req.user.save();
  return successResponse(res, { avatarUrl: avatar.url }, "Avatar uploaded successfully");
});

module.exports = { profile, updateProfile, publicProfile, uploadAvatar };
