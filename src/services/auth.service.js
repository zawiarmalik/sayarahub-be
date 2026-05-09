const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const hashPassword = (password) => bcrypt.hash(password, 10);
const comparePassword = (password, hash) => bcrypt.compare(password, hash);
const generateRandomToken = () => crypto.randomBytes(24).toString("hex");

const sanitizeUser = async (userId) => {
  const user = await User.findById(userId);
  return user ? user.toSafeObject() : null;
};

module.exports = { hashPassword, comparePassword, generateRandomToken, sanitizeUser };
