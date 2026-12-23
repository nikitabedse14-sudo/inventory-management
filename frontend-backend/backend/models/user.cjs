const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    organizationId: { type: String, required: true, index: true },
    role: {
      type: String,
      enum: ["admin", "staff", "student"],
      required: true
    },
    fullName: { type: String, required: true, trim: true },
    username: { type: String, required: true, lowercase: true, trim: true, unique: true },
    email: { type: String, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);