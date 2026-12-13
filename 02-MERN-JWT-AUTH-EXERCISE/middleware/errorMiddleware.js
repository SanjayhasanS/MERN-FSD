const notFound = (req, res, next) => {
  const error = new Error("Route not found");
  error.statusCode = 404;
  next(error);
};
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;
  let errors;
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid user id";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please login again";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else if (!err.statusCode) {
    console.error(err);
    statusCode = 500;
    message = "Internal server error";
  }
  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
  });
};  
module.exports = { notFound, errorHandler };