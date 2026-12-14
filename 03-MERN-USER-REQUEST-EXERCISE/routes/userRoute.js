const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
} = require("../controller/userController");
const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");
router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, getUser);
router.patch("/:id", protect, ownProfileOrAdmin, updateUser);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);
module.exports = router;