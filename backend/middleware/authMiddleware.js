const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * authMiddleware
 *
 * Reads the raw JWT from the "Authorization" header (no "Bearer " prefix —
 * matches existing frontend behaviour).
 *
 * After verification it fetches the full user document from MongoDB so that
 * req.user always contains { id, role, year, section, branch } and never
 * relies on frontend-supplied values for role or identity.
 */
module.exports = async (req, res, next) => {
  try {
    let token = req.header("Authorization");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access Denied",
      });
    }

    if (token.startsWith("Bearer ")) {
      token = token.slice(7).trim();
    }

    const verified = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch full user so role cannot be spoofed from the JWT payload
    const user = await User.findById(verified.id).select(
      "_id role year section branch name email"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Token may be stale.",
      });
    }

    req.user = {
      id: String(user._id),
      role: user.role || "student",
      year: user.year || "",
      section: user.section || "",
      branch: user.branch || "",
      name: user.name || "",
      email: user.email || "",
    };

    next();
  } catch (err) {
    res.status(401).json({
      success: false,
      message: "Invalid Token",
    });
  }
};
