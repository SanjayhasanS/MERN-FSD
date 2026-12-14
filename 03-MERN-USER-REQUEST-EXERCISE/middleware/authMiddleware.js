const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) throw createError(401, "Not authorized, please login");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) throw createError(401, "User no longer exists");
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(createError(403, `Access denied: ${roles.join(" or ")} role required`));
    }
    next();
  };
};
const ownProfileOrAdmin = (req, res, next) => {
  const isOwner = String(req.user._id) === req.params.id;
  if (isOwner || req.user.role === "ADMIN") return next();
  next(createError(403, "Access denied: you can only access your own profile"));
};
module.exports = { protect, authorizeRoles, ownProfileOrAdmin };