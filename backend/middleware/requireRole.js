/**
 * requireRole middleware
 *
 * Usage:
 *   router.get("/route", authMiddleware, requireRole(["faculty", "admin"]), handler);
 *
 * Depends on authMiddleware having already attached req.user = { id, role, ... }
 * to the request.  authMiddleware now fetches the full user from MongoDB and
 * sets req.user.role, so no extra DB call is needed here.
 */

const requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const userRole = (req.user.role || "").toLowerCase();
    const allowed = allowedRoles.map((r) => r.toLowerCase());

    if (!allowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires one of: ${allowedRoles.join(", ")}.`,
      });
    }

    next();
  };
};

module.exports = requireRole;

