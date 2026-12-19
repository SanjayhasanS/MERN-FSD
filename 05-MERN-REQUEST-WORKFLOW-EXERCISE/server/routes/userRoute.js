const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getUser,
  getUserRequests,
  deleteUser,
} = require("../controller/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/:id", protect, authorizeRoles("ADMIN"), getUser);
router.get("/:id/requests", protect, authorizeRoles("ADMIN"), getUserRequests);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);
module.exports = router;