const path = require("path");
const { cloudinary, isCloudinaryConfigured } = require("../config/cloudinary");

const uploadFiles = async (files) => {
  if (!files || files.length === 0) return [];
  if (!isCloudinaryConfigured) {
    return files.map((file) => ({
      url: `/uploads/${file.destination.includes("avatars") ? "avatars" : "cars"}/${path.basename(file.path)}`,
    }));
  }

  const uploaded = [];
  for (const file of files) {
    // Cloudinary local path upload fallback for MVP simplicity.
    const result = await cloudinary.uploader.upload(file.path, { folder: "car-marketplace" });
    uploaded.push({ url: result.secure_url, publicId: result.public_id });
  }
  return uploaded;
};

module.exports = { uploadFiles };
