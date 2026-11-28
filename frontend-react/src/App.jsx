import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import AuroraBackground from "./components/AuroraBackground";

// ==========================================
// PUBLIC & AUTH
// ==========================================

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";

// ==========================================
// MAIN PAGES
// ==========================================

import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";

// ==========================================
// CAMPUS
// ==========================================

import Campus from "./pages/Campus";
import Faculty from "./pages/Faculty";

// ==========================================
// OTHER FEATURES
// ==========================================

import FarmAssist from "./pages/FarmAssist";
import Weather from "./pages/Weather";
import Notes from "./pages/Notes";
import StudyHub from "./pages/StudyHub";

function App() {
  return (
    <BrowserRouter>

      {/* ========================================
          GLOBAL AURORA BACKGROUND
      ======================================== */}

      <AuroraBackground />

      {/* ========================================
          APPLICATION CONTENT
      ======================================== */}

      <div className="relative z-10 min-h-screen">

        <AnimatePresence mode="wait">

          <Routes>

            {/* ====================================
                🌐 PUBLIC & AUTHENTICATION
            ==================================== */}

            <Route
              path="/"
              element={<Landing />}
            />

            <Route
              path="/landing"
              element={<Landing />}
            />

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />


            {/* ====================================
                🏠 MAIN LIFESYNC
            ==================================== */}

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/chat"
              element={<Chat />}
            />

            <Route
              path="/analytics"
              element={<Analytics />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />


            {/* ====================================
                🎓 CAMPUS
            ==================================== */}

            <Route
              path="/campus"
              element={<Campus />}
            />


            {/* ====================================
                👨‍🏫 FACULTY
            ==================================== */}

            <Route
              path="/faculty"
              element={<Faculty />}
            />


            {/* ====================================
                🌾 FARM ASSIST
            ==================================== */}

            <Route
              path="/farm-assist"
              element={<FarmAssist />}
            />


            {/* ====================================
                🌤️ WEATHER
            ==================================== */}

            <Route
              path="/weather"
              element={<Weather />}
            />


            {/* ====================================
                📝 NOTES
            ==================================== */}

            <Route
              path="/notes"
              element={<Notes />}
            />


            {/* ====================================
                📚 STUDY HUB
            ==================================== */}

            <Route
              path="/study-hub"
              element={<StudyHub />}
            />


            {/* ====================================
                ❌ 404 FALLBACK
            ==================================== */}

            <Route
              path="*"
              element={<Login />}
            />

          </Routes>

        </AnimatePresence>

      </div>

    </BrowserRouter>
  );
}

export default App;