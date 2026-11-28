import { useMemo, useState, useEffect } from "react";

import {
  GraduationCap,
  Users,
  CalendarDays,
  Clock3,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Send,
  BarChart3,
  Search,
  Filter,
  CheckCheck,
  UserCheck,
  UserX,
  BookOpen,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ======================================================
// FACULTY
// ======================================================

function Faculty() {
  // ====================================================
  // FILTERS
  // ====================================================

  const [selectedYear, setSelectedYear] =
    useState("All Years");

  const [selectedSection, setSelectedSection] =
    useState("All Sections");

  const [selectedBranch, setSelectedBranch] =
    useState("All Branches");

  const [selectedCollege, setSelectedCollege] =
    useState("LIFESYNC-DEMO-COLLEGE");

  // ====================================================
  // CLASS
  // ====================================================

  const [selectedClass, setSelectedClass] =
    useState(null);

  // ====================================================
  // SEARCH
  // ====================================================

  const [searchStudent, setSearchStudent] =
    useState("");

  // ====================================================
  // SUBMISSION
  // ====================================================

  const [submitted, setSubmitted] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  // ====================================================
  // YEARS
  // ====================================================

  const years = [
    "1st Year",
    "2nd Year",
    "3rd Year",
    "4th Year",
  ];

  // ====================================================
  // SECTIONS
  // ====================================================

  const sections = [
    "Section A",
    "Section B",
    "Section C",
    "Section D",
  ];

  // ====================================================
  // BRANCHES
  // ====================================================

  const branches = [
    "CSE",
    "CSE - AI",
    "CSE - AI & ML",
    "CSE - Data Science",
    "CSE - AI & DS",
    "ECE",
    "EEE",
    "Mechanical",
    "Civil",
  ];

  // ====================================================
  // CLASSES
  // ====================================================

  const classes = [
    {
      id: 1,
      time: "08:00 - 09:00",
      slot: "A",
      subject: "Data Structures",
      code: "CSE0301",
      branch: "CSE - AI",
      year: "1st Year",
      section: "Section A",
    },

    {
      id: 2,
      time: "09:00 - 10:00",
      slot: "B",
      subject: "Programming in Java",
      code: "CSE0302",
      branch: "CSE - AI",
      year: "2nd Year",
      section: "Section A",
    },

    {
      id: 3,
      time: "10:00 - 11:00",
      slot: "C",
      subject: "Artificial Intelligence",
      code: "CSE0303",
      branch: "CSE - AI",
      year: "3rd Year",
      section: "Section B",
    },

    {
      id: 4,
      time: "11:00 - 12:00",
      slot: "D",
      subject: "Database Management Systems",
      code: "CSE0304",
      branch: "CSE - AI",
      year: "3rd Year",
      section: "Section A",
    },

    {
      id: 5,
      time: "13:00 - 14:00",
      slot: "A",
      subject: "Machine Learning",
      code: "CSE0401",
      branch: "CSE - AI",
      year: "4th Year",
      section: "Section A",
    },

    {
      id: 6,
      time: "14:00 - 15:00",
      slot: "B",
      subject: "Natural Language Processing",
      code: "CSE0402",
      branch: "CSE - AI",
      year: "4th Year",
      section: "Section B",
    },
  ];

  // ====================================================
  // STUDENTS
  // ====================================================

  
const [students, setStudents] = useState([]);

useEffect(() => {
  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token") || "";
      const response = await fetch(`${API_URL}/api/students`, {
        headers: { Authorization: token },
      });
      const data = await response.json();

      if (data.success) {
        setStudents(data.students);
      } else {
        console.error("Failed to load students:", data.error);
      }
    } catch (error) {
      console.error("Students fetch error:", error);
    }
  };

  fetchStudents();
}, []);

  // ====================================================
  // ATTENDANCE STATE
  // ====================================================

  const [attendance, setAttendance] =
    useState(() => {
      const initial = {};

      students.forEach((student) => {
        initial[student.id] = true;
      });

      return initial;
    });

  // ====================================================
  // FILTER CLASSES
  // ====================================================

  const filteredClasses = useMemo(() => {
    return classes.filter((item) => {
      const yearMatch =
        selectedYear === "All Years" ||
        item.year === selectedYear;

      const sectionMatch =
        selectedSection === "All Sections" ||
        item.section === selectedSection;

      const branchMatch =
        selectedBranch === "All Branches" ||
        item.branch === selectedBranch;

      return (
        yearMatch &&
        sectionMatch &&
        branchMatch
      );
    });
  }, [
    selectedYear,
    selectedSection,
    selectedBranch,
  ]);

  // ====================================================
  // FILTER STUDENTS
  // ====================================================

  const filteredStudents = useMemo(() => {
    if (!selectedClass) {
      return [];
    }

    return students.filter((student) => {
      const classMatch =
        student.year === selectedClass.year &&
        student.section === selectedClass.section &&
        student.branch === selectedClass.branch;

      const search =
        searchStudent.toLowerCase().trim();

      const searchMatch =
        search === "" ||
        student.name
          .toLowerCase()
          .includes(search) ||
        student.roll
          .toLowerCase()
          .includes(search);

      return classMatch && searchMatch;
    });
  }, [
    selectedClass,
    searchStudent,
  ]);

  // ====================================================
  // COUNTS
  // ====================================================

  const presentCount =
    filteredStudents.filter(
      (student) =>
        attendance[student.id]
    ).length;

  const absentCount =
    filteredStudents.length -
    presentCount;

  const attendancePercentage =
    filteredStudents.length > 0
      ? Math.round(
          (presentCount /
            filteredStudents.length) *
            100
        )
      : 0;

  // ====================================================
  // SELECT CLASS
  // ====================================================

  const handleClassSelect = (item) => {
    setSelectedClass(item);
    setSearchStudent("");
    setSubmitted(false);
  };

  // ====================================================
  // TOGGLE STUDENT
  // ====================================================

  const toggleAttendance = (studentId) => {
    setAttendance((current) => ({
      ...current,
      [studentId]:
        !current[studentId],
    }));

    setSubmitted(false);
  };

  // ====================================================
  // ALL PRESENT
  // ====================================================

  const markAllPresent = () => {
    setAttendance((current) => {
      const updated = {
        ...current,
      };

      filteredStudents.forEach(
        (student) => {
          updated[student.id] = true;
        }
      );

      return updated;
    });

    setSubmitted(false);
  };

  // ====================================================
  // ALL ABSENT
  // ====================================================

  const markAllAbsent = () => {
    setAttendance((current) => {
      const updated = {
        ...current,
      };

      filteredStudents.forEach(
        (student) => {
          updated[student.id] = false;
        }
      );

      return updated;
    });

    setSubmitted(false);
  };

 // ======================================================
// SUBMIT ATTENDANCE TO MONGODB
// ======================================================

const submitAttendance = async () => {
  if (!selectedClass) {
    alert("Please select a class first.");
    return;
  }

  if (filteredStudents.length === 0) {
    alert("No students found for this class.");
    return;
  }

  try {
    setSubmitting(true);
    setSubmitted(false);

    // --------------------------------------------
    // TODAY DATE
    // --------------------------------------------

    const now = new Date();

    const date =
      now.getFullYear() +
      "-" +
      String(now.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(now.getDate()).padStart(2, "0");

    // --------------------------------------------
    // PREPARE STUDENTS
    // --------------------------------------------

    const attendanceStudents = filteredStudents.map(
      (student) => ({
        studentId: String(student.id),
        studentName: student.name,

        status: attendance[student.id]
          ? "Present"
          : "Absent",
      })
    );
    console.log("Faculty student IDs:", attendanceStudents);

    console.log(
      "📤 Sending attendance:",
      {
        subject: selectedClass.subject,
        date,
        year: selectedClass.year,
        section: selectedClass.section,
        branch: selectedClass.branch,
        students: attendanceStudents,
      }
    );

    // --------------------------------------------
    // CORRECT BACKEND API
    // POST /api/attendance/bulk
    // --------------------------------------------

    const response = await fetch(
      `${API_URL}/api/attendance/bulk`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("token") || "",
        },

        body: JSON.stringify({
          college: selectedCollege,

          course: "B.Tech",

          subject: selectedClass.subject,

          subjectCode: selectedClass.code,

          slot: selectedClass.slot,

          time: selectedClass.time,

          date,

          year: selectedClass.year,

          section: selectedClass.section,

          branch: selectedClass.branch,

          markedBy: (JSON.parse(localStorage.getItem("user") || "{}")).id || "",

          students: attendanceStudents,
        }),
      }
    );

    // --------------------------------------------
    // READ RESPONSE
    // --------------------------------------------

    const data = await response.json();

    console.log(
      "📥 Attendance API response:",
      data
    );

    // --------------------------------------------
    // ERROR
    // --------------------------------------------

    if (!response.ok || !data.success) {
      throw new Error(
        data.error ||
          "Attendance submission failed."
      );
    }

    // --------------------------------------------
    // SUCCESS
    // --------------------------------------------

        // --------------------------------------------
    // NOTIFY STUDENT CAMPUS (AUTO-UPDATE)
    // --------------------------------------------
    try {
      const channel = new BroadcastChannel("lifesync_attendance");
      channel.postMessage({ type: "ATTENDANCE_UPDATED", timestamp: Date.now() });
      setTimeout(() => {
        try { channel.close(); } catch {}
      }, 1000);
    } catch (e) {
      console.warn("BroadcastChannel error:", e);
    }

    try {
      localStorage.setItem("lifesync_attendance_updated", Date.now().toString());
    } catch (e) {
      console.warn("Storage update error:", e);
    }

    try {
      window.dispatchEvent(
        new CustomEvent("lifesync_attendance_updated", {
          detail: { timestamp: Date.now() },
        })
      );
    } catch (e) {
      console.warn("Event dispatch error:", e);
    }

    setSubmitted(true);

    alert(
      `Attendance submitted successfully!\n\n` +
      `Subject: ${selectedClass.subject}\n` +
      `Date: ${date}\n` +
      `Year: ${selectedClass.year}\n` +
      `Section: ${selectedClass.section}\n\n` +
      `Present: ${data.summary.present}\n` +
      `Absent: ${data.summary.absent}\n` +
      `Attendance: ${data.summary.percentage}%`
    );

    console.log(
      "✅ MongoDB Attendance Saved:",
      data
    );

  } catch (error) {

    console.error(
      "❌ Attendance Error:",
      error
    );

    alert(
      "Attendance submission failed.\n\n" +
      error.message
    );

  } finally {

    setSubmitting(false);

  }
};
  // ====================================================
  // RESET
  // ====================================================

  const resetFilters = () => {
    setSelectedYear(
      "All Years"
    );

    setSelectedSection(
      "All Sections"
    );

    setSelectedBranch(
      "All Branches"
    );

    setSelectedClass(null);

    setSearchStudent("");

    setSubmitted(false);
  };

  // ====================================================
  // UI
  // ====================================================

  return (
    <div className="min-h-screen bg-slate-950 px-5 py-8 text-white md:px-8">

      <div className="mx-auto max-w-7xl">

        {/* ==========================================
            HEADER
        ========================================== */}

        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">

          <div>

            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-cyan-400">

              <GraduationCap
                size={18}
              />

              LifeSync Faculty

            </div>

            <h1 className="text-3xl font-black md:text-4xl">
              Faculty Dashboard 👨‍🏫
            </h1>

            <p className="mt-2 text-slate-400">
              Manage classes, students
              and attendance.
            </p>

          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 px-5 py-4">

            <p className="text-xs uppercase tracking-wider text-slate-500">
              Faculty
            </p>

            <p className="mt-1 font-bold">
              Faculty Member
            </p>

            <p className="text-sm text-cyan-400">
              CSE - AI Department
            </p>

          </div>

        </div>

        {/* ==========================================
            FILTERS
        ========================================== */}

        <div className="mb-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-6">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">

              <Filter size={21} />

            </div>

            <div>

              <h2 className="text-lg font-bold">
                Class Filters
              </h2>

              <p className="text-sm text-slate-500">
                Select academic year,
                section and branch.
              </p>

            </div>

          </div>

          <div className="grid gap-4 md:grid-cols-4">

            {/* College */}

            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-300">
                College
              </label>

              <select
                value={selectedCollege}
                onChange={(e) => {
                  setSelectedCollege(
                    e.target.value
                  );

                  setSelectedClass(null);
                }}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
              >

                <option value="LIFESYNC-DEMO-COLLEGE">
                  LIFESYNC-DEMO-COLLEGE
                </option>

              </select>

            </div>

            {/* Year */}

            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Academic Year
              </label>

              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(
                    e.target.value
                  );

                  setSelectedClass(null);
                }}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
              >

                <option>
                  All Years
                </option>

                {years.map(
                  (year) => (
                    <option
                      key={year}
                      value={year}
                    >
                      {year}
                    </option>
                  )
                )}

              </select>

            </div>

            {/* Section */}

            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Section
              </label>

              <select
                value={
                  selectedSection
                }
                onChange={(e) => {
                  setSelectedSection(
                    e.target.value
                  );

                  setSelectedClass(null);
                }}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
              >

                <option>
                  All Sections
                </option>

                {sections.map(
                  (section) => (
                    <option
                      key={section}
                      value={section}
                    >
                      {section}
                    </option>
                  )
                )}

              </select>

            </div>

            {/* Branch */}

            <div>

              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Branch
              </label>

              <select
                value={
                  selectedBranch
                }
                onChange={(e) => {
                  setSelectedBranch(
                    e.target.value
                  );

                  setSelectedClass(null);
                }}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
              >

                <option>
                  All Branches
                </option>

                {branches.map(
                  (branch) => (
                    <option
                      key={branch}
                      value={branch}
                    >
                      {branch}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-400"
          >
            Reset Filters
          </button>

        </div>

        {/* ==========================================
            STATS
        ========================================== */}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            icon={
              <CalendarDays />
            }
            title="Today's Classes"
            value={
              filteredClasses.length
            }
          />

          <StatCard
            icon={<Users />}
            title="Students"
            value={
              filteredStudents.length
            }
          />

          <StatCard
            icon={
              <CheckCircle2 />
            }
            title="Present"
            value={presentCount}
          />

          <StatCard
            icon={<XCircle />}
            title="Absent"
            value={absentCount}
          />

        </div>

        {/* ==========================================
            MAIN
        ========================================== */}

        <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">

          {/* ========================================
              CLASSES
          ======================================== */}

          <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">

            <div className="mb-5 flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">

                <Clock3 />

              </div>

              <div>

                <h2 className="text-xl font-bold">
                  Today's Classes
                </h2>

                <p className="text-sm text-slate-500">
                  Select a class to mark
                  attendance.
                </p>

              </div>

            </div>

            <div className="mb-4 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-400">

              Showing{" "}

              <span className="font-bold text-cyan-400">
                {
                  filteredClasses.length
                }
              </span>{" "}

              classes

            </div>

            <div className="space-y-3">

              {filteredClasses.length ===
              0 ? (

                <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center">

                  <BookOpen
                    className="mx-auto text-slate-600"
                    size={40}
                  />

                  <p className="mt-4 font-semibold">
                    No classes found
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Try changing the
                    filters.
                  </p>

                </div>

              ) : (

                filteredClasses.map(
                  (item) => (

                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleClassSelect(
                          item
                        )
                      }
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selectedClass?.id ===
                        item.id
                          ? "border-cyan-400/40 bg-cyan-400/10"
                          : "border-slate-800 bg-slate-950 hover:border-cyan-400/20"
                      }`}
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div>

                          <p className="text-sm font-semibold text-cyan-400">
                            {
                              item.time
                            }{" "}
                            • SLOT{" "}
                            {
                              item.slot
                            }
                          </p>

                          <h3 className="mt-1 font-bold">
                            {
                              item.subject
                            }
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {
                              item.code
                            }
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {
                              item.branch
                            }{" "}
                            •{" "}
                            {
                              item.year
                            }{" "}
                            •{" "}
                            {
                              item.section
                            }
                          </p>

                        </div>

                        <span className="rounded-lg bg-slate-800 px-2 py-1 text-xs font-bold">
                          {
                            item.slot
                          }
                        </span>

                      </div>

                    </button>

                  )
                )

              )}

            </div>

          </section>

          {/* ========================================
              ATTENDANCE
          ======================================== */}

          <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">

            {!selectedClass ? (

              <div className="flex min-h-[550px] flex-col items-center justify-center text-center">

                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-cyan-400/10 text-cyan-400">

                  <ClipboardCheck
                    size={40}
                  />

                </div>

                <h2 className="mt-5 text-xl font-bold">
                  Select a Class
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Select today's class
                  from the left side to
                  view students and
                  mark attendance.
                </p>

              </div>

            ) : (

              <>

                {/* Header */}

                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                  <div>

                    <p className="text-sm text-cyan-400">
                      SLOT{" "}
                      {
                        selectedClass.slot
                      }{" "}
                      •{" "}
                      {
                        selectedClass.time
                      }
                    </p>

                    <h2 className="mt-1 text-2xl font-black">
                      {
                        selectedClass.subject
                      }
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {
                        selectedClass.code
                      }{" "}
                      •{" "}
                      {
                        selectedClass.branch
                      }{" "}
                      •{" "}
                      {
                        selectedClass.year
                      }{" "}
                      •{" "}
                      {
                        selectedClass.section
                      }
                    </p>

                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950 px-5 py-4 text-center">

                    <p className="text-xs text-slate-500">
                      Attendance
                    </p>

                    <p className="mt-1 text-2xl font-black text-cyan-400">
                      {
                        attendancePercentage
                      }
                      %
                    </p>

                  </div>

                </div>

                {/* All buttons */}

                <div className="mb-5 grid gap-3 sm:grid-cols-2">

                  <button
                    type="button"
                    onClick={
                      markAllPresent
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-bold text-emerald-400 hover:bg-emerald-400/20"
                  >

                    <UserCheck
                      size={17}
                    />

                    Mark All Present

                  </button>

                  <button
                    type="button"
                    onClick={
                      markAllAbsent
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm font-bold text-red-400 hover:bg-red-400/20"
                  >

                    <UserX
                      size={17}
                    />

                    Mark All Absent

                  </button>

                </div>

                {/* Search */}

                <div className="relative mb-5">

                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="text"
                    value={
                      searchStudent
                    }
                    onChange={(e) =>
                      setSearchStudent(
                        e.target.value
                      )
                    }
                    placeholder="Search student name or roll number..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400"
                  />

                </div>

                {/* Summary */}

                <div className="mb-5 grid grid-cols-3 gap-3">

                  <SummaryCard
                    title="Students"
                    value={
                      filteredStudents.length
                    }
                  />

                  <SummaryCard
                    title="Present"
                    value={
                      presentCount
                    }
                    positive
                  />

                  <SummaryCard
                    title="Absent"
                    value={
                      absentCount
                    }
                    negative
                  />

                </div>

                {/* Students */}

                <div className="space-y-3">

                  {filteredStudents.length ===
                  0 ? (

                    <div className="rounded-2xl border border-dashed border-slate-700 p-8 text-center">

                      <Users
                        className="mx-auto text-slate-600"
                        size={40}
                      />

                      <p className="mt-4 font-semibold">
                        No students found
                      </p>

                    </div>

                  ) : (

                    filteredStudents.map(
                      (student) => (

                        <div
                          key={
                            student.id
                          }
                          className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950 p-4"
                        >

                          <div className="flex min-w-0 items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 font-bold text-slate-950">
                              {
                                student.id
                              }
                            </div>

                            <div>

                              <p className="font-semibold">
                                {
                                  student.name
                                }
                              </p>

                              <p className="text-xs text-slate-500">
                                {
                                  student.roll
                                }
                              </p>

                            </div>

                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              toggleAttendance(
                                student.id
                              )
                            }
                            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${
                              attendance[
                                student.id
                              ]
                                ? "bg-emerald-400/10 text-emerald-400"
                                : "bg-red-400/10 text-red-400"
                            }`}
                          >

                            {attendance[
                              student.id
                            ] ? (
                              <>
                                <CheckCircle2
                                  size={17}
                                />

                                Present
                              </>
                            ) : (
                              <>
                                <XCircle
                                  size={17}
                                />

                                Absent
                              </>
                            )}

                          </button>

                        </div>

                      )
                    )

                  )}

                </div>

                {/* Submit */}

                <div className="mt-6 border-t border-slate-800 pt-5">

                  <div className="mb-4 flex justify-between">

                    <div className="text-sm">

                      <span className="font-semibold text-emerald-400">
                        {
                          presentCount
                        }{" "}
                        Present
                      </span>

                      <span className="mx-2 text-slate-700">
                        •
                      </span>

                      <span className="font-semibold text-red-400">
                        {
                          absentCount
                        }{" "}
                        Absent
                      </span>

                    </div>

                    {submitted && (
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">

                        <CheckCheck
                          size={17}
                        />

                        Saved

                      </div>
                    )}

                  </div>

                  <button
                    type="button"
                    onClick={
                      submitAttendance
                    }
                    disabled={
                      submitting
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    {submitting ? (
                      <>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Send
                          size={18}
                        />

                        Submit Attendance
                      </>
                    )}

                  </button>

                </div>

              </>

            )}

          </section>

        </div>

        {/* ==========================================
            FOOTER
        ========================================== */}

        <div className="mt-6 rounded-2xl border border-cyan-400/10 bg-cyan-400/5 p-5">

          <div className="flex gap-3">

            <BarChart3
              className="mt-1 shrink-0 text-cyan-400"
              size={20}
            />

            <div>

              <p className="font-semibold">
                LifeSync Attendance
                System
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-400">
                Faculty can select
                college, academic
                year, section and
                branch, select a
                subject, mark
                Present or Absent,
                and save attendance
                directly to MongoDB.
              </p>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

// ======================================================
// STAT CARD
// ======================================================

function StatCard({
  icon,
  title,
  value,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">

      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
        {icon}
      </div>

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <p className="mt-1 text-2xl font-black">
        {value}
      </p>

    </div>
  );
}

// ======================================================
// SUMMARY CARD
// ======================================================

function SummaryCard({
  title,
  value,
  positive,
  negative,
}) {
  let classes =
    "rounded-xl border border-slate-800 bg-slate-950 p-3 text-center";

  if (positive) {
    classes =
      "rounded-xl border border-emerald-400/10 bg-emerald-400/5 p-3 text-center";
  }

  if (negative) {
    classes =
      "rounded-xl border border-red-400/10 bg-red-400/5 p-3 text-center";
  }

  return (
    <div className={classes}>

      <p className="text-xs text-slate-500">
        {title}
      </p>

      <p
        className={`mt-1 text-lg font-black ${
          positive
            ? "text-emerald-400"
            : negative
            ? "text-red-400"
            : "text-white"
        }`}
      >
        {value}
      </p>

    </div>
  );
}

export default Faculty;