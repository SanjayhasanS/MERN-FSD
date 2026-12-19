const authService = require("../service/authServices");
const generateToken = require("../utils/generateToken");
const ONE_DAY = 24 * 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: ONE_DAY,
};
const clearCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, age } = req.body || {};
    const user = await authService.registerUser({ name, email, password, age });
    res
      .status(201)
      .json({ success: true, message: "User registered successfully", data: user });
  } catch (error) {
    next(error);
  }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await authService.loginUser(email, password);
    const token = generateToken(user._id);
    res.cookie("token", token, cookieOptions);
    res.status(200).json({ success: true, message: "Login successful", data: user });
  } catch (error) {
    next(error);
  }
};
exports.logout = (req, res) => {
  res.clearCookie("token", clearCookieOptions);
  res.status(200).json({ success: true, message: "Logged out successfully" });
};
exports.me = (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};