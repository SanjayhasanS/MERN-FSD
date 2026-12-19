const requestService = require("../service/requestServices");

exports.createDraft = async (req, res, next) => {
  try {
    const request = await requestService.createDraft(req.user._id, req.body);
    res
      .status(201)
      .json({ success: true, message: "Draft created successfully", data: request });
  } catch (error) {
    next(error);
  }
};

exports.getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getMyRequests(req.user._id);
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getAllRequests();
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

exports.getRequest = async (req, res, next) => {
  try {
    const request = await requestService.getRequestById(req.params.id, req.user);
    res
      .status(200)
      .json({ success: true, message: "Request fetched successfully", data: request });
  } catch (error) {
    next(error);
  }
};

exports.updateDraft = async (req, res, next) => {
  try {
    const request = await requestService.updateDraft(req.params.id, req.body, req.user);
    res
      .status(200)
      .json({ success: true, message: "Draft updated successfully", data: request });
  } catch (error) {
    next(error);
  }
};

exports.submitRequest = async (req, res, next) => {
  try {
    const request = await requestService.submitRequest(req.params.id, req.user);
    res
      .status(200)
      .json({ success: true, message: "Request submitted successfully", data: request });
  } catch (error) {
    next(error);
  }
};

exports.discardDraft = async (req, res, next) => {
  try {
    await requestService.discardDraft(req.params.id, req.user);
    res.status(200).json({ success: true, message: "Draft discarded successfully" });
  } catch (error) {
    next(error);
  }
};

exports.cancelRequest = async (req, res, next) => {
  try {
    const request = await requestService.cancelRequest(req.params.id, req.user);
    res
      .status(200)
      .json({ success: true, message: "Request cancelled successfully", data: request });
  } catch (error) {
    next(error);
  }
};

exports.decideRequest = async (req, res, next) => {
  try {
    const request = await requestService.decideRequest(req.params.id, req.body, req.user);
    const word = request.status === "APPROVED" ? "approved" : "rejected";
    res
      .status(200)
      .json({ success: true, message: `Request ${word} successfully`, data: request });
  } catch (error) {
    next(error);
  }
};