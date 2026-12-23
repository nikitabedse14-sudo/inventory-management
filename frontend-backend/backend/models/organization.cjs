const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema(
  {
    organizationId: { type: String, required: true, unique: true, index: true },
    academyName: { type: String, required: true, trim: true },
    registrationNumber: { type: String, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    phone: { type: String, trim: true },
    city: { type: String, trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Organization", organizationSchema);