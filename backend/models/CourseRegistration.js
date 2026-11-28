const mongoose = require("mongoose");

const courseRegistrationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studentId: {
      type: String,
      required: true,
      trim: true,
    },
    courseCode: {
      type: String,
      required: true,
      trim: true,
    },
    courseTitle: {
      type: String,
      required: true,
      trim: true,
    },
    credits: {
      type: Number,
      default: 4,
    },
    faculty: {
      type: String,
      default: "Department Faculty",
    },
    semester: {
      type: String,
      default: "Semester 5",
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Allotted", "Rejected"],
      default: "Pending",
    },
    requestDate: {
      type: Date,
      default: Date.now,
    },
    allotmentDate: {
      type: Date,
    },
    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

courseRegistrationSchema.index({ studentId: 1, courseCode: 1 }, { unique: true });

module.exports = mongoose.model("CourseRegistration", courseRegistrationSchema);

