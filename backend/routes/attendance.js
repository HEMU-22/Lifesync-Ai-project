const express = require("express");
const router = express.Router();

const Attendance = require("../models/Attendance");
const { generateSessionId } = require("../models/Attendance");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

// ======================================================
// MIGRATION HELPER — drop legacy unique index
// Called once on server startup (server.js).
// Non-destructive: skips silently if index does not exist.
// ======================================================

const dropLegacyUniqueIndex = async () => {
  try {
    if (!Attendance.collection) return;
    const indexes = await Attendance.collection.indexes();
    for (const idx of indexes) {
      if (
        idx.name === "studentId_1_subject_1_date_1" ||
        (idx.unique && idx.name !== "_id_")
      ) {
        console.log(`Dropping legacy unique index: ${idx.name}`);
        await Attendance.collection.dropIndex(idx.name);
        console.log(`✅ Dropped unique index: ${idx.name}`);
      }
    }
  } catch (err) {
    if (
      err.codeName !== "NamespaceNotFound" &&
      err.code !== 26 &&
      err.codeName !== "IndexNotFound" &&
      err.code !== 27
    ) {
      console.log("Attendance index notice:", err.message);
    }
  }
};

// ======================================================
// HEALTH CHECK  (public — no data exposed)
// GET /api/attendance/health
// ======================================================

router.get("/health", async (req, res) => {
  try {
    const count = await Attendance.countDocuments();
    res.json({ success: true, message: "Attendance API working.", records: count });
  } catch (error) {
    console.error("❌ Attendance health error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ======================================================
// GET ALL ATTENDANCE — admin/superadmin only
// GET /api/attendance
// ======================================================

router.get(
  "/",
  authMiddleware,
  requireRole(["admin", "superadmin"]),
  async (req, res) => {
    try {
      const records = await Attendance.find()
        .sort({ date: -1, createdAt: -1 })
        .lean();
      res.json({ success: true, count: records.length, records });
    } catch (error) {
      console.error("❌ Get attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// GET ATTENDANCE BY STUDENT — auth required
// Students: own records only.  Faculty/admin: any.
// GET /api/attendance/student/:studentId
// ======================================================

router.get("/student/:studentId", authMiddleware, async (req, res) => {
  try {
    const studentId = String(req.params.studentId).trim();

    if (!studentId) {
      return res.status(400).json({ success: false, error: "Student ID is required." });
    }

    // Enforce student-owns-own
    const callerRole = (req.user.role || "").toLowerCase();
    const isOwn =
      req.user.id === studentId ||
      String(req.user._id) === studentId ||
      (req.user.studentId && req.user.studentId.toLowerCase() === studentId.toLowerCase()) ||
      studentId.toLowerCase() === "me";

    if (callerRole === "student" && !isOwn) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You can only view your own attendance.",
      });
    }

    const targetId = studentId.toLowerCase() === "me" ? (req.user.studentId || String(req.user.id)) : studentId;

    const records = await Attendance.find({
      $or: [
        { studentId: targetId },
        { studentId: String(req.user.id) },
        ...(req.user.studentId ? [{ studentId: req.user.studentId }] : []),
      ],
    })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    const total = records.length;
    const present = records.filter((r) => String(r.status).toLowerCase() === "present").length;
    const absent = records.filter((r) => String(r.status).toLowerCase() === "absent").length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

    res.json({
      success: true,
      studentId,
      summary: { total, present, absent, percentage },
      records,
    });
  } catch (error) {
    console.error("❌ Student attendance error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ======================================================
// GET ATTENDANCE BY SUBJECT — faculty/admin only
// GET /api/attendance/subject/:subject
// ======================================================

router.get(
  "/subject/:subject",
  authMiddleware,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req, res) => {
    try {
      const subject = decodeURIComponent(req.params.subject);
      const records = await Attendance.find({ subject })
        .sort({ date: -1, createdAt: -1, studentId: 1 })
        .lean();
      res.json({ success: true, subject, count: records.length, records });
    } catch (error) {
      console.error("❌ Subject attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// GET ATTENDANCE BY DATE — faculty/admin only
// GET /api/attendance/date/:date
// ======================================================

router.get(
  "/date/:date",
  authMiddleware,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req, res) => {
    try {
      const date = String(req.params.date).trim();
      const records = await Attendance.find({ date })
        .sort({ createdAt: -1, studentId: 1 })
        .lean();
      res.json({ success: true, date, count: records.length, records });
    } catch (error) {
      console.error("❌ Date attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// GET ATTENDANCE BY SESSION — faculty/admin only
// Returns all records for a specific sessionId so
// faculty can verify a session was already submitted.
// GET /api/attendance/session/:sessionId
// ======================================================

router.get(
  "/session/:sessionId",
  authMiddleware,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req, res) => {
    try {
      const sessionId = String(req.params.sessionId).trim();

      if (!sessionId) {
        return res.status(400).json({ success: false, error: "sessionId is required." });
      }

      const records = await Attendance.find({ sessionId })
        .sort({ createdAt: -1, studentId: 1 })
        .lean();

      res.json({
        success: true,
        sessionId,
        count: records.length,
        alreadySubmitted: records.length > 0,
        records,
      });
    } catch (error) {
      console.error("❌ Session attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// CHECK SESSION — lightweight duplicate check
// POST /api/attendance/check-session
//
// Body: { subjectCode, date, slot, time, year, section, branch, college }
// Returns: { alreadySubmitted, sessionId, count }
//
// Faculty calls this before opening the mark-attendance
// sheet so the UI can warn "Already submitted for this slot".
// ======================================================

router.post(
  "/check-session",
  authMiddleware,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req, res) => {
    try {
      const { subjectCode, date, slot, time, year, section, branch, college } = req.body;

      if (!subjectCode || !date) {
        return res.status(400).json({
          success: false,
          error: "subjectCode and date are required.",
        });
      }

      const sessionId = generateSessionId({ subjectCode, date, slot, time, year, section, branch, college });
      const count = await Attendance.countDocuments({ sessionId });

      res.json({
        success: true,
        sessionId,
        alreadySubmitted: count > 0,
        count,
      });
    } catch (error) {
      console.error("❌ Check session error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// MARK SINGLE ATTENDANCE
// POST /api/attendance
// ======================================================

router.post(
  "/",
  authMiddleware,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req, res) => {
    try {
      const {
        studentId,
        studentName,
        subject,
        subjectCode,
        date,
        status,
        year,
        section,
        branch,
        course,
        college,
        slot,
        time,
      } = req.body;

      // ── Validate required fields ──────────────────────
      if (!studentId || String(studentId).trim() === "") {
        return res.status(400).json({ success: false, error: "studentId is required." });
      }
      if (!studentName) return res.status(400).json({ success: false, error: "studentName is required." });
      if (!subject) return res.status(400).json({ success: false, error: "subject is required." });
      if (!subjectCode) return res.status(400).json({ success: false, error: "subjectCode is required." });
      if (!date) return res.status(400).json({ success: false, error: "date is required." });
      if (status !== "Present" && status !== "Absent") {
        return res.status(400).json({ success: false, error: "status must be Present or Absent." });
      }
      if (!year) return res.status(400).json({ success: false, error: "year is required." });
      if (!section) return res.status(400).json({ success: false, error: "section is required." });
      if (!branch) return res.status(400).json({ success: false, error: "branch is required." });

      const normalizedStudentId = String(studentId).trim();
      const resolvedCollege = college || "LIFESYNC-DEMO-COLLEGE";

      // ── Generate session ID server-side ───────────────
      const sessionId = generateSessionId({ subjectCode, date, slot, time, year, section, branch, college: resolvedCollege });

      // ── Duplicate check ───────────────────────────────
      // Only applies when sessionId is non-empty (always true here).
      const existing = await Attendance.findOne({ studentId: normalizedStudentId, sessionId });
      if (existing) {
        return res.status(409).json({
          success: false,
          error: "Attendance already marked for this student and session.",
          sessionId,
          existingRecord: existing,
        });
      }

      const attendance = await Attendance.create({
        studentId: normalizedStudentId,
        studentName,
        subject,
        subjectCode,
        date,
        status,
        year,
        section,
        branch,
        course: course || "B.Tech",
        college: resolvedCollege,
        markedBy: req.user.id,
        slot: slot || "",
        time: time || "",
        sessionId,
      });

      res.status(200).json({ success: true, message: "Attendance saved successfully.", record: attendance });
    } catch (error) {
      console.error("❌ Save attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// BULK ATTENDANCE
// POST /api/attendance/bulk
//
// Phase 2 session logic:
//   1. Generate a single sessionId for the entire batch
//      (all students in one submission share the same session).
//   2. Query which students already have a record for this
//      sessionId.
//   3. Skip those students (no insert) and collect them in
//      `skipped`.
//   4. Insert only the new records.
//   5. Return counts of inserted, skipped, and a warning if
//      the entire batch was already submitted.
// ======================================================

router.post(
  "/bulk",
  authMiddleware,
  requireRole(["faculty", "admin", "superadmin"]),
  async (req, res) => {
    try {
      const {
        subject,
        subjectCode,
        date,
        year,
        section,
        branch,
        course,
        college,
        slot,
        time,
        students,
      } = req.body;

      // ── Validate required fields ──────────────────────
      if (!subject) return res.status(400).json({ success: false, error: "subject is required." });
      if (!subjectCode) return res.status(400).json({ success: false, error: "subjectCode is required." });
      if (!date) return res.status(400).json({ success: false, error: "date is required." });
      if (!year) return res.status(400).json({ success: false, error: "year is required." });
      if (!section) return res.status(400).json({ success: false, error: "section is required." });
      if (!branch) return res.status(400).json({ success: false, error: "branch is required." });

      if (!Array.isArray(students)) {
        return res.status(400).json({ success: false, error: "students must be an array." });
      }
      if (students.length === 0) {
        return res.status(400).json({ success: false, error: "At least one student is required." });
      }

      const resolvedCollege = college || "LIFESYNC-DEMO-COLLEGE";

      // ── Generate ONE sessionId for this batch ─────────
      const sessionId = generateSessionId({
        subjectCode,
        date,
        slot,
        time,
        year,
        section,
        branch,
        college: resolvedCollege,
      });

      // ── Find students already recorded for this session ─
      const existingRecords = await Attendance.find({ sessionId }).select("studentId").lean();
      const alreadyRecorded = new Set(existingRecords.map((r) => String(r.studentId).trim()));

      // ── Build new records, skipping duplicates ─────────
      const recordsToInsert = [];
      const skippedStudents = [];

      for (const student of students) {
        const sid = student.studentId !== undefined && student.studentId !== null
          ? String(student.studentId).trim()
          : "";

        if (!sid || !student.studentName) continue;
        if (student.status !== "Present" && student.status !== "Absent") continue;

        if (alreadyRecorded.has(sid)) {
          skippedStudents.push({ studentId: sid, studentName: student.studentName, reason: "duplicate" });
          continue;
        }

        recordsToInsert.push({
          studentId: sid,
          studentName: student.studentName,
          subject,
          subjectCode,
          date,
          slot: slot || "",
          time: time || "",
          status: student.status,
          year,
          section,
          branch,
          course: course || "B.Tech",
          college: resolvedCollege,
          markedBy: req.user.id,
          sessionId,
        });
      }

      // ── All students already submitted ─────────────────
      if (recordsToInsert.length === 0 && skippedStudents.length > 0) {
        return res.status(409).json({
          success: false,
          alreadySubmitted: true,
          sessionId,
          error: "Attendance for this session was already submitted. No new records were created.",
          skipped: skippedStudents.length,
          skippedStudents,
        });
      }

      if (recordsToInsert.length === 0) {
        return res.status(400).json({
          success: false,
          error: "No valid student attendance data found.",
        });
      }

      // ── Insert new records ─────────────────────────────
      let insertedRecords;
      try {
        insertedRecords = await Attendance.insertMany(recordsToInsert, { ordered: false });
      } catch (insertError) {
        if (insertError.code === 11000 || insertError.name === "BulkWriteError") {
          // Legacy unique index still present — drop it and retry
          console.warn("⚠️ Legacy unique index still active — dropping and retrying...");
          await dropLegacyUniqueIndex();
          insertedRecords = await Attendance.insertMany(recordsToInsert, { ordered: false });
        } else {
          throw insertError;
        }
      }

      const inserted = insertedRecords.length;
      const present = recordsToInsert.filter((r) => r.status === "Present").length;
      const absent = recordsToInsert.filter((r) => r.status === "Absent").length;
      const total = recordsToInsert.length;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      console.log("✅ Bulk attendance saved:", {
        sessionId,
        subject,
        date,
        year,
        section,
        total,
        inserted,
        skipped: skippedStudents.length,
        present,
        absent,
        percentage,
      });

      res.json({
        success: true,
        message: "Attendance saved successfully.",
        sessionId,
        summary: { total, inserted, skipped: skippedStudents.length, present, absent, percentage },
        count: inserted,
        records: insertedRecords,
        skippedStudents: skippedStudents.length > 0 ? skippedStudents : undefined,
      });
    } catch (error) {
      console.error("❌ Bulk attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// ATTENDANCE SUMMARY — admin/superadmin only
// GET /api/attendance/summary
// ======================================================

router.get(
  "/summary",
  authMiddleware,
  requireRole(["admin", "superadmin"]),
  async (req, res) => {
    try {
      const records = await Attendance.find().lean();
      const total = records.length;
      const present = records.filter((r) => r.status === "Present").length;
      const absent = records.filter((r) => r.status === "Absent").length;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      res.json({ success: true, summary: { total, present, absent, percentage } });
    } catch (error) {
      console.error("❌ Attendance summary error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// DELETE ALL RECORDS FOR A STUDENT — admin only
// DELETE /api/attendance/student/:studentId
// ======================================================

router.delete(
  "/student/:studentId",
  authMiddleware,
  requireRole(["admin", "superadmin"]),
  async (req, res) => {
    try {
      const studentId = String(req.params.studentId).trim();
      const result = await Attendance.deleteMany({
        $or: [{ studentId }, { studentId: String(studentId) }],
      });
      res.json({
        success: true,
        message: `Deleted ${result.deletedCount} attendance records for student ${studentId}`,
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      console.error("❌ Delete student attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// RESET ALL ATTENDANCE — superadmin only
// DELETE /api/attendance/reset
// ======================================================

router.delete(
  "/reset",
  authMiddleware,
  requireRole(["superadmin"]),
  async (req, res) => {
    try {
      const result = await Attendance.deleteMany({});
      res.json({
        success: true,
        message: `Deleted all ${result.deletedCount} attendance records`,
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      console.error("❌ Reset attendance error:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);

// ======================================================
// EXPORTS
// ======================================================

module.exports = router;
module.exports.dropLegacyUniqueIndex = dropLegacyUniqueIndex;
