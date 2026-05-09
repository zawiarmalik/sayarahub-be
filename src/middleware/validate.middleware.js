const { ZodError } = require("zod");

const validate = (schema) => (req, _res, next) => {
  try {
    schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const details = error.issues.map((issue) => ({
        field: issue.path.join(".") || "unknown",
        message: issue.message,
      }));
      const err = new Error("Invalid request data");
      err.statusCode = 422;
      err.code = "VALIDATION_ERROR";
      err.details = details;
      return next(err);
    }
    return next(error);
  }
};

module.exports = validate;
