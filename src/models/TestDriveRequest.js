const mongoose = require("mongoose");

const testDriveRequestSchema = new mongoose.Schema(
  {
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    preferredDate: Date,
    preferredTime: String,
    message: String,
    phone: String,
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TestDriveRequest", testDriveRequestSchema);
