const userService = require("../services/userService");
exports.addUser = async (req, res, next) => {
  try {
    const user = await userService.addUser(req.body);
    res.status(201).json({ success: true, message: "User created", data: user });
  } catch (err) {
    next(err);
  }
};
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};
exports.getAUser = async (req, res, next) => {
  try {
    const user = await userService.getAUser(req.params.id);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};
exports.updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    res.status(200).json({ success: true, message: "User updated", data: user });
  } catch (err) {
    next(err);
  }
};
exports.deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    res.status(200).json({ success: true, message: "User deleted" });
  } catch (err) {
    next(err);
  }
};