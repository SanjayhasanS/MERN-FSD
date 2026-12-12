const notFound = (req, res, next) => {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors;
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid id: ${err.value}`;
  }
  if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
  }
  res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });
};
module.exports = { notFound, errorHandler };