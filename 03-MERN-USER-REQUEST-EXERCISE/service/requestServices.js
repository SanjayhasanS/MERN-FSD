const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];
const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
const checkId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw createError(400, "Invalid request id");
  }
};
const loadRequest = async (id) => {
  checkId(id);
  const request = await Request.findById(id);
  if (!request) throw createError(404, "Request not found");
  return request;
};
const assertOwner = (request, user) => {
  if (String(request.user) !== String(user._id)) {
    throw createError(403, "Access denied: only the owner can edit or cancel this request");
  }
};
const assertPending = (request) => {
  if (request.status !== "PENDING") {
    throw createError(409, `Request is already ${request.status} and cannot be changed`);
  }
};
const createRequest = async (userId, body) => {
  const { loanType, amount, tenureMonths, purpose } = body || {};
  return await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
  });
};
const getMyRequests = async (userId) => {
  return await Request.find({ user: userId }).sort({ createdAt: -1 });
};
const getAllRequests = async () => {
  return await Request.find()
    .populate("user", "name email role")
    .sort({ createdAt: -1 });
};
const getRequestById = async (id, requester) => {
  checkId(id);
  const request = await Request.findById(id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
  if (!request) throw createError(404, "Request not found");
  const isOwner = String(request.user?._id) === String(requester._id);
  if (requester.role !== "ADMIN" && !isOwner) {
    throw createError(403, "Access denied: you can only access your own requests");
  }
  return request;
};
const updateRequest = async (id, body, requester) => {
  const request = await loadRequest(id);
  assertOwner(request, requester);
  assertPending(request);
  const data = body || {};
  const keys = Object.keys(data);
  if (keys.some((key) => !EDITABLE_FIELDS.includes(key))) {
    throw createError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  }
  if (keys.length === 0) {
    throw createError(400, "No fields provided to update");
  }
  Object.assign(request, data);
  return await request.save();
};
const cancelRequest = async (id, requester) => {
  const request = await loadRequest(id);
  assertOwner(request, requester);
  assertPending(request);
  request.status = "CANCELLED";
  return await request.save();
};
const decideRequest = async (id, body, admin) => {
  const request = await loadRequest(id);
  assertPending(request);
  const { status, remarks } = body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw createError(400, "Status must be APPROVED or REJECTED");
  }
  const text = remarks === undefined || remarks === null ? "" : String(remarks).trim();
  if (status === "REJECTED" && !text) {
    throw createError(400, "Remarks are required when rejecting a request");
  }
  request.status = status;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  if (text) request.remarks = text;
  return await request.save();
};
module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest,
};