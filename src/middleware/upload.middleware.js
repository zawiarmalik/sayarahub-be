const multer = require("multer");
const path = require("path");
const fs = require("fs");

const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const ensureDir = (folder) => {
  if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
};

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const folder = req.baseUrl.includes("users")
      ? path.resolve(process.cwd(), "uploads", "avatars")
      : path.resolve(process.cwd(), "uploads", "cars");
    ensureDir(folder);
    cb(null, folder);
  },
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`),
});

const fileFilter = (_req, file, cb) => {
  if (!allowedTypes.includes(file.mimetype)) return cb(new Error("Invalid file type"));
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
});

module.exports = upload;
