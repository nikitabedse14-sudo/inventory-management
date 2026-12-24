const express = require("express");
const Item = require("../models/Item");

const router = express.Router();

// READ (items for an org)
router.get("/", async (req, res) => {
  try {
    const filter = req.query.orgCode ? { orgCode: req.query.orgCode } : {};
    const items = await Item.find(filter).sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: "Failed to load items" });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { name, category, quantity, orgCode, createdBy } = req.body;
    if (!name || !orgCode) {
      return res.status(400).json({ message: "Name and orgCode are required" });
    }
    const item = await Item.create({
      name,
      category: category || "General",
      quantity: Number(quantity) || 0,
      orgCode,
      createdBy: createdBy || ""
    });
    res.status(201).json({ item });
  } catch (err) {
    res.status(500).json({ message: "Failed to create item" });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const { name, category, quantity } = req.body;
    const updated = await Item.findByIdAndUpdate(
      req.params.id,
      {
        ...(name !== undefined && { name }),
        ...(category !== undefined && { category }),
        ...(quantity !== undefined && { quantity: Number(quantity) })
      },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Item not found" });
    res.json({ item: updated });
  } catch (err) {
    res.status(500).json({ message: "Failed to update item" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Item.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete item" });
  }
});

module.exports = router;