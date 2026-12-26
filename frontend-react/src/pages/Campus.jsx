import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

import {
  MapPin,
  GraduationCap,
  Building2,
  BookOpen,
  ChevronRight,
  CheckCircle2,
  Settings,
  CalendarDays,
  Clock3,
  ClipboardCheck,
  FileText,
  Trophy,
  Ticket,
  BarChart3,
  User,
  RotateCcw,
  RefreshCw,
} from "lucide-react";

/* =========================================================
   API
   ========================================================= */

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

/* =========================================================
   INDIAN STATES
   ========================================================= */

const states = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

/* =========================================================
   DISTRICTS
   ========================================================= */

const districtData = {
  "Andhra Pradesh": [
    "Alluri Sitharama Raju",
    "Anakapalli",
    "Ananthapuramu",
    "Annamayya",
    "Bapatla",
    "Chittoor",
    "Dr. B.R. Ambedkar Konaseema",
    "East Godavari",
    "Eluru",
    "Guntur",
    "Kakinada",
    "Krishna",
    "Kurnool",
    "Nandyal",
    "NTR",
    "Palnadu",
    "Parvathipuram Manyam",
    "Prakasam",
    "Sri Potti Sriramulu Nellore",
    "Sri Sathya Sai",
    "Srikakulam",
    "Tirupati",
    "Visakhapatnam",
    "Vizianagaram",
    "West Godavari",
    "YSR Kadapa",
    "Markapuram",
    "Polavaram",
  ],

  "Tamil Nadu": [
    "Ariyalur",
    "Chengalpattu",
    "Chennai",
    "Coimbatore",
    "Cuddalore",
    "Dharmapuri",
    "Dindigul",
    "Erode",
    "Kallakurichi",
    "Kancheepuram",
    "Karur",
    "Krishnagiri",
    "Madurai",
    "Mayiladuthurai",
    "Nagapattinam",
    "Namakkal",
    "Nilgiris",
    "Perambalur",
    "Pudukkottai",
    "Ramanathapuram",
    "Ranipet",
    "Salem",
    "Sivaganga",
    "Tenkasi",
    "Thanjavur",
    "Theni",
    "Thoothukudi",
    "Tiruchirappalli",
    "Tirunelveli",
    "Tirupathur",
    "Tiruppur",
    "Tiruvallur",
    "Tiruvannamalai",
    "Tiruvarur",
    "Vellore",
    "Viluppuram",
    "Virudhunagar",
  ],

  Telangana: [
    "Adilabad",
    "Bhadradri Kothagudem",
    "Hyderabad",
    "Jagtial",
    "Jangaon",
    "Jayashankar Bhupalpally",
    "Jogulamba Gadwal",
    "Kamareddy",
    "Karimnagar",
    "Khammam",
    "Komaram Bheem",
    "Mahabubabad",
    "Mahbubnagar",
    "Mancherial",
    "Medak",
    "Medchal-Malkajgiri",
    "Mulugu",
    "Nagarkurnool",
    "Nalgonda",
    "Narayanpet",
    "Nirmal",
    "Nizamabad",
    "Peddapalli",
    "Rajanna Sircilla",
    "Rangareddy",
    "Sangareddy",
    "Siddipet",
    "Suryapet",
    "Vikarabad",
    "Wanaparthy",
    "Warangal",
    "Yadadri Bhuvanagiri",
  ],

  Karnataka: [
    "Bagalkot",
    "Ballari",
    "Belagavi",
    "Bengaluru Rural",
    "Bengaluru Urban",
    "Bidar",
    "Chamarajanagar",
    "Chikkaballapur",
    "Chikkamagaluru",
    "Chitradurga",
    "Dakshina Kannada",
    "Davanagere",
    "Dharwad",
    "Gadag",
    "Hassan",
    "Haveri",
    "Kalaburagi",
    "Kodagu",
    "Kolar",
    "Koppal",
    "Mandya",
    "Mysuru",
    "Raichur",
    "Ramanagara",
    "Shivamogga",
    "Tumakuru",
    "Udupi",
    "Uttara Kannada",
    "Vijayapura",
    "Vijayanagara",
    "Yadgir",
  ],

  Kerala: [
    "Alappuzha",
    "Ernakulam",
    "Idukki",
    "Kannur",
    "Kasaragod",
    "Kollam",
    "Kottayam",
    "Kozhikode",
    "Malappuram",
    "Palakkad",
    "Pathanamthitta",
    "Thiruvananthapuram",
    "Thrissur",
    "Wayanad",
  ],

  Maharashtra: [
    "Ahmednagar",
    "Akola",
    "Amravati",
    "Aurangabad",
    "Beed",
    "Bhandara",
    "Buldhana",
    "Chandrapur",
    "Dhule",
    "Gadchiroli",
    "Gondia",
    "Hingoli",
    "Jalgaon",
    "Jalna",
    "Kolhapur",
    "Latur",
    "Mumbai City",
    "Mumbai Suburban",
    "Nagpur",
    "Nanded",
    "Nandurbar",
    "Nashik",
    "Osmanabad",
    "Palghar",
    "Parbhani",
    "Pune",
    "Raigad",
    "Ratnagiri",
    "Sangli",
    "Satara",
    "Sindhudurg",
    "Solapur",
    "Thane",
    "Wardha",
    "Washim",
    "Yavatmal",
  ],

  "Madhya Pradesh": [
    "Bhopal",
    "Indore",
    "Jabalpur",
    "Gwalior",
    "Ujjain",
    "Sagar",
    "Rewa",
    "Satna",
    "Ratlam",
    "Dewas",
  ],

  Gujarat: [
    "Ahmedabad",
    "Amreli",
    "Anand",
    "Aravalli",
    "Banaskantha",
    "Bharuch",
    "Bhavnagar",
    "Botad",
    "Chhota Udaipur",
    "Dahod",
    "Dang",
    "Devbhoomi Dwarka",
    "Gandhinagar",
    "Gir Somnath",
    "Jamnagar",
    "Junagadh",
    "Kheda",
    "Kutch",
    "Mahisagar",
    "Mehsana",
    "Morbi",
    "Narmada",
    "Navsari",
    "Panchmahal",
    "Patan",
    "Porbandar",
    "Rajkot",
    "Sabarkantha",
    "Surat",
    "Surendranagar",
    "Tapi",
    "Vadodara",
    "Valsad",
  ],

  Rajasthan: [
    "Ajmer",
    "Alwar",
    "Banswara",
    "Baran",
    "Barmer",
    "Bharatpur",
    "Bhilwara",
    "Bikaner",
    "Bundi",
    "Chittorgarh",
    "Churu",
    "Dausa",
    "Dholpur",
    "Dungarpur",
    "Hanumangarh",
    "Jaipur",
    "Jaisalmer",
    "Jalore",
    "Jhalawar",
    "Jhunjhunu",
    "Jodhpur",
    "Karauli",
    "Kota",
    "Nagaur",
    "Pali",
    "Pratapgarh",
    "Rajsamand",
    "Sawai Madhopur",
    "Sikar",
    "Sirohi",
    "Sri Ganganagar",
    "Tonk",
    "Udaipur",
  ],

  Odisha: [
    "Angul",
    "Balangir",
    "Balasore",
    "Bargarh",
    "Bhadrak",
    "Boudh",
    "Cuttack",
    "Deogarh",
    "Dhenkanal",
    "Gajapati",
    "Ganjam",
    "Jagatsinghpur",
    "Jajpur",
    "Jharsuguda",
    "Kalahandi",
    "Kandhamal",
    "Kendrapara",
    "Kendujhar",
    "Khordha",
    "Koraput",
    "Malkangiri",
    "Mayurbhanj",
    "Nabarangpur",
    "Nayagarh",
    "Nuapada",
    "Puri",
    "Rayagada",
    "Sambalpur",
    "Subarnapur",
    "Sundargarh",
  ],

  "Uttar Pradesh": [
    "Agra",
    "Aligarh",
    "Allahabad",
    "Ambedkar Nagar",
    "Amroha",
    "Auraiya",
    "Azamgarh",
    "Baghpat",
    "Bahraich",
    "Ballia",
    "Balrampur",
    "Banda",
    "Barabanki",
    "Bareilly",
    "Basti",
    "Bhadohi",
    "Bijnor",
    "Budaun",
    "Bulandshahr",
    "Chandauli",
    "Chitrakoot",
    "Deoria",
    "Etah",
    "Etawah",
    "Farrukhabad",
    "Fatehpur",
    "Firozabad",
    "Gautam Buddha Nagar",
    "Ghaziabad",
    "Ghazipur",
    "Gonda",
    "Gorakhpur",
    "Hamirpur",
    "Hapur",
    "Hardoi",
    "Hathras",
    "Jalaun",
    "Jaunpur",
    "Jhansi",
    "Kannauj",
    "Kanpur Dehat",
    "Kanpur Nagar",
    "Kasganj",
    "Kaushambi",
    "Kushinagar",
    "Lakhimpur Kheri",
    "Lalitpur",
    "Lucknow",
    "Maharajganj",
    "Mahoba",
    "Mainpuri",
    "Mathura",
    "Mau",
    "Meerut",
    "Mirzapur",
    "Moradabad",
    "Muzaffarnagar",
    "Pilibhit",
    "Pratapgarh",
    "Raebareli",
    "Rampur",
    "Saharanpur",
    "Sambhal",
    "Sant Kabir Nagar",
    "Shahjahanpur",
    "Shamli",
    "Shravasti",
    "Siddharthnagar",
    "Sitapur",
    "Sonbhadra",
    "Sultanpur",
    "Unnao",
    "Varanasi",
  ],

  Punjab: [
    "Amritsar",
    "Barnala",
    "Bathinda",
    "Faridkot",
    "Fatehgarh Sahib",
    "Fazilka",
    "Ferozepur",
    "Gurdaspur",
    "Hoshiarpur",
    "Jalandhar",
    "Kapurthala",
    "Ludhiana",
    "Malerkotla",
    "Mansa",
    "Moga",
    "Muktsar",
    "Pathankot",
    "Patiala",
    "Rupnagar",
    "Sangrur",
    "SAS Nagar",
    "Tarn Taran",
  ],

  Haryana: [
    "Ambala",
    "Bhiwani",
    "Charkhi Dadri",
    "Faridabad",
    "Fatehabad",
    "Gurugram",
    "Hisar",
    "Jhajjar",
    "Jind",
    "Kaithal",
    "Karnal",
    "Kurukshetra",
    "Mahendragarh",
    "Nuh",
    "Palwal",
    "Panchkula",
    "Panipat",
    "Rewari",
    "Rohtak",
    "Sirsa",
    "Sonipat",
    "Yamunanagar",
  ],

  Bihar: [
    "Araria",
    "Arwal",
    "Aurangabad",
    "Banka",
    "Begusarai",
    "Bhagalpur",
    "Bhojpur",
    "Buxar",
    "Darbhanga",
    "East Champaran",
    "Gaya",
    "Gopalganj",
    "Jamui",
    "Jehanabad",
    "Kaimur",
    "Katihar",
    "Khagaria",
    "Kishanganj",
    "Lakhisarai",
    "Madhepura",
    "Madhubani",
    "Munger",
    "Muzaffarpur",
    "Nalanda",
    "Nawada",
    "Patna",
    "Purnia",
    "Rohtas",
    "Saharsa",
    "Samastipur",
    "Saran",
    "Sheikhpura",
    "Sheohar",
    "Sitamarhi",
    "Siwan",
    "Supaul",
    "Vaishali",
    "West Champaran",
  ],

  Jharkhand: [
    "Bokaro",
    "Chatra",
    "Deoghar",
    "Dhanbad",
    "Dumka",
    "East Singhbhum",
    "Garhwa",
    "Giridih",
    "Godda",
    "Gumla",
    "Hazaribagh",
    "Jamtara",
    "Khunti",
    "Koderma",
    "Latehar",
    "Lohardaga",
    "Pakur",
    "Palamu",
    "Ramgarh",
    "Ranchi",
    "Sahibganj",
    "Seraikela Kharsawan",
    "Simdega",
    "West Singhbhum",
  ],

  Chhattisgarh: [
    "Balod",
    "Baloda Bazar",
    "Balrampur",
    "Bastar",
    "Bemetara",
    "Bijapur",
    "Bilaspur",
    "Dantewada",
    "Dhamtari",
    "Durg",
    "Gariaband",
    "Gaurela-Pendra-Marwahi",
    "Janjgir-Champa",
    "Jashpur",
    "Kabirdham",
    "Kanker",
    "Kondagaon",
    "Korba",
    "Koriya",
    "Mahasamund",
    "Mungeli",
    "Narayanpur",
    "Raigarh",
    "Raipur",
    "Rajnandgaon",
    "Sukma",
    "Surajpur",
    "Surguja",
  ],

  Goa: ["North Goa", "South Goa"],

  Sikkim: [
    "Gangtok",
    "Mangan",
    "Namchi",
    "Pakyong",
    "Soreng",
    "Gyalshing",
  ],

  "West Bengal": [
    "Alipurduar",
    "Bankura",
    "Paschim Bardhaman",
    "Purba Bardhaman",
    "Birbhum",
    "Cooch Behar",
    "Darjeeling",
    "Hooghly",
    "Howrah",
    "Jalpaiguri",
    "Jhargram",
    "Kalimpong",
    "Kolkata",
    "Maldah",
    "Murshidabad",
    "Nadia",
    "North 24 Parganas",
    "South 24 Parganas",
    "Uttar Dinajpur",
    "Dakshin Dinajpur",
    "Purulia",
    "Paschim Medinipur",
    "Uttar Dinajpur",
  ],

  Assam: [
    "Baksa",
    "Barpeta",
    "Biswanath",
    "Bongaigaon",
    "Cachar",
    "Charaideo",
    "Darrang",
    "Dhemaji",
    "Dhubri",
    "Dibrugarh",
    "Dima Hasao",
    "Goalpara",
    "Golaghat",
    "Hailakandi",
    "Hojai",
    "Jorhat",
    "Kamrup",
    "Kamrup Metropolitan",
    "Karbi Anglong",
    "Karimganj",
    "Kokrajhar",
    "Lakhimpur",
    "Majuli",
    "Morigaon",
    "Nagaon",
    "Nalbari",
    "Sivasagar",
    "Sonitpur",
    "South Salmara-Mankachar",
    "Tinsukia",
    "Udalguri",
    "West Karbi Anglong",
  ],

  "Arunachal Pradesh": [
    "Tawang",
    "West Kameng",
    "East Kameng",
    "Papum Pare",
    "Kurung Kumey",
    "Kra Daadi",
    "Lower Subansiri",
    "Upper Subansiri",
    "West Siang",
    "East Siang",
    "Siang",
    "Upper Siang",
    "Lower Siang",
    "Lower Dibang Valley",
    "Dibang Valley",
    "Lohit",
    "Anjaw",
    "Changlang",
    "Tirap",
    "Longding",
    "Namsai",
    "Pakke-Kessang",
    "Shi-Yomi",
  ],

  Manipur: [
    "Bishnupur",
    "Chandel",
    "Churachandpur",
    "Imphal East",
    "Imphal West",
    "Jiribam",
    "Kakching",
    "Kamjong",
    "Kangpokpi",
    "Noney",
    "Pherzawl",
    "Senapati",
    "Tamenglong",
    "Tengnoupal",
    "Thoubal",
    "Ukhrul",
  ],

  Meghalaya: [
    "East Garo Hills",
    "East Jaintia Hills",
    "East Khasi Hills",
    "North Garo Hills",
    "Ri-Bhoi",
    "South Garo Hills",
    "South West Garo Hills",
    "South West Khasi Hills",
    "West Garo Hills",
    "West Jaintia Hills",
    "West Khasi Hills",
  ],

  Mizoram: [
    "Aizawl",
    "Champhai",
    "Hnahthial",
    "Khawzawl",
    "Kolasib",
    "Lawngtlai",
    "Lunglei",
    "Mamit",
    "Saiha",
    "Serchhip",
  ],

  Nagaland: [
    "Chumoukedima",
    "Dimapur",
    "Kiphire",
    "Kohima",
    "Longleng",
    "Mokokchung",
    "Mon",
    "Niuland",
    "Noklak",
    "Peren",
    "Phek",
    "Shamator",
    "Tseminyu",
    "Tuensang",
    "Wokha",
    "Zunheboto",
  ],

  Tripura: [
    "Dhalai",
    "Gomati",
    "Khowai",
    "North Tripura",
    "Sepahijala",
    "South Tripura",
    "Unakoti",
    "West Tripura",
  ],

  Uttarakhand: [
    "Almora",
    "Bageshwar",
    "Chamoli",
    "Champawat",
    "Dehradun",
    "Haridwar",
    "Nainital",
    "Pauri Garhwal",
    "Pithoragarh",
    "Rudraprayag",
    "Tehri Garhwal",
    "Udham Singh Nagar",
    "Uttarkashi",
  ],

  "Himachal Pradesh": [
    "Bilaspur",
    "Chamba",
    "Hamirpur",
    "Kangra",
    "Kinnaur",
    "Kullu",
    "Lahaul and Spiti",
    "Mandi",
    "Shimla",
    "Sirmaur",
    "Solan",
    "Una",
  ],
};

/* =========================================================
   FALLBACK COLLEGES
   ========================================================= */

const defaultCollegeNames = [
  "LifeSync Demo College",
  "Government Engineering College",
  "Government Arts and Science College",
  "University College of Engineering",
  "Private Engineering College",
];

/*
  You can add exact colleges here later.

  Example:

  "Tamil Nadu": {
    "Chennai": [
      "Anna University",
      "IIT Madras",
      "Loyola College"
    ]
  }
*/

const collegeData = {
  "Tamil Nadu": {
    Chennai: [
      "Anna University",
      "IIT Madras",
      "Loyola College",
      "Presidency College",
      "Madras Christian College",
    ],

    Coimbatore: [
      "PSG College of Technology",
      "Coimbatore Institute of Technology",
      "Government College of Technology",
      "Bharathiar University",
    ],

    Kancheepuram: [
      "Saveetha Institute of Medical and Technical Sciences",
      "Saveetha School of Engineering",
      "Sri Sivasubramaniya Nadar College of Engineering",
    ],

    Salem: [
      "Government College of Engineering Salem",
      "Sona College of Technology",
    ],

    Madurai: [
      "Thiagarajar College of Engineering",
      "Madurai Kamaraj University",
    ],
  },

  "Andhra Pradesh": {
    Visakhapatnam: [
      "Andhra University College of Engineering",
      "GITAM University",
      "Government Engineering College",
    ],

    Guntur: [
      "Acharya Nagarjuna University",
      "KL University",
      "Government College of Engineering",
    ],

    Ananthapuramu: [
      "JNTUA University College of Engineering",
      "JNTU Anantapur",
    ],

    Tirupati: [
      "Sri Venkateswara University",
      "SV University College of Engineering",
    ],
  },

  Telangana: {
    Hyderabad: [
      "Osmania University",
      "JNTU Hyderabad",
      "University College of Engineering",
    ],
  },

  Karnataka: {
    "Bengaluru Urban": [
      "Bangalore University",
      "Visvesvaraya Technological University",
      "RV College of Engineering",
    ],
  },

  Kerala: {
    Ernakulam: [
      "Cochin University of Science and Technology",
      "Government Engineering College",
    ],

    Thiruvananthapuram: [
      "University of Kerala",
      "College of Engineering Trivandrum",
    ],
  },
};

/* =========================================================
   PROGRAMS
   ========================================================= */

const programs = [
  "B.E",
  "B.Tech",
  "B.Sc",
  "BCA",
  "MCA",
  "MBA",
  "M.Tech",
];

/* =========================================================
   DEPARTMENTS
   ========================================================= */

const departments = [
  "Computer Science and Engineering",
  "CSE - Artificial Intelligence",
  "Artificial Intelligence and Data Science",
  "Information Technology",
  "Electronics and Communication Engineering",
  "Electrical and Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
];

/* =========================================================
   YEARS
   ========================================================= */

const years = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
];

/* =========================================================
   SEMESTERS
   ========================================================= */

const semesters = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8",
];

/* =========================================================
   DEFAULT RULES
   ========================================================= */

const defaultRules = {
  attendanceMinimum: 75,
  hallTicketMinimum: 75,

  timetableType: "Slot Based",

  morningTime: "08:00 - 12:00",
  afternoonTime: "13:00 - 15:00",

  slots: ["A", "B", "C", "D"],

  assignmentEnabled: true,
  examEnabled: true,
  resultEnabled: true,
  holidayEnabled: true,

  hallTicketEnabled: true,
};

/* =========================================================
   FALLBACK SUBJECTS
   ========================================================= */

const sampleSubjects = [
  {
    code: "DSA0302",
    name: "Natural Language Processing",
    slot: "A",
    faculty: "Faculty",
    present: 0,
    total: 0,
    attendance: 0,
  },
  {
    code: "CSA0910",
    name: "Programming in Java",
    slot: "B",
    faculty: "Faculty",
    present: 0,
    total: 0,
    attendance: 0,
  },
  {
    code: "DSA0403",
    name: "Fundamentals of Data Science",
    slot: "C",
    faculty: "Faculty",
    present: 0,
    total: 0,
    attendance: 0,
  },
  {
    code: "DSA0108",
    name: "Object Oriented Programming",
    slot: "D",
    faculty: "Faculty",
    present: 0,
    total: 0,
    attendance: 0,
  },
];

/* =========================================================
   MAIN CAMPUS
   ========================================================= */

function Campus() {
  const [saved, setSaved] = useState(false);
  const [activePage, setActivePage] = useState("Overview");

  /* =======================================================
     INSTITUTION
     ======================================================= */

  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [college, setCollege] = useState("");

  /* =======================================================
     ACADEMIC
     ======================================================= */

  const [program, setProgram] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");

  /* =======================================================
     RULES
     ======================================================= */

  const [rules, setRules] = useState(defaultRules);

  /* =======================================================
     ATTENDANCE
     ======================================================= */

  const [attendanceData, setAttendanceData] = useState({
    overall: 0,
    totalClasses: 0,
    totalPresent: 0,
    totalAbsent: 0,
    subjects: [],
    records: [],
  });

  const [attendanceLoading, setAttendanceLoading] =
    useState(false);

  const [attendanceError, setAttendanceError] =
    useState("");

  /* =======================================================
     DISTRICTS
     ======================================================= */

  const districts = useMemo(() => {
    return districtData[state] || [];
  }, [state]);

  /* =======================================================
     COLLEGES
     ======================================================= */

  const colleges = useMemo(() => {
    if (!state || !district) {
      return [];
    }

    return (
      collegeData[state]?.[district] ||
      defaultCollegeNames
    );
  }, [state, district]);

  /* =======================================================
     VALIDATION
     ======================================================= */

  const canContinue = Boolean(
    state &&
    district &&
    college &&
    program &&
    department &&
    year &&
    semester
  );

  /* =======================================================
     GET STUDENT ID
     ======================================================= */

  const getStudentId = () => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const user = JSON.parse(storedUser);

        const studentId =
          user.studentId ||
          user.studentID ||
          user.id ||
          user._id;

        return studentId ? String(studentId).trim() : "";
      }
    } catch (error) {
      console.error("User parse error:", error);
    }

    return "";
  };

  /* =======================================================
     FETCH ATTENDANCE
     ======================================================= */

  const fetchAttendance = async () => {
    try {
      setAttendanceLoading(true);
      setAttendanceError("");

      const studentId = String(getStudentId()).trim();

      if (
        !studentId ||
        studentId === "undefined" ||
        studentId === "null"
      ) {
        throw new Error("Student ID not found. Please log in again.");
      }

      console.log("Fetching attendance for student:", studentId);

      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      let response;
      try {
        response = await fetch(`${API_BASE_URL}/api/attendance/student/${encodeURIComponent(studentId)}`, {
          headers,
        });
      } catch (networkErr) {
        console.warn("Primary student attendance endpoint failed, trying fallback:", networkErr);
      }

      if (!response || !response.ok) {
        response = await fetch(`${API_BASE_URL}/api/student-attendance/${encodeURIComponent(studentId)}`, {
          headers,
        });
      }

      if (!response.ok) {
        throw new Error(`Attendance API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success || !Array.isArray(data.records)) {
        throw new Error("Invalid attendance response from server.");
      }

      // If backend returned filtered records, use them directly, else filter
      const studentRecords = data.records.length > 0 && data.records[0].studentId
        ? data.records.filter((record) => {
            const recordStudentId = record.studentId;
            return (
              recordStudentId !== undefined &&
              recordStudentId !== null &&
              String(recordStudentId).trim().toLowerCase() === studentId.toLowerCase()
            );
          })
        : data.records;

      console.log("Student attendance records:", studentRecords);

      // Count only records with a recognized attendance status.
      const validRecords = studentRecords.filter((record) => {
        const status = String(record.status ?? "").trim().toLowerCase();

        return status === "present" || status === "absent";
      });

      const subjectMap = {};

      validRecords.forEach((record) => {
        const subjectName = String(
          record.subject || "Unknown Subject"
        ).trim();

        if (!subjectMap[subjectName]) {
          subjectMap[subjectName] = {
            name: subjectName,
            subjectCode: record.subjectCode || "",
            faculty: record.facultyName || record.markedBy || "Faculty",
            present: 0,
            total: 0,
          };
        }

        subjectMap[subjectName].total += 1;

        if (String(record.status).trim().toLowerCase() === "present") {
          subjectMap[subjectName].present += 1;
        }
      });

      const subjects = Object.values(subjectMap).map((subject, index) => ({
        code:
          subject.subjectCode ||
          `SUB${String(index + 1).padStart(3, "0")}`,
        name: subject.name,
        slot: String.fromCharCode(65 + index),
        faculty: subject.faculty,
        present: subject.present,
        total: subject.total,
        attendance:
          subject.total > 0
            ? Math.round((subject.present / subject.total) * 100)
            : 0,
      }));

      const totalPresent = validRecords.filter(
        (record) =>
          String(record.status).trim().toLowerCase() === "present"
      ).length;

      const totalAbsent = validRecords.filter(
        (record) =>
          String(record.status).trim().toLowerCase() === "absent"
      ).length;

      const totalClasses = totalPresent + totalAbsent;

      const overall =
        totalClasses > 0
          ? Math.round((totalPresent / totalClasses) * 100)
          : 0;

      setAttendanceData({
        overall,
        totalClasses,
        totalPresent,
        totalAbsent,
        subjects,
        records: validRecords,
      });

      if (validRecords.length === 0) {
        setAttendanceError(
          `No valid attendance records found for Student ID ${studentId}. ` +
          "Check that faculty attendance uses the same student ID."
        );
      }

      console.log("Attendance summary:", {
        studentId,
        totalClasses,
        totalPresent,
        totalAbsent,
        overall,
        subjects,
      });
    } catch (error) {
      console.error("Attendance fetch failed:", error);

      setAttendanceError(
        error.message || "Unable to load attendance."
      );

      setAttendanceData({
        overall: 0,
        totalClasses: 0,
        totalPresent: 0,
        totalAbsent: 0,
        subjects: [],
        records: [],
      });
    } finally {
      setAttendanceLoading(false);
    }
  };

  /* =======================================================
     SAVE CAMPUS CONFIGURATION
     ======================================================= */
  const handleContinue = () => {
    if (!canContinue) return;

    const campusConfig = {
      country: "India",
      state,
      district,
      college,
      program,
      department,
      year,
      semester,
      rules,
    };

    try {
      localStorage.setItem(
        "lifesync_campus_config",
        JSON.stringify(campusConfig)
      );
      setAttendanceError("");
      setSaved(true);
    } catch (error) {
      console.error("Campus config save failed:", error);
      setAttendanceError(
        "Unable to save campus configuration. Check browser storage settings."
      );
    }
  };

  /* =======================================================
     RESTORE SAVED CAMPUS CONFIGURATION
     ======================================================= */
  useEffect(() => {
    try {
      const stored = localStorage.getItem("lifesync_campus_config");
      if (!stored) return;

      const config = JSON.parse(stored);
      if (
        config &&
        config.state &&
        config.district &&
        config.college &&
        config.program &&
        config.department &&
        config.year &&
        config.semester
      ) {
        setState(config.state);
        setDistrict(config.district);
        setCollege(config.college);
        setProgram(config.program);
        setDepartment(config.department);
        setYear(config.year);
        setSemester(config.semester);
        if (config.rules && typeof config.rules === "object") {
          setRules({ ...defaultRules, ...config.rules });
        }
        setSaved(true);
      }
    } catch (error) {
      console.error("Campus config restore failed:", error);
      localStorage.removeItem("lifesync_campus_config");
    }
  }, []);

  /* =======================================================
     FETCH AFTER SAVED
     ======================================================= */

  useEffect(() => {
    if (saved) {
      fetchAttendance();
    }
  }, [saved, college, year]);

  /* =======================================================
     RESET
     ======================================================= */

  const resetSelection = () => {
    setSaved(false);

    setActivePage("Overview");

    setState("");
    setDistrict("");
    setCollege("");

    setProgram("");
    setDepartment("");
    setYear("");
    setSemester("");

    setRules(defaultRules);

    setAttendanceData({
      overall: 0,
      totalClasses: 0,
      totalPresent: 0,
      totalAbsent: 0,
      subjects: [],
      records: [],
    });

    localStorage.removeItem(
      "lifesync_campus_config"
    );
  };

  /* =======================================================
     SETUP SCREEN
     ======================================================= */

  if (!saved) {
    return (
      <div className="min-h-screen bg-slate-950 px-5 py-10 text-white md:px-10">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{
              opacity: 0,
              y: -20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="mb-10 text-center"
          >
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-xl shadow-cyan-500/20">
              <GraduationCap size={40} />
            </div>

            <h1 className="text-4xl font-black md:text-5xl">
              Set Up Your Campus 🎓
            </h1>

            <p className="mx-auto mt-4 max-w-3xl text-slate-400">
              Select your state, district and college.
              Then select your academic details to
              personalize your LifeSync Campus workspace.
            </p>
          </motion.div>

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl backdrop-blur-xl md:p-8"
          >
            {/* STEPS */}

            <div className="mb-8 flex flex-wrap justify-center gap-3">
              <Step
                number="1"
                text="Institution"
                active
              />

              <Step
                number="2"
                text="Academic"
                active={!!college}
              />

              <Step
                number="3"
                text="Rules"
                active={!!semester}
              />
            </div>

            {/* FORM */}

            <div className="grid gap-6 md:grid-cols-2">
              {/* STATE */}

              <SelectBox
                label="State"
                icon={<MapPin size={18} />}
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  setDistrict("");
                  setCollege("");
                }}
                options={states}
              />

              {/* DISTRICT */}

              <SelectBox
                label="District"
                icon={<MapPin size={18} />}
                value={district}
                disabled={!state}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setCollege("");
                }}
                options={districts}
              />

              {/* COLLEGE */}

              <SelectBox
                label="College / Institution"
                icon={<Building2 size={18} />}
                value={college}
                disabled={!district}
                onChange={(e) =>
                  setCollege(e.target.value)
                }
                options={colleges}
              />

              {/* PROGRAM */}

              <SelectBox
                label="Program"
                icon={<BookOpen size={18} />}
                value={program}
                onChange={(e) =>
                  setProgram(e.target.value)
                }
                options={programs}
              />

              {/* DEPARTMENT */}

              <SelectBox
                label="Department"
                icon={<BookOpen size={18} />}
                value={department}
                onChange={(e) =>
                  setDepartment(e.target.value)
                }
                options={departments}
              />

              {/* YEAR */}

              <SelectBox
                label="Academic Year"
                icon={<GraduationCap size={18} />}
                value={year}
                onChange={(e) =>
                  setYear(e.target.value)
                }
                options={years}
              />

              {/* SEMESTER */}

              <div className="md:col-span-2">
                <SelectBox
                  label="Semester"
                  icon={<BookOpen size={18} />}
                  value={semester}
                  onChange={(e) =>
                    setSemester(e.target.value)
                  }
                  options={semesters}
                />
              </div>
            </div>

            {/* RULES */}

            <div className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-5">
              <div className="flex gap-3">
                <Settings
                  className="mt-1 text-cyan-400"
                />

                <div>
                  <h3 className="font-bold">
                    College Rules
                  </h3>

                  <p className="mt-1 text-sm text-slate-400">
                    Attendance, timetable, assignments,
                    examinations and hall-ticket rules
                    can be customized for each institution.
                  </p>
                </div>
              </div>
            </div>

            {/* CONTINUE */}

            <button
              onClick={handleContinue}
              disabled={!canContinue}
              className={`mt-8 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 font-bold transition ${canContinue
                ? "bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 hover:scale-[1.01]"
                : "cursor-not-allowed bg-slate-800 text-slate-500"
                }`}
            >
              Save Campus & Open Workspace
              <ChevronRight size={20} />
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  /* =======================================================
     SIDEBAR MENU
     ======================================================= */

  const menu = [
    {
      name: "Overview",
      icon: <BarChart3 size={19} />,
    },
    {
      name: "Attendance",
      icon: <ClipboardCheck size={19} />,
    },
    {
      name: "Timetable",
      icon: <Clock3 size={19} />,
    },
    {
      name: "My Learning",
      icon: <BookOpen size={19} />,
    },
    {
      name: "Assignments",
      icon: <FileText size={19} />,
    },
    {
      name: "Exams",
      icon: <CalendarDays size={19} />,
    },
    {
      name: "Hall Ticket",
      icon: <Ticket size={19} />,
    },
    {
      name: "Results",
      icon: <Trophy size={19} />,
    },
    {
      name: "Profile",
      icon: <User size={19} />,
    },
  ];

  /* =======================================================
     CAMPUS WORKSPACE
     ======================================================= */

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* SIDEBAR */}

      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 border-r border-slate-800 bg-slate-950/95 p-5 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600">
            <GraduationCap />
          </div>

          <div>
            <h2 className="font-bold">
              LifeSync Campus
            </h2>

            <p className="text-xs text-slate-500">
              Smart Student Workspace
            </p>
          </div>
        </div>

        {/* INSTITUTION */}

        <div className="mb-6 rounded-2xl border border-cyan-400/10 bg-slate-900 p-4">
          <p className="text-xs text-slate-500">
            Institution
          </p>

          <p className="mt-1 font-semibold">
            {college}
          </p>

          <p className="mt-1 text-xs text-cyan-400">
            {district} • {state}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {program} • {year}
          </p>
        </div>

        {/* NAVIGATION */}

        <nav className="space-y-2">
          {menu.map((item) => (
            <button
              key={item.name}
              onClick={() =>
                setActivePage(item.name)
              }
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${activePage === item.name
                ? "bg-gradient-to-r from-cyan-400 to-blue-600 font-semibold text-slate-950"
                : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
            >
              {item.icon}
              {item.name}
            </button>
          ))}
        </nav>

        {/* CHANGE INSTITUTION */}

        <div className="mt-8 border-t border-slate-800 pt-5">
          <button
            onClick={resetSelection}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-slate-400 hover:bg-slate-900 hover:text-white"
          >
            <RotateCcw size={19} />
            Change Institution
          </button>
        </div>
      </aside>

      {/* MAIN */}

      <main className="lg:ml-72">
        {/* HEADER */}

        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 px-5 py-4 backdrop-blur-xl md:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-cyan-400">
                {college}
              </p>

              <h1 className="text-2xl font-bold">
                {activePage}
              </h1>

              <p className="text-xs text-slate-500">
                {district}, {state}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-500 font-bold text-slate-950">
              H
            </div>
          </div>
        </header>

        {/* CONTENT */}

        <div className="p-5 md:p-8">
          {/* OVERVIEW */}

          {activePage === "Overview" && (
            <Overview
              college={college}
              department={department}
              year={year}
              semester={semester}
              rules={rules}
              attendance={attendanceData.overall}
              hasRecords={attendanceData.totalClasses > 0}
            />
          )}

          {/* ATTENDANCE */}

          {activePage === "Attendance" && (
            <Attendance
              subjects={
                attendanceData.subjects
              }
              overall={attendanceData.overall}
              hasRecords={attendanceData.totalClasses > 0}
              totalClasses={
                attendanceData.totalClasses
              }
              totalPresent={
                attendanceData.totalPresent
              }
              totalAbsent={
                attendanceData.totalAbsent
              }
              minimum={
                rules.attendanceMinimum
              }
              loading={
                attendanceLoading
              }
              error={
                attendanceError
              }
              onRefresh={
                fetchAttendance
              }
            />
          )}

          {/* TIMETABLE */}

          {activePage === "Timetable" && (
            <Timetable
              rules={rules}
              subjects={
                attendanceData.subjects
              }
            />
          )}

          {/* LEARNING */}

          {activePage === "My Learning" && (
            <Learning
              subjects={
                attendanceData.subjects
                  .length
                  ? attendanceData.subjects
                  : sampleSubjects
              }
            />
          )}

          {/* ASSIGNMENTS */}

          {activePage === "Assignments" && (
            <Assignments />
          )}

          {/* EXAMS */}

          {activePage === "Exams" && <Exams />}

          {/* HALL TICKET */}

          {activePage === "Hall Ticket" && (
            <HallTicket
              attendance={attendanceData.overall}
              hasRecords={attendanceData.totalClasses > 0}
              minimum={rules.hallTicketMinimum}
            />
          )}

          {/* RESULTS */}

          {activePage === "Results" && (
            <Results />
          )}

          {/* PROFILE */}

          {activePage === "Profile" && (
            <Profile
              college={college}
              district={district}
              state={state}
              program={program}
              department={department}
              year={year}
              semester={semester}
            />
          )}
        </div>
      </main>
    </div>
  );
}

/* =========================================================
   OVERVIEW
   ========================================================= */

function Overview({
  college,
  department,
  year,
  semester,
  rules,
  attendance,
  hasRecords,
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-7">
        <p className="text-cyan-400">
          🎓 Campus Workspace
        </p>

        <h2 className="mt-2 text-3xl font-black">
          Welcome to your Campus
        </h2>

        <p className="mt-2 text-slate-400">
          {department} • {year} • {semester}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Overall Attendance"
          value={hasRecords ? `${attendance}%` : "No records"}
          icon={<ClipboardCheck />}
        />

        <StatCard
          title="Today's Classes"
          value="4"
          icon={<Clock3 />}
        />

        <StatCard
          title="Assignments"
          value="3"
          icon={<FileText />}
        />

        <StatCard
          title="Upcoming Exams"
          value="2"
          icon={<CalendarDays />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="College Configuration">
          <InfoRow
            label="Institution"
            value={college}
          />

          <InfoRow
            label="Department"
            value={department}
          />

          <InfoRow
            label="Academic Year"
            value={year}
          />

          <InfoRow
            label="Semester"
            value={semester}
          />
        </Panel>

        <Panel title="College Rules">
          <InfoRow
            label="Minimum Attendance"
            value={`${rules.attendanceMinimum}%`}
          />

          <InfoRow
            label="Hall Ticket Minimum"
            value={`${rules.hallTicketMinimum}%`}
          />

          <InfoRow
            label="Timetable"
            value={rules.timetableType}
          />

          <InfoRow
            label="Slots"
            value={rules.slots.join(" • ")}
          />
        </Panel>
      </div>
    </div>
  );
}

/* =========================================================
   ATTENDANCE
   ========================================================= */

function Attendance({
  subjects,
  overall,
  hasRecords,
  totalClasses,
  totalPresent,
  totalAbsent,
  minimum,
  loading,
  error,
  onRefresh,
}) {
  const eligible = hasRecords && overall >= minimum;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm text-cyan-400">
            🎓 LifeSync Campus
          </p>

          <h2 className="mt-1 text-3xl font-black">
            Attendance
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Live attendance from faculty records
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-5 py-3 font-bold text-slate-950 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={
              loading ? "animate-spin" : ""
            }
          />

          {loading
            ? "Loading..."
            : "Refresh Attendance"}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-red-300">
          ❌ {error}

          <p className="mt-2 text-xs text-red-400">
            Make sure your backend is running on
            http://localhost:5000
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Overall Attendance"
          value={hasRecords ? `${overall}%` : "No records"}
          icon={<BarChart3 />}
        />

        <StatCard
          title="Total Classes"
          value={totalClasses}
          icon={<CalendarDays />}
        />

        <StatCard
          title="Present"
          value={totalPresent}
          icon={<CheckCircle2 />}
        />

        <StatCard
          title="Absent"
          value={totalAbsent}
          icon={<Ticket />}
        />
      </div>

      <div
        className={`rounded-2xl border p-5 ${eligible
          ? "border-emerald-400/20 bg-emerald-400/5"
          : "border-red-400/20 bg-red-400/5"
          }`}
      >
        <div className="flex items-center gap-3">
          {eligible ? (
            <CheckCircle2
              className="text-emerald-400"
              size={24}
            />
          ) : (
            <Ticket
              className="text-red-400"
              size={24}
            />
          )}

          <div>
            <p
              className={`font-bold ${eligible
                ? "text-emerald-400"
                : "text-red-400"
                }`}
            >
              {!hasRecords
                ? "Attendance Status Pending"
                : eligible
                  ? "Attendance Requirement Satisfied"
                  : "Attendance Requirement Not Satisfied"}
            </p>

            <p className="mt-1 text-sm text-slate-400">
              Minimum required: {minimum}% • Current:{" "}
              {overall}%
            </p>
          </div>
        </div>
      </div>

      <Panel title="Subject-wise Attendance">
        {loading ? (
          <div className="py-12 text-center">
            <RefreshCw
              className="mx-auto animate-spin text-cyan-400"
              size={40}
            />

            <p className="mt-4 text-slate-400">
              Loading attendance from MongoDB...
            </p>
          </div>
        ) : subjects.length === 0 ? (
          <div className="py-12 text-center">
            <ClipboardCheck
              className="mx-auto text-slate-600"
              size={50}
            />

            <h3 className="mt-4 text-xl font-bold">
              No Attendance Records
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Faculty has not marked attendance yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {subjects.map((subject) => (
              <div
                key={subject.name}
                className="rounded-2xl border border-slate-800 bg-slate-950 p-5"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <p className="text-sm font-bold text-cyan-400">
                      {subject.code}
                    </p>

                    <h3 className="mt-1 text-lg font-bold">
                      {subject.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Faculty • Slot {subject.slot}
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                      Present:{" "}
                      <span className="font-bold text-emerald-400">
                        {subject.present}
                      </span>{" "}
                      / {subject.total} classes
                    </p>
                  </div>

                  <div className="w-full md:w-56">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-slate-400">
                        Attendance
                      </span>

                      <span
                        className={`font-bold ${subject.attendance >=
                          minimum
                          ? "text-emerald-400"
                          : "text-red-400"
                          }`}
                      >
                        {subject.attendance}%
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${subject.attendance >=
                          minimum
                          ? "bg-emerald-400"
                          : "bg-red-400"
                          }`}
                        style={{
                          width: `${subject.attendance}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Faculty Attendance Records">
        {subjects.length === 0 ? (
          <p className="text-slate-500">
            No records available.
          </p>
        ) : (
          <div className="space-y-3">
            {subjects.map((subject) => (
              <div
                key={subject.name}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold">
                    {subject.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {subject.present} Present /{" "}
                    {subject.total} Classes
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${subject.attendance >= minimum
                    ? "bg-emerald-400/10 text-emerald-400"
                    : "bg-red-400/10 text-red-400"
                    }`}
                >
                  {subject.attendance}%
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

/* =========================================================
   TIMETABLE
   ========================================================= */

function Timetable({
  rules,
  subjects,
}) {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ];

  const fallbackSubjects = [
    "Programming in Java",
    "Object Oriented Programming",
    "Natural Language Processing",
    "Fundamentals of Data Science",
  ];

  const timetableSubjects =
    subjects.length > 0
      ? subjects.map(
        (subject) => subject.name
      )
      : fallbackSubjects;

  return (
    <Panel title="My Timetable">
      <div className="mb-5 rounded-2xl border border-cyan-400/10 bg-cyan-400/5 p-4">
        <p className="font-semibold">
          Today / Weekly Schedule
        </p>

        <p className="mt-1 text-sm text-slate-400">
          {rules.morningTime} •{" "}
          {rules.afternoonTime}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        {days.map((day, index) => (
          <div
            key={day}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-4"
          >
            <h3 className="font-bold text-cyan-400">
              {day}
            </h3>

            <div className="mt-4 space-y-3">
              <ClassBox
                time="08:00 - 12:00"
                slot={
                  rules.slots[
                  index %
                  rules.slots.length
                  ]
                }
                subject={
                  timetableSubjects[
                  index %
                  timetableSubjects.length
                  ]
                }
              />

              <ClassBox
                time="13:00 - 15:00"
                slot={
                  rules.slots[
                  (index + 1) %
                  rules.slots.length
                  ]
                }
                subject={
                  timetableSubjects[
                  (index + 1) %
                  timetableSubjects.length
                  ]
                }
              />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* =========================================================
   LEARNING
   ========================================================= */

function Learning({ subjects }) {
  return (
    <Panel title="My Learning">
      <div className="grid gap-4 md:grid-cols-2">
        {subjects.map((subject) => (
          <div
            key={subject.code}
            className="rounded-2xl border border-slate-800 bg-slate-950 p-5"
          >
            <p className="text-sm text-cyan-400">
              {subject.code} • SLOT{" "}
              {subject.slot}
            </p>

            <h3 className="mt-2 text-xl font-bold">
              {subject.name}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {subject.faculty}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Attendance:{" "}
              <span className="text-cyan-400">
                {subject.attendance}%
              </span>
            </p>

            <button className="mt-5 rounded-xl bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700">
              Open Course
            </button>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* =========================================================
   ASSIGNMENTS
   ========================================================= */

function Assignments({ items = [] }) {
  const hasItems = Array.isArray(items) && items.length > 0;

  return (
    <Panel title="Assignments">
      {hasItems ? (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950 p-5 md:flex-row md:items-center"
            >
              <div>
                <p className="text-sm text-cyan-400">
                  {item.subject}
                </p>

                <h3 className="mt-1 font-bold">
                  {item.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Due: {item.due}
                </p>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-sm ${item.status === "Submitted"
                  ? "bg-emerald-400/10 text-emerald-400"
                  : "bg-yellow-400/10 text-yellow-400"
                  }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/60 p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 mb-3 ring-1 ring-cyan-500/20">
            <FileText size={28} />
          </div>
          <h4 className="text-base font-bold text-slate-200">No Assignments Currently Pending</h4>
          <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-400">
            All coursework is up to date or awaiting publishing by department faculty. New submissions will appear here once assigned.
          </p>
        </div>
      )}
    </Panel>
  );
}

/* =========================================================
   EXAMS
   ========================================================= */

function Exams({ schedule = [] }) {
  const hasSchedule = Array.isArray(schedule) && schedule.length > 0;

  return (
    <Panel title="Examinations">
      {hasSchedule ? (
        <div className="grid gap-4 md:grid-cols-2">
          {schedule.map((exam) => (
            <ExamCard
              key={exam.title}
              title={exam.title}
              date={exam.date}
              type={exam.type}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/60 p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 mb-3 ring-1 ring-amber-500/20">
            <CalendarDays size={28} />
          </div>
          <h4 className="text-base font-bold text-slate-200">No Active Examination Schedule</h4>
          <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-400">
            Upcoming internal assessments and end-semester dates will be posted after timetable release by the academic coordinator.
          </p>
        </div>
      )}
    </Panel>
  );
}

/* =========================================================
   HALL TICKET
   ========================================================= */

function HallTicket({
  attendance,
  hasRecords,
  minimum,
}) {
  const eligible = hasRecords && attendance >= minimum;

  return (
    <Panel title="Hall Ticket">
      <div
        className={`rounded-3xl border p-8 text-center ${eligible
          ? "border-emerald-400/20 bg-emerald-400/5"
          : "border-red-400/20 bg-red-400/5"
          }`}
      >
        {!hasRecords ? (
          <>
            <Ticket className="mx-auto text-slate-400" size={55} />
            <h2 className="mt-5 text-2xl font-black text-slate-300">
              Attendance Records Pending
            </h2>
            <p className="mt-2 text-slate-400">
              Hall ticket eligibility will be shown after verified attendance records are available.
            </p>
          </>
        ) : eligible ? (
          <>
            <Ticket
              className="mx-auto text-emerald-400"
              size={55}
            />

            <h2 className="mt-5 text-2xl font-black text-emerald-400">
              Hall Ticket Eligible
            </h2>

            <p className="mt-2 text-slate-400">
              Your attendance is{" "}
              {attendance}%. Minimum required is{" "}
              {minimum}%.
            </p>

            <button className="mt-6 rounded-xl bg-emerald-500 px-6 py-3 font-bold text-slate-950">
              Generate Hall Ticket
            </button>
          </>
        ) : (
          <>
            <Ticket
              className="mx-auto text-red-400"
              size={55}
            />

            <h2 className="mt-5 text-2xl font-black text-red-400">
              Hall Ticket Not Generated
            </h2>

            <p className="mt-2 text-slate-400">
              Your attendance is{" "}
              {attendance}%. Minimum required is{" "}
              {minimum}%.
            </p>
          </>
        )}
      </div>
    </Panel>
  );
}

/* =========================================================
   RESULTS
   ========================================================= */

function Results({ records = [] }) {
  const hasRecords = Array.isArray(records) && records.length > 0;

  return (
    <Panel title="Results">
      {hasRecords ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500">
                <th className="p-4">
                  Subject
                </th>

                <th className="p-4">
                  Grade
                </th>

                <th className="p-4">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {records.map(
                ([subject, grade, status]) => (
                  <tr
                    key={subject}
                    className="border-b border-slate-900"
                  >
                    <td className="p-4">
                      {subject}
                    </td>

                    <td className="p-4 font-bold text-cyan-400">
                      {grade}
                    </td>

                    <td className="p-4 text-emerald-400">
                      {status || "Pass"}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/60 p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400 mb-3 ring-1 ring-violet-500/20">
            <Trophy size={28} />
          </div>
          <h4 className="text-base font-bold text-slate-200">Results Awaiting Publication</h4>
          <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-400">
            Official semester examination grades and evaluation marks will be published here upon verification by the university examination board.
          </p>
        </div>
      )}
    </Panel>
  );
}

/* =========================================================
   PROFILE
   ========================================================= */

function Profile({
  college,
  district,
  state,
  program,
  department,
  year,
  semester,
}) {
  return (
    <div className="space-y-6">
      <Panel title="Student Profile">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-3xl font-black text-slate-950">
            H
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              Student
            </h2>

            <p className="text-slate-400">
              LifeSync AI Campus Profile
            </p>
          </div>
        </div>
      </Panel>

      <Panel title="Academic Details">
        <div className="grid gap-4 md:grid-cols-2">
          <InfoRow
            label="State"
            value={state}
          />

          <InfoRow
            label="District"
            value={district}
          />

          <InfoRow
            label="College"
            value={college}
          />

          <InfoRow
            label="Program"
            value={program}
          />

          <InfoRow
            label="Department"
            value={department}
          />

          <InfoRow
            label="Academic Year"
            value={year}
          />

          <InfoRow
            label="Semester"
            value={semester}
          />
        </div>
      </Panel>
    </div>
  );
}

/* =========================================================
   PANEL
   ========================================================= */

function Panel({ title, children }) {
  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 backdrop-blur-xl">
      <h2 className="mb-5 text-xl font-bold">
        {title}
      </h2>

      {children}
    </section>
  );
}

/* =========================================================
   STAT CARD
   ========================================================= */

function StatCard({
  title,
  value,
  icon,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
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

/* =========================================================
   INFO ROW
   ========================================================= */

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-800 py-3 sm:flex-row sm:justify-between">
      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="font-medium text-slate-200">
        {value || "-"}
      </span>
    </div>
  );
}

/* =========================================================
   SELECT BOX
   ========================================================= */

function SelectBox({
  label,
  icon,
  value,
  onChange,
  options,
  disabled = false,
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
        <span className="text-cyan-400">
          {icon}
        </span>

        {label}
      </label>

      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-200 outline-none focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <option value="">
          Select {label}
        </option>

        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

/* =========================================================
   STEP
   ========================================================= */

function Step({
  number,
  text,
  active,
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full px-4 py-2 ${active
        ? "bg-cyan-400/10 text-cyan-400"
        : "bg-slate-800 text-slate-500"
        }`}
    >
      <span className="font-bold">
        {number}
      </span>

      <span>{text}</span>
    </div>
  );
}

/* =========================================================
   CLASS BOX
   ========================================================= */

function ClassBox({
  time,
  slot,
  subject,
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
      <p className="text-xs text-slate-500">
        {time}
      </p>

      <p className="mt-1 text-xs font-bold text-cyan-400">
        SLOT {slot}
      </p>

      <p className="mt-1 text-sm font-semibold">
        {subject}
      </p>
    </div>
  );
}

/* =========================================================
   EXAM CARD
   ========================================================= */

function ExamCard({
  title,
  date,
  type,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
      <p className="text-sm text-cyan-400">
        {type}
      </p>

      <h3 className="mt-2 text-lg font-bold">
        {title}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        {date}
      </p>
    </div>
  );
}

/* =========================================================
   EXPORT
   ========================================================= */

export default Campus;