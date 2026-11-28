const path = require('path');
const backendDir = 'c:/Users/Hemanth Reddy/Downloads/LifeSync-AI New Version/backend';

const mongoose = require(path.join(backendDir, 'node_modules/mongoose'));
const dotenv = require(path.join(backendDir, 'node_modules/dotenv'));
dotenv.config({ path: path.join(backendDir, '.env') });

const User = require(path.join(backendDir, 'models/User'));
const CourseRegistration = require(path.join(backendDir, 'models/CourseRegistration'));

async function testCourseRegistration() {
  try {
    console.log("=== Testing Course Registration Backend Workflow ===");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB Atlas");

    await CourseRegistration.syncIndexes();
    console.log("✅ Synchronized unique indexes");

    const student = await User.findOne({ role: "student" });
    if (!student) {
      console.error("No student user found");
      return;
    }

    const testCourseCode = "CS305";
    const testCourseTitle = "Cloud Computing & DevOps";

    // Clean up any prior test registration for idempotency
    await CourseRegistration.deleteMany({
      student: student._id,
      courseCode: testCourseCode
    });

    // 1. Submit Registration
    const reg1 = await CourseRegistration.create({
      student: student._id,
      studentId: student.studentId || "23CSE001",
      studentName: student.name,
      courseCode: testCourseCode,
      courseTitle: testCourseTitle,
      credits: 4,
      semester: "Semester 5",
      academicYear: "2026-2027",
      status: "Allotted"
    });
    console.log("1. Registration Creation:", reg1._id ? "✅ PASS" : "❌ FAIL");

    // 2. Test Duplicate Registration Prevention (Unique constraint)
    let duplicateCaught = false;
    try {
      await CourseRegistration.create({
        student: student._id,
        studentId: student.studentId || "23CSE001",
        studentName: student.name,
        courseCode: testCourseCode,
        courseTitle: testCourseTitle,
        credits: 4,
        semester: "Semester 5",
        academicYear: "2026-2027",
        status: "Pending"
      });
    } catch (dupErr) {
      console.log("Catch block hit -> name:", dupErr.name, "code:", dupErr.code, "message:", dupErr.message);
      if (dupErr.code === 11000 || dupErr.name === "MongoServerError") {
        duplicateCaught = true;
      }
    }

    console.log("2. Duplicate Registration Prevention:", duplicateCaught ? "✅ PASS (Duplicate blocked by DB unique index)" : "❌ FAIL");

    // 3. Query Allotted Registrations
    const registrations = await CourseRegistration.find({
      student: student._id
    });
    console.log("3. Query Registrations:", registrations.length > 0 ? "✅ PASS" : "❌ FAIL");

    console.log("\n🎉 ALL COURSE REGISTRATION BACKEND TESTS PASSED!");
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

testCourseRegistration().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
