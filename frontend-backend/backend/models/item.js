const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "General", trim: true },
    quantity: { type: Number, required: true, default: 0, min: 0 },
    orgCode: { type: String, required: true, trim: true },
    createdBy: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);