const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user.cjs");

const router = express.Router();

// READ users for an organization
router.get("/", async (req, res) => {
  try {
    const orgId = req.query.orgCode || req.query.organizationId;
    const filter = orgId ? { organizationId: orgId } : {};
    const users = await User.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: "Failed to load users" });
  }
});

// CREATE user (staff / student / admin)
router.post("/", async (req, res) => {
  try {
    const {
      fullName,
      name,
      username,
      email,
      password,
      role,
      orgCode,
      organizationId
    } = req.body;

    const finalOrgId = organizationId || orgCode;
    if (!fullName && !name) {
      return res.status(400).json({ message: "fullName is required" });
    }
    if (!username || !password || !finalOrgId) {
      return res.status(400).json({
        message: "username, password, and orgCode/organizationId are required"
      });
    }

    const normalizedRole = String(role || "staff").toLowerCase();
    if (!["admin", "staff", "student"].includes(normalizedRole)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      organizationId: String(finalOrgId).trim(),
      role: normalizedRole,
      fullName: String(fullName || name).trim(),
      username: String(username).toLowerCase().trim(),
      email: email ? String(email).toLowerCase().trim() : undefined,
      passwordHash,
      isActive: true
    });

    const safeUser = user.toObject();
    delete safeUser.passwordHash;
    res.status(201).json({ user: safeUser });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Username already exists" });
    }
    res.status(500).json({ message: "Failed to create user" });
  }
});

module.exports = router;