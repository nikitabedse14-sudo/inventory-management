import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createRequire } from "module";

dotenv.config();

const require = createRequire(import.meta.url);
const User = require("./models/user.cjs");

let Organization = null;
try {
  Organization = require("./models/organization.cjs");
} catch {
  Organization = null;
}

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

app.use(cors());
app.use(express.json());

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

async function handleRegisterOrganization(req, res) {
  try {
    if (!Organization) {
      return res.status(500).json({ message: "Organization model not found" });
    }

    const academyName = String(
      req.body.academyName ||
        req.body.organizationName ||
        req.body.orgName ||
        req.body.name ||
        ""
    ).trim();

    const registrationNumber = String(
      req.body.registrationNumber ||
        req.body.regNumber ||
        req.body.registrationNo ||
        ""
    ).trim();

    const orgEmail = String(
      req.body.organizationEmail || req.body.orgEmail || req.body.email || ""
    )
      .trim()
      .toLowerCase();

    const phone = String(req.body.phone || req.body.mobile || "").trim();
    const city = String(req.body.city || "").trim();

    const adminFullName = String(
      req.body.adminFullName || req.body.fullName || req.body.adminName || ""
    ).trim();

    const adminUsername = String(
      req.body.adminUsername || req.body.username || ""
    )
      .trim()
      .toLowerCase();

    const adminPassword = String(
      req.body.adminPassword || req.body.password || ""
    );

    if (!academyName || !orgEmail || !adminFullName || !adminUsername || !adminPassword) {
      return res.status(400).json({
        message: "Academy name, email, admin full name, username, and password are required"
      });
    }

    const existingUser = await User.findOne({
      $or: [{ username: adminUsername }, { email: orgEmail }]
    });
    if (existingUser) {
      return res.status(409).json({ message: "Username or email already exists" });
    }

    const codeBase =
      academyName
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6) || "ORG";
    const orgCode = `${codeBase}-${Math.floor(1000 + Math.random() * 9000)}`;

    const orgData = {
      academyName,
      name: academyName,
      code: orgCode,
      orgCode,
      organizationId: orgCode,
      email: orgEmail,
      adminUsername,
      adminFullName
    };
    if (registrationNumber) {
      orgData.registrationNumber = registrationNumber;
    }
    if (phone) {
      orgData.phone = phone;
    }
    if (city) {
      orgData.city = city;
    }

    const org = await Organization.create(orgData);

    const passwordHash = await bcrypt.hash(adminPassword, 10);

    let adminUser;
    try {
      adminUser = await User.create({
        organizationId: String(org._id),
        role: "admin",
        fullName: adminFullName,
        username: adminUsername,
        email: orgEmail,
        passwordHash,
        isActive: true
      });
    } catch (userErr) {
      await Organization.findByIdAndDelete(org._id).catch(() => null);
      throw userErr;
    }

    return res.status(201).json({
      message: "Organization and admin registered successfully",
      organizationId: String(org._id),
      organizationCode: org.code || org.orgCode || orgCode,
      organization: {
        id: org._id,
        code: org.code || org.orgCode || orgCode,
        name: org.name,
        email: org.email
      },
      admin: {
        id: adminUser._id,
        username: adminUser.username,
        role: adminUser.role
      }
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Organization or user already exists",
        error: err.message
      });
    }
    if (err.name === "ValidationError") {
      const details = Object.values(err.errors || {}).map((e) => e.message);
      return res.status(400).json({
        message: "Validation failed",
        error: details.join(", ") || err.message
      });
    }
    return res.status(500).json({ message: "Registration failed", error: err.message });
  }
}

app.post("/api/organizations/register", handleRegisterOrganization);
app.post("/api/organizations", handleRegisterOrganization);
app.post("/api/auth/register-org", handleRegisterOrganization);

app.post("/api/auth/login", async (req, res) => {
  try {
    const loginId = String(req.body.username || req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    if (!loginId || !password) {
      return res.status(400).json({ message: "Username/email and password required" });
    }

    const user = await User.findOne({
      $or: [{ username: loginId }, { email: loginId }]
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.isActive === false) {
      return res.status(403).json({ message: "Account is inactive" });
    }

    const storedHash = user.passwordHash || "";
    const isMatch = storedHash.startsWith("$2")
      ? await bcrypt.compare(password, storedHash)
      : storedHash === password;

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    let orgCode = user.organizationId;
    if (Organization) {
      const org = await Organization.findOne({
        $or: [
          { _id: mongoose.isValidObjectId(user.organizationId) ? user.organizationId : null },
          { code: user.organizationId },
          { organizationId: user.organizationId }
        ]
      })
        .lean()
        .catch(() => null);

      if (org && (org.code || org.orgCode || org.name)) {
        orgCode = org.code || org.orgCode || org.name;
      }
    }

    const token = jwt.sign(
      {
        id: String(user._id),
        role: user.role,
        organizationId: user.organizationId
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        organizationId: user.organizationId,
        organizationCode: orgCode,
        role: user.role,
        fullName: user.fullName,
        username: user.username,
        email: user.email
      }
    });
  } catch (err) {
    return res.status(500).json({ message: "Login failed", error: err.message });
  }
});

async function handleGetUsers(req, res) {
  try {
    const users = await User.find({ organizationId: req.user.organizationId })
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = users.map((u) => ({
      ...u,
      orgCode: u.organizationId
    }));

    return res.json({ users: formatted });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load users", error: err.message });
  }
}

async function handleCreateUser(req, res) {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can create users" });
    }

    const fullName = req.body.fullName || req.body.name || req.body.full_name;
    const username = req.body.username || req.body.userName || req.body.user_name;
    const email = req.body.email;
    const password = req.body.password;
    const role = req.body.role;

    if (!fullName || !username || !password) {
      return res.status(400).json({ message: "fullName, username, and password required" });
    }

    const normalizedUsername = String(username).trim().toLowerCase();
    const passwordHash = await bcrypt.hash(String(password), 10);

    const created = await User.create({
      organizationId: req.user.organizationId,
      role: ["admin", "staff", "student"].includes(String(role || "").toLowerCase())
        ? String(role).toLowerCase()
        : "staff",
      fullName: String(fullName).trim(),
      username: normalizedUsername,
      email: email ? String(email).trim().toLowerCase() : undefined,
      passwordHash,
      isActive: true
    });

    return res.status(201).json({
      user: {
        id: created._id,
        organizationId: created.organizationId,
        orgCode: created.organizationId,
        role: created.role,
        fullName: created.fullName,
        username: created.username,
        email: created.email
      }
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Username already exists" });
    }
    return res.status(500).json({ message: "Failed to create user", error: err.message });
  }
}

app.get("/api/users", authMiddleware, handleGetUsers);
app.get("/users", authMiddleware, handleGetUsers);
app.get("/api/admin/users", authMiddleware, handleGetUsers);

app.post("/api/users", authMiddleware, handleCreateUser);
app.post("/users", authMiddleware, handleCreateUser);
app.post("/api/admin/users", authMiddleware, handleCreateUser);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI missing in .env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});