const fs = require('fs');
const file = 'frontend-react/src/pages/Campus.jsx';
let code = fs.readFileSync(file, 'utf8');

// Normalize line endings to \n
code = code.replace(/\r\n/g, '\n');

// 1. Add useSearchParams
code = code.replace(
  'import { useNavigate } from "react-router-dom";',
  'import { useNavigate, useSearchParams } from "react-router-dom";'
);

// 2. Update Campus initialization
const campusInitRegex = /function Campus\(\)\s*\{\s*const navigate = useNavigate\(\);\s*const \[activePage, setActivePage\] = useState\("Overview"\);/;

const replacementCampusInit = `function Campus() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const editParam = searchParams.get("edit");
  const initialPage = tabParam || (editParam === "true" ? "Edit Profile" : "Overview");
  const defaultLearningTabParam = searchParams.get("learningTab") || "My Courses";
  const defaultTimetableDayParam = searchParams.get("day") || "Wed";

  const [activePage, setActivePage] = useState(initialPage);

  useEffect(() => {
    if (tabParam) {
      setActivePage(tabParam);
    } else if (editParam === "true") {
      setActivePage("Edit Profile");
    }
  }, [tabParam, editParam]);`;

code = code.replace(campusInitRegex, replacementCampusInit);

// 3. Update MyLearningScreen declaration to accept defaultTab and react to it
const myLearningRegex = /function MyLearningScreen\(\{([^}]*)\}\)\s*\{\s*const \[learningTab, setLearningTab\] = useState\("My Courses"\);/;

const replacementMyLearning = `function MyLearningScreen({ defaultTab = "My Courses", enrolledCourses, allottedCourses, availableCourses, onRegisterCourse, registrationFeedback }) {
  const [learningTab, setLearningTab] = useState(defaultTab);

  useEffect(() => {
    if (defaultTab) setLearningTab(defaultTab);
  }, [defaultTab]);`;

code = code.replace(myLearningRegex, replacementMyLearning);

// 4. Update TimetableScreen declaration to accept defaultDay and react to it
const timetableRegex = /function TimetableScreen\(\{([^}]*)\}\)\s*\{\s*const \[selectedDay, setSelectedDay\] = useState\([^)]*\);/;

const replacementTimetable = `function TimetableScreen({ schedule, defaultDay = "Wed" }) {
  const [selectedDay, setSelectedDay] = useState(defaultDay);

  useEffect(() => {
    if (defaultDay) setSelectedDay(defaultDay);
  }, [defaultDay]);`;

code = code.replace(timetableRegex, replacementTimetable);

fs.writeFileSync(file, code, 'utf8');
console.log('✅ Successfully patched query routing in Campus.jsx');

