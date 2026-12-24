const mongoose = require("mongoose");
const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];
const STATUSES = ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];
const requestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: {
        values: LOAN_TYPES,
        message: "Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE",
      },
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, "Amount must be between 10,000 and 10,000,000"],
      max: [10000000, "Amount must be between 10,000 and 10,000,000"],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      min: [6, "Tenure must be between 6 and 360 months"],
      max: [360, "Tenure must be between 6 and 360 months"],
      validate: {
        validator: (value) => Number.isInteger(value),
        message: "Tenure must be a whole number of months",
      },
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: [10, "Purpose must be between 10 and 200 characters"],
      maxlength: [200, "Purpose must be between 10 and 200 characters"],
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: "Status must be DRAFT, PENDING, APPROVED, REJECTED or CANCELLED",
      },
      default: "DRAFT",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    submittedAt: {
      type: Date,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, "Remarks cannot be more than 300 characters"],
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);
requestSchema.pre("save", function () {
  if (this.isModified("status") && this.status === "PENDING") {
    this.submittedAt = new Date();
  }
});
module.exports = mongoose.model("Request", requestSchema);