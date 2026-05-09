const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const path = require("path");
const env = require("./config/env");
const errorMiddleware = require("./middleware/error.middleware");
const authRoutes = require("./routes/auth.routes");
const carRoutes = require("./routes/car.routes");
const searchRoutes = require("./routes/search.routes");
const uploadRoutes = require("./routes/upload.routes");
const userRoutes = require("./routes/user.routes");
const contactRoutes = require("./routes/contact.routes");

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(mongoSanitize());
app.use(morgan("dev"));

app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use("/auth", authLimiter, authRoutes);
app.use("/cars", carRoutes);
app.use("/search", searchRoutes);
app.use("/upload", uploadRoutes);
app.use("/users", userRoutes);
app.use("/contact", contactRoutes);

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, data: { status: "ok" }, message: "Server healthy" });
});

app.use((_req, _res, next) => {
  const err = new Error("Route not found");
  err.statusCode = 404;
  err.code = "NOT_FOUND";
  next(err);
});

app.use(errorMiddleware);

module.exports = app;
