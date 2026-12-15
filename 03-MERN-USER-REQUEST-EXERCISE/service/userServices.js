const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
const checkId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) throw createError(400, "Invalid user id");
};
const getAllUsers = async () => {
  return await User.find();
};
const getUserById = async (id) => {
  checkId(id);
  const user = await User.findById(id);
  if (!user) throw createError(404, "User not found");
  return user;
};
const getRequestsOfUser = async (id) => {
  const user = await getUserById(id); // 400 or 404 first
  return await Request.find({ user: user._id }).sort({ createdAt: -1 });
};
const deleteUser = async (id) => {
  const user = await getUserById(id);
  if (user.role === "ADMIN") {
    throw createError(403, "ADMIN account cannot be deleted");
  }
  const result = await Request.deleteMany({ user: user._id });
  await User.findByIdAndDelete(user._id);

  return { deletedRequests: result.deletedCount };
};
module.exports = { getAllUsers, getUserById, getRequestsOfUser, deleteUser };