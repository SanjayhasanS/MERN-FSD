const User = require("../models/userSchema");
const httpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};
exports.addUser = async (data) => {
  return await User.create(data);
};
exports.getAllUsers = async () => {
  return await User.find();
};
exports.getAUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw httpError(404, "User not found");
  return user;
};
exports.updateUser = async (id, data) => {
  const user = await User.findById(id);
  if (!user) throw httpError(404, "User not found");
  const fields = ["name", "email", "password", "age", "role"];
  fields.forEach((field) => {
    if (data[field] !== undefined) user[field] = data[field];
  });
  return await user.save();
};
exports.deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw httpError(404, "User not found");
  return user;
};