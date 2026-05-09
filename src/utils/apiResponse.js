const successResponse = (res, data = {}, message = "Success", statusCode = 200) =>
  res.status(statusCode).json({
    success: true,
    data,
    message,
  });

const errorResponse = (
  res,
  code = "SERVER_ERROR",
  message = "Something went wrong",
  statusCode = 500,
  details
) =>
  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  });

module.exports = { successResponse, errorResponse };
