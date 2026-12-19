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

const loadRequest = async (id, requester) => {
  checkId(id);
  const request = await Request.findOne({ _id: id, isDeleted: false });
  if (!request) throw createError(404, "Request not found");
  if (requester.role === "ADMIN" && request.status === "DRAFT") {
    throw createError(404, "Request not found");
  }
  return request;
};

const assertOwner = (request, user) => {
  if (String(request.user) !== String(user._id)) {
    throw createError(403, "Access denied: only the owner can modify this request");
  }
};

const assertStatus = (request, status, message) => {
  if (request.status !== status) {
    throw createError(409, message);
  }
};

const createDraft = async (userId, body) => {
  const { loanType, amount, tenureMonths, purpose } = body || {};
  return await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    status: "DRAFT",
  });
};

const getMyRequests = async (userId) => {
  return await Request.find({ user: userId, isDeleted: false }).sort({
    createdAt: -1,
  });
};

const getAllRequests = async () => {
  return await Request.find({ isDeleted: false, status: { $ne: "DRAFT" } })
    .populate("user", "name email role")
    .sort({ createdAt: -1 });
};

const getRequestById = async (id, requester) => {
  checkId(id);

  const request = await Request.findOne({ _id: id, isDeleted: false })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
  if (!request) throw createError(404, "Request not found");

  if (requester.role === "ADMIN") {
    if (request.status === "DRAFT") throw createError(404, "Request not found");
    return request;
  }

  if (String(request.user?._id) !== String(requester._id)) {
    throw createError(403, "Access denied: you can only access your own requests");
  }

  return request;
};

const updateDraft = async (id, body, requester) => {
  const request = await loadRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "DRAFT", "Only DRAFT requests can be edited");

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

const submitRequest = async (id, requester) => {
  const request = await loadRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "DRAFT", "Only DRAFT requests can be submitted");

  request.status = "PENDING";
  return await request.save();
};

const discardDraft = async (id, requester) => {
  const request = await loadRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "DRAFT", "Only DRAFT requests can be discarded");

  request.isDeleted = true;
  await request.save();
};

const cancelRequest = async (id, requester) => {
  const request = await loadRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "PENDING", "Only PENDING requests can be cancelled");

  request.status = "CANCELLED";
  return await request.save();
};

const decideRequest = async (id, body, admin) => {
  const request = await loadRequest(id, admin);
  assertStatus(request, "PENDING", "Only PENDING requests can be approved or rejected");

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
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateDraft,
  submitRequest,
  discardDraft,
  cancelRequest,
  decideRequest,
};