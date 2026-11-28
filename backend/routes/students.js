const express = require("express");
const router = express.Router();
const User = require("../models/User");
const CourseRegistration = require("../models/CourseRegistration");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

// ======================================================
// GET STUDENT PROFILE (Self)
// GET /api/students/profile
// ======================================================

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("_id name email role year section branch studentId phone contactEmail address avatarUrl guardian createdAt")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Student profile not found",
      });
    }

    const studentId = user.studentId || "23CSE001";

    res.json({
      success: true,
      profile: {
        id: String(user._id),
        name: user.name,
        loginEmail: user.email,
        contactEmail: user.contactEmail || user.email,
        role: user.role || "student",
        studentId,
        year: user.year || "3rd Year",
        section: user.section || "Section A",
        branch: user.branch || "CSE - AI",
        phone: user.phone || "+91 98765 43210",
        address: user.address || "No. 24, 3rd Cross Street, Velachery, Chennai - 600042, Tamil Nadu, India.",
        avatarUrl: user.avatarUrl || "",
        guardian: {
          name: user.guardian?.name || "Kumaravel K",
          relationship: user.guardian?.relationship || "Father",
          phone: user.guardian?.phone || "+91 98480 12345",
          email: user.guardian?.email || "kumaravel@gmail.com",
        },
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get student profile error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch student profile",
    });
  }
});

// ======================================================
// UPDATE STUDENT PROFILE (Self — Editable Permitted Fields Only)
// PUT /api/students/profile
// Strictly protects: studentId, email (login), password, role, year, section, branch
// ======================================================

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { phone, contactEmail, address, avatarUrl, guardian } = req.body;

    const updateData = {};

    // 1. Phone validation
    if (phone !== undefined) {
      const cleanPhone = String(phone).trim();
      if (cleanPhone && !/^[0-9+\s-]{7,20}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          error: "Invalid phone number format. Please enter a valid 10-digit number.",
        });
      }
      updateData.phone = cleanPhone;
    }

    // 2. Contact Email validation (distinct from auth login email)
    if (contactEmail !== undefined) {
      const cleanEmail = String(contactEmail).trim().toLowerCase();
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          error: "Invalid contact email address format.",
        });
      }
      updateData.contactEmail = cleanEmail;
    }

    // 3. Residential Address
    if (address !== undefined) {
      updateData.address = String(address).trim().slice(0, 500);
    }

    // 4. Avatar URL / Photo (base64 data URL or web image link)
    if (avatarUrl !== undefined) {
      const cleanAvatar = String(avatarUrl).trim();
      // Cap at 2MB payload to protect database performance
      if (cleanAvatar.length > 3 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          error: "Profile image is too large. Maximum size is 2MB.",
        });
      }
      updateData.avatarUrl = cleanAvatar;
    }

    // 5. Parent / Guardian Details
    if (guardian && typeof guardian === "object") {
      updateData.guardian = {
        name: String(guardian.name || "").trim().slice(0, 100),
        relationship: String(guardian.relationship || "Father").trim().slice(0, 50),
        phone: String(guardian.phone || "").trim().slice(0, 20),
        email: String(guardian.email || "").trim().toLowerCase().slice(0, 100),
      };

      if (updateData.guardian.phone && !/^[0-9+\s-]{7,20}$/.test(updateData.guardian.phone)) {
        return res.status(400).json({
          success: false,
          error: "Invalid guardian phone number format.",
        });
      }

      if (updateData.guardian.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.guardian.email)) {
        return res.status(400).json({
          success: false,
          error: "Invalid guardian email address format.",
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("_id name email role year section branch studentId phone contactEmail address avatarUrl guardian");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: "Student user not found",
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      profile: {
        id: String(updatedUser._id),
        name: updatedUser.name,
        loginEmail: updatedUser.email,
        contactEmail: updatedUser.contactEmail || updatedUser.email,
        role: updatedUser.role || "student",
        studentId: updatedUser.studentId || "23CSE001",
        year: updatedUser.year || "3rd Year",
        section: updatedUser.section || "Section A",
        branch: updatedUser.branch || "CSE - AI",
        phone: updatedUser.phone || "",
        address: updatedUser.address || "",
        avatarUrl: updatedUser.avatarUrl || "",
        guardian: {
          name: updatedUser.guardian?.name || "",
          relationship: updatedUser.guardian?.relationship || "Father",
          phone: updatedUser.guardian?.phone || "",
          email: updatedUser.guardian?.email || "",
        },
      },
    });
  } catch (error) {
    console.error("Update student profile error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update profile",
    });
  }
});

// ======================================================
// COURSE CATALOG & REGISTRATION WORKFLOW
// ======================================================

const availableCatalog = [
  {
    courseCode: "CS305",
    courseTitle: "Cloud Computing & DevOps",
    credits: 4,
    faculty: "Dr. A. Karthik",
    department: "Computer Science",
    prerequisite: "Operating Systems, Computer Networks",
    capacity: 60,
    enrolled: 42,
  },
  {
    courseCode: "CS306",
    courseTitle: "Deep Learning & AI Applications",
    credits: 4,
    faculty: "Dr. S. Meenakshi",
    department: "Computer Science",
    prerequisite: "Data Structures, Python",
    capacity: 60,
    enrolled: 55,
  },
  {
    courseCode: "CS307",
    courseTitle: "Cybersecurity & Network Defense",
    credits: 3,
    faculty: "Prof. N. Balaji",
    department: "Computer Science",
    prerequisite: "Computer Networks",
    capacity: 50,
    enrolled: 38,
  },
  {
    courseCode: "CS308",
    courseTitle: "Big Data Analytics with Apache Spark",
    credits: 3,
    faculty: "Dr. T. Venkat",
    department: "Computer Science",
    prerequisite: "Database Management Systems",
    capacity: 55,
    enrolled: 48,
  },
];

router.get("/courses/catalog", authMiddleware, (req, res) => {
  res.json({
    success: true,
    courses: availableCatalog,
  });
});

router.get("/courses/registrations", authMiddleware, async (req, res) => {
  try {
    const studentId = req.user.studentId || "23CSE001";
    const registrations = await CourseRegistration.find({
      $or: [{ student: req.user.id }, { studentId }],
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      registrations,
    });
  } catch (error) {
    console.error("Get registrations error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch registrations" });
  }
});

router.post("/courses/register", authMiddleware, async (req, res) => {
  try {
    const { courseCode } = req.body;
    if (!courseCode) {
      return res.status(400).json({ success: false, error: "Course code is required" });
    }

    const course = availableCatalog.find((c) => c.courseCode === courseCode);
    if (!course) {
      return res.status(404).json({ success: false, error: "Course not found in active catalog" });
    }

    const studentId = req.user.studentId || "23CSE001";

    const existing = await CourseRegistration.findOne({
      $or: [
        { student: req.user.id, courseCode },
        { studentId, courseCode },
      ],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        error: `You have already registered for ${course.courseTitle} (${existing.status}). Duplicate registration is not permitted.`,
      });
    }

    const newRegistration = await CourseRegistration.create({
      student: req.user.id,
      studentId,
      courseCode: course.courseCode,
      courseTitle: course.courseTitle,
      credits: course.credits,
      faculty: course.faculty,
      semester: req.user.year ? `${req.user.year} - V Semester` : "III Year - V Semester",
      status: "Pending",
      requestDate: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Course registration request submitted successfully. Awaiting faculty/admin approval.",
      registration: newRegistration,
    });
  } catch (error) {
    console.error("Course register error:", error);
    res.status(500).json({ success: false, error: "Failed to process course registration" });
  }
});

// ======================================================
// GET ALL COURSE REGISTRATION REQUESTS (Faculty / Admin only)
// GET /api/students/courses/requests
// ======================================================

router.get("/courses/requests", authMiddleware, requireRole(["faculty", "admin", "superadmin"]), async (req, res) => {
  try {
    const requests = await CourseRegistration.find()
      .populate("student", "name email branch section year studentId")
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("Get course requests error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch course registration requests" });
  }
});

// ======================================================
// APPROVE / REJECT COURSE ALLOTMENT (Faculty / Admin only)
// PUT /api/students/courses/allotment/:id
// ======================================================

router.put("/courses/allotment/:id", authMiddleware, requireRole(["faculty", "admin", "superadmin"]), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const allowedStatuses = ["Allotted", "Approved", "Rejected", "Pending"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${allowedStatuses.join(", ")}`,
      });
    }

    const registration = await CourseRegistration.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status,
          remarks: remarks || (status === "Allotted" ? "Allotted by Academic Faculty" : "Application Reviewed"),
          allotmentDate: status === "Allotted" || status === "Approved" ? new Date() : undefined,
        },
      },
      { new: true }
    );

    if (!registration) {
      return res.status(404).json({
        success: false,
        error: "Course registration record not found",
      });
    }

    res.json({
      success: true,
      message: `Course registration status successfully updated to ${status}`,
      registration,
    });
  } catch (error) {
    console.error("Course allotment update error:", error);
    res.status(500).json({ success: false, error: "Failed to update course allotment status" });
  }
});

// ======================================================
// GET ALL STUDENTS (Faculty / Admin only)
// ======================================================

router.get("/", authMiddleware, requireRole(["faculty", "admin", "superadmin"]), async (req, res) => {
  try {
    const users = await User.find({})
      .select("_id name email role year section branch studentId phone")
      .lean();

    const students = users.map((user) => ({
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role || "student",
      year: user.year || "",
      section: user.section || "",
      branch: user.branch || "",
      studentId: user.studentId || "",
    }));

    res.json({
      success: true,
      students,
    });
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch students",
    });
  }
});

// ======================================================
// TEMPORARY DEBUG: Update a specific student's details
// ======================================================

router.put("/update-hemanth", authMiddleware, requireRole(["superadmin"]), async (req, res) => {
  try {
    const student = await User.findByIdAndUpdate(
      "6a743e4bd32f47266bfd9990",
      {
        $set: {
          role: "student",
          year: "3rd Year",
          section: "Section A",
          branch: "CSE - AI",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("_id name email role year section branch");

    if (!student) {
      return res.status(404).json({
        success: false,
        error: "Student not found",
      });
    }

    res.json({
      success: true,
      message: "Student details updated",
      student,
    });
  } catch (error) {
    console.error("Update student error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update student",
    });
  }
});

module.exports = router;
