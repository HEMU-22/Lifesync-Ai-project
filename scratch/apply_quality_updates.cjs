const fs = require('fs');
const file = 'frontend-react/src/pages/Campus.jsx';
let code = fs.readFileSync(file, 'utf8');

// 1. Add parseTimeRangeToMinutes helper before CampusBuildingIllustration
const helperCode = `
/* =========================================================
   TIME CALCULATION & TIMETABLE HELPERS
   ========================================================= */

function parseTimeRangeToMinutes(timeStr) {
  try {
    const parts = timeStr.split(" - ");
    if (parts.length < 2) return { start: 0, end: 0 };
    const parsePart = (str, fallbackPeriod) => {
      let s = str.trim();
      let period = s.toUpperCase().includes("AM") ? "AM" : s.toUpperCase().includes("PM") ? "PM" : fallbackPeriod;
      s = s.replace(/(AM|PM)/gi, "").trim();
      const [hStr, mStr] = s.split(":");
      let h = parseInt(hStr, 10);
      const m = parseInt(mStr || "0", 10);
      if (period === "PM" && h < 12) h += 12;
      if (period === "AM" && h === 12) h = 0;
      return h * 60 + m;
    };
    const endPeriod = parts[1].toUpperCase().includes("PM") ? "PM" : "AM";
    const startPeriod = parts[0].toUpperCase().includes("AM") ? "AM" : parts[0].toUpperCase().includes("PM") ? "PM" : endPeriod;
    return {
      start: parsePart(parts[0], startPeriod),
      end: parsePart(parts[1], endPeriod),
    };
  } catch {
    return { start: 0, end: 0 };
  }
}

`;

if (!code.includes("function parseTimeRangeToMinutes")) {
  code = code.replace("/* =========================================================\r\n   CAMPUS NEOCLASSICAL BUILDING ILLUSTRATION", helperCode + "/* =========================================================\r\n   CAMPUS NEOCLASSICAL BUILDING ILLUSTRATION");
  code = code.replace("/* =========================================================\n   CAMPUS NEOCLASSICAL BUILDING ILLUSTRATION", helperCode + "/* =========================================================\n   CAMPUS NEOCLASSICAL BUILDING ILLUSTRATION");
}

// 2. Enhance Campus() component initialization and backend data synchronization
const oldCampusStart = `function Campus() {
  const navigate = useNavigate();
  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);`;

const newCampusStart = `function Campus() {
  const navigate = useNavigate();
  const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const initialPage = searchParams.get("tab") || (searchParams.get("edit") === "true" ? "Edit Profile" : "Overview");
  const defaultLearningTabParam = searchParams.get("learningTab") || "My Courses";
  const defaultTimetableDayParam = searchParams.get("day") || "Wed";

  const [activePage, setActivePage] = useState(initialPage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);`;

code = code.replace(oldCampusStart, newCampusStart);

// 3. Enhance fetchAttendance to compute subject-level and overall real metrics from MongoDB
const oldFetchAtt = `      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.records) && data.records.length > 0) {
          const validRecords = data.records.filter((r) => r.studentId === studentId);
          if (validRecords.length > 0) {
            const total = validRecords.length;
            const attended = validRecords.filter((r) => r.status === "present" || r.status === "Present").length;
            const missed = total - attended;
            const overall = Number(((attended / total) * 100).toFixed(1));
            setAttendanceStats((prev) => ({
              ...prev,
              overall,
              totalClasses: total,
              attended,
              missed,
            }));
          }
        }
      }`;

const newFetchAtt = `      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.records) && data.records.length > 0) {
          const validRecords = data.records;
          const total = validRecords.length;
          const attended = validRecords.filter((r) => String(r.status).toLowerCase() === "present").length;
          const missed = total - attended;
          const overall = Number(((attended / total) * 100).toFixed(1));

          // Subject-wise grouping
          const subjectMap = {};
          validRecords.forEach((r) => {
            const subj = r.subject || "General";
            if (!subjectMap[subj]) subjectMap[subj] = { total: 0, attended: 0 };
            subjectMap[subj].total += 1;
            if (String(r.status).toLowerCase() === "present") subjectMap[subj].attended += 1;
          });

          setAttendanceStats((prev) => {
            const updatedSubjects = prev.subjects.map((s) => {
              const stat = subjectMap[s.name];
              if (stat && stat.total > 0) {
                return { ...s, attendance: Number(((stat.attended / stat.total) * 100).toFixed(1)) };
              }
              return s;
            });
            return {
              ...prev,
              overall,
              totalClasses: total,
              attended,
              missed,
              subjects: updatedSubjects,
            };
          });
        }
      }`;

code = code.replace(oldFetchAtt, newFetchAtt);

// 4. Mount registrations effect
const oldRegEffectTarget = `  // Allotted and Registered Courses State
  const [enrolledCourses, setEnrolledCourses] = useState(initialEnrolledCourses);
  const [allottedCourses, setAllottedCourses] = useState(initialAllottedCourses);`;

const newRegEffectTarget = `  // Allotted and Registered Courses State
  const [enrolledCourses, setEnrolledCourses] = useState(initialEnrolledCourses);
  const [allottedCourses, setAllottedCourses] = useState(initialAllottedCourses);

  // Synchronize registered courses from backend
  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const token = localStorage.getItem("token") || "";
        if (!token) return;
        const res = await fetch(\`\${API_BASE_URL}/api/students/courses/registrations\`, {
          headers: { Authorization: token },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.registrations)) {
            const mapped = data.registrations.map((r) => ({
              code: r.courseCode,
              name: r.courseTitle,
              credits: r.credits || 4,
              faculty: r.faculty || "Department Faculty",
              status: r.status,
              allotmentDate: r.status === "Allotted" && r.allotmentDate
                ? new Date(r.allotmentDate).toLocaleDateString("en-GB")
                : (r.status === "Pending" ? "Awaiting Review" : "Processed"),
            }));
            if (mapped.length > 0) {
              setAllottedCourses((prev) => {
                const mapCodes = new Set(mapped.map((m) => m.code));
                return [...mapped, ...prev.filter((p) => !mapCodes.has(p.code))];
              });
              // If allotted, also reflect in enrolledCourses
              const newlyAllotted = mapped.filter((m) => m.status === "Allotted");
              if (newlyAllotted.length > 0) {
                setEnrolledCourses((prev) => {
                  const enrolledCodes = new Set(prev.map((e) => e.code));
                  const additions = newlyAllotted
                    .filter((a) => !enrolledCodes.has(a.code))
                    .map((a) => ({
                      code: a.code,
                      name: a.name,
                      credits: a.credits,
                      faculty: a.faculty,
                      attendance: 100,
                      progress: 10,
                      icon: "cpu",
                    }));
                  return [...prev, ...additions];
                });
              }
            }
          }
        }
      } catch {}
    };
    fetchRegistrations();
  }, []);`;

code = code.replace(oldRegEffectTarget, newRegEffectTarget);

// 5. Pass defaultLearningTabParam and defaultTimetableDayParam to child screens
code = code.replace(
  `<MyLearningScreen\r\n              enrolledCourses={enrolledCourses}`,
  `<MyLearningScreen\r\n              defaultTab={defaultLearningTabParam}\r\n              enrolledCourses={enrolledCourses}`
);
code = code.replace(
  `<MyLearningScreen\n              enrolledCourses={enrolledCourses}`,
  `<MyLearningScreen\n              defaultTab={defaultLearningTabParam}\n              enrolledCourses={enrolledCourses}`
);

code = code.replace(
  `<TimetableScreen schedule={weeklyTimetableSchedule} />`,
  `<TimetableScreen schedule={weeklyTimetableSchedule} defaultDay={defaultTimetableDayParam} />`
);

// 6. Update OverviewScreen Today's Timetable to calculate real "Now" status dynamically
const oldOverviewSlots = `            <div className="space-y-4">
              {/* Slot 1: Data Structures */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-start gap-3">
                  <div className="h-2 w-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                  <div>
                    <span className="text-[11px] font-bold text-slate-500">
                      10:00 AM - 11:00 AM
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 mt-0.5">
                      Data Structures
                    </h4>
                    <p className="text-xs text-slate-400">
                      Room: B-204
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-blue-600 text-white font-bold text-[10px] px-2.5 py-0.5">
                  Now
                </span>
              </div>

              {/* Slot 2: Database Management */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-start gap-3">
                  <div className="h-2 w-2 rounded-full bg-slate-300 mt-1.5 shrink-0" />
                  <div>
                    <span className="text-[11px] font-bold text-slate-500">
                      11:15 AM - 12:15 PM
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 mt-0.5">
                      Database Management
                    </h4>
                    <p className="text-xs text-slate-400">
                      Room: B-205
                    </p>
                  </div>
                </div>
              </div>
            </div>`;

const newOverviewSlots = `            <div className="space-y-4">
              {(() => {
                const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                const dayIdx = new Date().getDay();
                const todayKey = (dayIdx >= 1 && dayIdx <= 6) ? dayNames[dayIdx] : "Wed";
                const todayClasses = (weeklyTimetableSchedule[todayKey] || weeklyTimetableSchedule["Wed"] || []).slice(0, 2);
                const now = new Date();
                const currentMinutes = now.getHours() * 60 + now.getMinutes();

                return todayClasses.map((slot, idx) => {
                  const range = parseTimeRangeToMinutes(slot.time);
                  const isNow = currentMinutes >= range.start && currentMinutes <= range.end;

                  return (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-start gap-3">
                        <div className={\`h-2 w-2 rounded-full mt-1.5 shrink-0 \${isNow ? "bg-blue-600 animate-pulse" : "bg-slate-300"}\`} />
                        <div>
                          <span className="text-[11px] font-bold text-slate-500">
                            {slot.time}
                          </span>
                          <h4 className="font-bold text-sm text-slate-900 mt-0.5">
                            {slot.title}
                          </h4>
                          <p className="text-xs text-slate-400">
                            Room: {slot.room} • {slot.faculty}
                          </p>
                        </div>
                      </div>
                      {isNow && (
                        <span className="rounded-full bg-blue-600 text-white font-bold text-[10px] px-2.5 py-0.5">
                          Now
                        </span>
                      )}
                    </div>
                  );
                });
              })()}
            </div>`;

code = code.replace(oldOverviewSlots, newOverviewSlots);

// 7. Update TimetableScreen with defaultDay and dynamic Happening Now / Up Next
const oldTimetableStart = `function TimetableScreen({ schedule }) {
  const [selectedDay, setSelectedDay] = useState("Wed");

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const currentClasses = schedule[selectedDay] || [];`;

const newTimetableStart = `function TimetableScreen({ schedule, defaultDay = "Wed" }) {
  const [selectedDay, setSelectedDay] = useState(defaultDay);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const currentClasses = schedule[selectedDay] || [];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const actualToday = dayNames[new Date().getDay()] || "Wed";
  const isSelectedDayToday = selectedDay === actualToday;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  let happeningNowItem = null;
  let upNextItem = null;

  for (let i = 0; i < currentClasses.length; i++) {
    const item = currentClasses[i];
    const range = parseTimeRangeToMinutes(item.time);
    if (isSelectedDayToday) {
      if (currentMinutes >= range.start && currentMinutes <= range.end) {
        happeningNowItem = item;
      } else if (range.start > currentMinutes && !upNextItem) {
        upNextItem = item;
      }
    } else {
      if (i === 0) happeningNowItem = item;
      if (i === 1) upNextItem = item;
    }
  }

  const happeningNowDisplay = happeningNowItem
    ? \`\${happeningNowItem.title} (\${happeningNowItem.time})\`
    : isSelectedDayToday
    ? (upNextItem ? \`Next: \${upNextItem.title} (\${upNextItem.time})\` : "Classes Completed For Today")
    : \`\${currentClasses[0]?.title || "Class Scheduled"} (\${currentClasses[0]?.time || ""})\`;

  const upNextDisplay = upNextItem
    ? \`\${upNextItem.title} (\${upNextItem.time.split(" - ")[0]})\`
    : isSelectedDayToday
    ? "No more classes today"
    : \`\${currentClasses[1]?.title || "Department Study"} (\${currentClasses[1]?.time?.split(" - ")[0] || ""})\`;`;

code = code.replace(oldTimetableStart, newTimetableStart);

// Replace bottom cards in TimetableScreen
const oldTimetableBottom = `        {/* Bottom Status Indicators matching reference */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center gap-3">
            <span className="rounded-full bg-blue-600 text-white text-[10px] font-bold px-2.5 py-0.5">
              Happening Now
            </span>
            <span className="text-xs font-bold text-slate-800">
              Data Structures (09:00 - 10:00 AM)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Clock3 size={13} /> Up Next
            </span>
            <span className="text-xs font-bold text-slate-800">
              Database Management Systems (10:15 AM)
            </span>
          </div>
        </div>`;

const newTimetableBottom = `        {/* Bottom Status Indicators matching reference */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center gap-3">
            <span className="rounded-full bg-blue-600 text-white text-[10px] font-bold px-2.5 py-0.5">
              {isSelectedDayToday && happeningNowItem ? "Happening Now" : "Current Schedule"}
            </span>
            <span className="text-xs font-bold text-slate-800">
              {happeningNowDisplay}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Clock3 size={13} /> Up Next
            </span>
            <span className="text-xs font-bold text-slate-800">
              {upNextDisplay}
            </span>
          </div>
        </div>`;

code = code.replace(oldTimetableBottom, newTimetableBottom);

// 8. Update MyLearningScreen to accept defaultTab
code = code.replace(
  `function MyLearningScreen({ enrolledCourses, allottedCourses, availableCourses, onRegisterCourse, registrationFeedback }) {
  const [learningTab, setLearningTab] = useState("My Courses");`,
  `function MyLearningScreen({ defaultTab = "My Courses", enrolledCourses, allottedCourses, availableCourses, onRegisterCourse, registrationFeedback }) {
  const [learningTab, setLearningTab] = useState(defaultTab);`
);

// 9. Update AcademicCalendarScreen with stateful month navigation and date selection
const oldCalendarScreen = `function AcademicCalendarScreen({ events }) {
  const daysInNov = 30;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Calendar Grid (2 cols) */}
      <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-base text-slate-900">
            November 2026
          </h3>
          <div className="flex items-center gap-2">
            <button className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
              <ChevronLeft size={16} />
            </button>
            <button className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400 pb-2">
          <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
        </div>

        {/* Calendar days grid matching reference */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold">
          {Array.from({ length: daysInNov }).map((_, i) => {
            const dayNum = i + 1;
            const is12 = dayNum === 12;
            const is18 = dayNum === 18;
            const is25 = dayNum === 25;
            const is30 = dayNum === 30;
            const is27 = dayNum === 27;

            return (
              <div
                key={dayNum}
                className={\`h-10 rounded-xl flex items-center justify-center relative transition \${
                  is18
                    ? "bg-blue-600 text-white font-bold"
                    : "hover:bg-slate-50 text-slate-800"
                }\`}
              >
                <span>{dayNum}</span>

                {/* Event Indicator Dots matching reference */}
                {is12 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-red-500" />}
                {is25 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-purple-500" />}
                {is30 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                {is27 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-amber-500" />}
              </div>
            );
          })}
        </div>

        {/* Legend matching reference */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-around text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Exam</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Assessment</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Assignment</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Holiday</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Event</span>
        </div>
      </div>

      {/* Right Column: Upcoming Events matching reference */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
            <CalendarDays size={16} className="text-blue-600" />
            <h3 className="font-bold text-sm text-slate-900">
              Upcoming Events
            </h3>
          </div>

          <div className="space-y-4">
            {events.map((ev, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className={\`h-2 w-2 rounded-full mt-1.5 shrink-0 \${
                  ev.type === "Exam"
                    ? "bg-red-500"
                    : ev.type === "Assessment"
                    ? "bg-purple-500"
                    : ev.type === "Assignment"
                    ? "bg-emerald-500"
                    : "bg-blue-500"
                }\`} />
                <div>
                  <span className="text-[11px] font-bold text-slate-500">
                    {ev.date}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 mt-0.5">
                    {ev.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}`;

const newCalendarScreen = `function AcademicCalendarScreen({ events = calendarEventsList }) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 10, 1)); // Nov 2026
  const [selectedDay, setSelectedDay] = useState(18); // Default 18th matching reference
  const [selectedEvent, setSelectedEvent] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleSelectDay = (dayNum) => {
    setSelectedDay(dayNum);
    const dayStr = \`\${year}-\${String(month + 1).padStart(2, "0")}-\${String(dayNum).padStart(2, "0")}\`;
    const ev = events.find((e) => e.date === dayStr);
    setSelectedEvent(ev || null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Calendar Grid (2 cols) */}
      <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-base text-slate-900">
            {monthNames[month]} {year}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
              title="Previous Month"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
              title="Next Month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400 pb-2">
          <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
        </div>

        {/* Calendar days grid matching reference */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold">
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const isSelected = selectedDay === dayNum;
            const is12 = month === 10 && dayNum === 12;
            const is18 = month === 10 && dayNum === 18;
            const is25 = month === 10 && dayNum === 25;
            const is30 = month === 10 && dayNum === 30;
            const is27 = month === 10 && dayNum === 27;

            return (
              <div
                key={dayNum}
                onClick={() => handleSelectDay(dayNum)}
                className={\`h-10 rounded-xl flex items-center justify-center relative cursor-pointer transition \${
                  isSelected
                    ? "bg-blue-600 text-white font-bold shadow-xs"
                    : "hover:bg-slate-50 text-slate-800"
                }\`}
              >
                <span>{dayNum}</span>

                {/* Event Indicator Dots matching reference */}
                {is12 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-red-500" />}
                {is18 && !isSelected && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-purple-500" />}
                {is25 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-purple-500" />}
                {is30 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                {is27 && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-amber-500" />}
              </div>
            );
          })}
        </div>

        {/* Legend matching reference */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-around text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Exam</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Assessment</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Assignment</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Holiday</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Event</span>
        </div>
      </div>

      {/* Right Column: Upcoming Events matching reference */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
            <CalendarDays size={16} className="text-blue-600" />
            <h3 className="font-bold text-sm text-slate-900">
              Upcoming Events
            </h3>
          </div>

          <div className="space-y-4">
            {events.map((ev, i) => (
              <div
                key={i}
                onClick={() => {
                  const d = parseInt(ev.date.split("-")[2], 10);
                  handleSelectDay(d);
                }}
                className={\`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition \${
                  selectedEvent?.title === ev.title
                    ? "bg-blue-50 border-blue-200"
                    : "bg-slate-50 border-slate-100 hover:bg-slate-100/70"
                }\`}
              >
                <span className={\`h-2 w-2 rounded-full mt-1.5 shrink-0 \${
                  ev.type === "Exam"
                    ? "bg-red-500"
                    : ev.type === "Assessment"
                    ? "bg-purple-500"
                    : ev.type === "Assignment"
                    ? "bg-emerald-500"
                    : "bg-blue-500"
                }\`} />
                <div>
                  <span className="text-[11px] font-bold text-slate-500">
                    {ev.date}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 mt-0.5">
                    {ev.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedEvent && (
          <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs">
            <p className="font-bold text-blue-900">{selectedEvent.title}</p>
            <p className="text-blue-700 mt-0.5">Date: {selectedEvent.date} • Type: {selectedEvent.type}</p>
          </div>
        )}
      </div>
    </div>
  );
}`;

code = code.replace(oldCalendarScreen, newCalendarScreen);

fs.writeFileSync(file, code, 'utf8');
console.log('✅ Successfully applied quality updates to Campus.jsx');

