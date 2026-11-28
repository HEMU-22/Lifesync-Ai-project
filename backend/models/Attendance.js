const mongoose = require("mongoose");
const crypto = require("crypto");

// ======================================================
// SESSION ID HELPER
// ======================================================
//
// Generates a stable, deterministic 16-character hex ID
// for a class session.  The same session always produces
// the same ID regardless of who calls it or when.
//
// Key components (all server-verified, none trusted from frontend):
//   subjectCode  – canonical subject identifier
//   date         – YYYY-MM-DD
//   slot         – timetable slot letter (A, B, C …)
//   time         – "HH:MM - HH:MM"
//   year         – "3rd Year"
//   section      – "Section A"
//   branch       – "CSE - AI"
//   college      – college identifier string
//
// Any difference in these fields = a different session.
// Two subjects on the same day at different slots → different sessionIds.
// The same subject at the same slot → same sessionId → duplicate blocked.
//
const generateSessionId = ({
  subjectCode,
  date,
  slot,
  time,
  year,
  section,
  branch,
  college,
}) => {
  const raw = [
    String(subjectCode || "").trim().toUpperCase(),
    String(date || "").trim(),
    String(slot || "").trim().toUpperCase(),
    String(time || "").trim(),
    String(year || "").trim(),
    String(section || "").trim(),
    String(branch || "").trim(),
    String(college || "").trim().toUpperCase(),
  ].join("|");

  return crypto
    .createHash("sha256")
    .update(raw)
    .digest("hex")
    .slice(0, 16);
};

// ======================================================
// SCHEMA
// ======================================================

const attendanceSchema = new mongoose.Schema(
  {
    // ── Student identity ──────────────────────────────
    studentId: {
      type: String,
      required: true,
      index: true,
    },

    studentName: {
      type: String,
      required: true,
    },

    // ── Subject ───────────────────────────────────────
    subject: {
      type: String,
      required: true,
      index: true,
    },

    subjectCode: {
      type: String,
      required: true,
    },

    // ── Session identity ──────────────────────────────
    //
    // sessionId is set server-side via generateSessionId().
    // It uniquely identifies one scheduled class session.
    // Existing documents that pre-date this field have
    // sessionId = "" (empty string default).
    //
    // A partial sparse index on { studentId, sessionId }
    // only applies to documents where sessionId is a
    // non-empty string, so legacy records are unaffected.
    //
    sessionId: {
      type: String,
      default: "",
      index: true,   // non-unique — used for fast lookup only
    },

    // ── Timing ────────────────────────────────────────
    date: {
      type: String,
      required: true,
      index: true,
    },

    slot: {
      type: String,
      default: "",
    },

    time: {
      type: String,
      default: "",
    },

    // ── Status ────────────────────────────────────────
    status: {
      type: String,
      enum: ["Present", "Absent"],
      required: true,
    },

    // ── Class context ─────────────────────────────────
    year: {
      type: String,
      required: true,
    },

    section: {
      type: String,
      required: true,
    },

    branch: {
      type: String,
      required: true,
    },

    course: {
      type: String,
      default: "B.Tech",
    },

    college: {
      type: String,
      default: "LIFESYNC-DEMO-COLLEGE",
    },

    // ── Audit ─────────────────────────────────────────
    markedBy: {
      type: String,
      default: "",
    },

    // Optional correction audit trail
    correctedAt: {
      type: Date,
      default: null,
    },

    correctedBy: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for time-sorted queries
attendanceSchema.index({ createdAt: -1 });

// Compound index used by the duplicate-prevention query in the bulk route.
// NOT unique — existing records have sessionId="" and may clash on a unique
// constraint.  Uniqueness is enforced in application code instead.
attendanceSchema.index({ studentId: 1, sessionId: 1 });

module.exports = mongoose.model("Attendance", attendanceSchema);
module.exports.generateSessionId = generateSessionId;
