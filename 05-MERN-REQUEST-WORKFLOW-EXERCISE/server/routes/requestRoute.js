const express = require("express");
const router = express.Router();
const {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequest,
  updateDraft,
  submitRequest,
  discardDraft,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/", protect, authorizeRoles("USER"), createDraft);
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);
router.get("/:id", protect, getRequest);
router.patch("/:id/submit", protect, submitRequest);
router.patch("/:id/cancel", protect, cancelRequest);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), decideRequest);
router.patch("/:id", protect, updateDraft);
router.delete("/:id", protect, discardDraft);

module.exports = router;