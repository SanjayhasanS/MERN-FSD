const mongoose = require("mongoose");

const LOAN_TYPES = ["HOME", "PERSONAL","EDUCATION", "VEHICLE"];
const STATUSES = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"];
const requestSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true,"User is required"],
        },
        loanType: {
            type: String,
            required: [true, "Loan type is required"],
            enum: {
                values: LOAN_TYPES,
                message: "Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE",
            },
        },
        amount:{
            type: Number,
            required:[true, "Amount is required"],
            min: [10000, "Amount must be between 10,000 and 10,000,000"],
            max: [100000000, "Amount must be between 10,000 and 10,000,000"],
        },
        tenureMonths: {
            type: Number,
            required: [true, "Purpose is required"],
            trim: true,
            minLength: [10, "Purpose must be between 10 and 200 characters"],
            maxlength: [200, "Purpose must be between 10 and 200 characters"],            
        },
        status :{
            type : String,
            enum: {
                values: STATUSES,
                message: "Status must be PENDING, APPROVED, REJECTED or CANCELLED",
            },
            default:"PENDING",
        },
        reviewedBy:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        remarks :{
            type: String,
            trim : true,
            maxlength: [300, "Remarks cannot be more than 300 characters"],
        },
        reviewedAt:{
            type: Date,
        },
    },
    { timestamps: true}
);
module.exports = mongoose.model("Request", requestSchema);
