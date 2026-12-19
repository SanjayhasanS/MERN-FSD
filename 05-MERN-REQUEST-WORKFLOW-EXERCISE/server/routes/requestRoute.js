const express = require("express");
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequest,
  updateRequest,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
router.post("/", protect, authorizeRoles("USER"), createRequest);
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);
router.get("/:id", protect, getRequest);
router.patch("/:id/cancel", protect, cancelRequest);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), decideRequest);
router.patch("/:id", protect, updateRequest);
module.exports = router;