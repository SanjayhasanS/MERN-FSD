const mongoose = require("mongoose");
const User = require("../model/userSchema");
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
const ALLOWED_FIELDS = ["name", "email", "password", "age", "role"];
const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw createError(400, "Invalid user id");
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
const updateUser = async (id, body, requester) => {
  const data = body || {};
  if (Object.prototype.hasOwnProperty.call(data, "role") && requester.role !== "ADMIN") {
    throw createError(403, "Only ADMIN can change a role");
  }
  checkId(id);
  const updates = {};
  ALLOWED_FIELDS.forEach((field) => {
    if (data[field] !== undefined) updates[field] = data[field];
  });
  if (Object.keys(updates).length === 0) {
    throw createError(400, "No fields provided to update");
  }
  const user = await User.findById(id);
  if (!user) throw createError(404, "User not found");
  Object.assign(user, updates);
  return await user.save();
};
const deleteUser = async (id) => {
  checkId(id);
  const user = await User.findByIdAndDelete(id);
  if (!user) throw createError(404, "User not found");
  return user;
};
module.exports = { getAllUsers, getUserById, updateUser, deleteUser };