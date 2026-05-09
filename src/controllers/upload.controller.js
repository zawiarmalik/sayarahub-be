const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { uploadFiles } = require("../services/upload.service");

const uploadImages = asyncHandler(async (req, res) => {
  const uploadedImages = await uploadFiles(req.files || []);
  return successResponse(res, { uploadedImages }, "Images uploaded successfully");
});

module.exports = { uploadImages };
