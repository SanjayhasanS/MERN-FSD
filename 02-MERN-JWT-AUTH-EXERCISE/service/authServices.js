const User = require("../model/userSchema");
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
const registerUser = async ({ name, email, password, age }) => {
  return await User.create({ name, email, password, age, role: "USER" });
};
const loginUser = async (email, password) => {
  if (!email || !password) {
    throw createError(400, "Email and password are required");
  }
  const user = await User.findOne({
    email: String(email).trim().toLowerCase(),
  }).select("+password");
  if (!user) throw createError(404, "User not found with this email");
  const isMatch = await user.comparePassword(String(password));
  if (!isMatch) throw createError(401, "Incorrect password");
  return user;
};
module.exports = { registerUser, loginUser };