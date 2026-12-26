const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

const router = express.Router();

// ==========================
// SIGNUP (public — always creates a "student" account)
// ==========================

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, year, section, branch } = req.body;
    // NOTE: `role` from the request body is intentionally ignored.
    // All public signups create a student account.
    // Use the admin-only /api/auth/create-account endpoint to create faculty/admin accounts.

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",           // Always student — never trust frontend-supplied role
      year: year || "",
      section: section || "",
      branch: branch || "",
    });

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});


// ==========================
// LOGIN
// ==========================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: (email || "").trim().toLowerCase() });

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid Email" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid Password" });
    }

    // Embed role in the token so the frontend can inspect it without an extra request.
    // authMiddleware still fetches from DB on every protected request — the token role
    // is informational only and cannot be used to bypass server-side checks.
    const token = jwt.sign(
      { id: user._id, role: user.role || "student" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "student",
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
});


// ==========================
// CREATE ACCOUNT (admin-only: faculty / admin / superadmin)
// POST /api/auth/create-account
// ==========================

const ALLOWED_ROLES = ["student", "faculty", "admin", "superadmin"];

router.post(
  "/create-account",
  authMiddleware,
  requireRole(["admin", "superadmin"]),
  async (req, res) => {
    try {
      const { name, email, password, role, year, section, branch } = req.body;

      if (!name || !email || !password || !role) {
        return res.status(400).json({
          success: false,
          message: "name, email, password, and role are required",
        });
      }

      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: `role must be one of: ${ALLOWED_ROLES.join(", ")}`,
        });
      }

      // Superadmin accounts can only be created by superadmins
      if (role === "superadmin" && req.user.role !== "superadmin") {
        return res.status(403).json({
          success: false,
          message: "Only superadmin can create superadmin accounts.",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({ success: false, message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role,
        year: year || "",
        section: section || "",
        branch: branch || "",
      });

      res.status(201).json({
        success: true,
        message: `${role} account created successfully`,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Create account error:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// ==========================
// GET CURRENT USER PROFILE
// ==========================
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId || "",
        year: user.year || "",
        section: user.section || "",
        branch: user.branch || "",
        phone: user.phone || "",
        contactEmail: user.contactEmail || "",
        address: user.address || "",
        avatarUrl: user.avatarUrl || "",
        guardian: user.guardian || {},
      },
    });
  } catch (error) {
    console.error("Auth /me error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
