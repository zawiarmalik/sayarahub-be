const { errorResponse } = require("../utils/apiResponse");

const errorMiddleware = (err, _req, res, _next) => {
  if (err.name === "CastError") {
    return errorResponse(res, "INVALID_ID", "Invalid resource id", 400);
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return errorResponse(res, "UNAUTHORIZED", "Authentication required", 401);
  }

  if (err.code === 11000) {
    return errorResponse(res, "CONFLICT", "Resource already exists", 409);
  }

  const statusCode = err.statusCode || 500;
  const code = err.code || "SERVER_ERROR";
  const message =
    statusCode === 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message || "Something went wrong";

  return errorResponse(res, code, message, statusCode, err.details);
};

module.exports = errorMiddleware;
