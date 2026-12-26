import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import AuroraBackground from "./components/AuroraBackground";
import PageTransition from "./components/PageTransition";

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

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {/* PUBLIC & AUTHENTICATION */}
        <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/landing" element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />

        {/* MAIN LIFESYNC */}
        <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
        <Route path="/chat" element={<PageTransition><Chat /></PageTransition>} />
        <Route path="/analytics" element={<PageTransition><Analytics /></PageTransition>} />
        <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />

        {/* CAMPUS */}
        <Route path="/campus" element={<PageTransition><Campus /></PageTransition>} />
        <Route path="/faculty" element={<PageTransition><Faculty /></PageTransition>} />

        {/* FARM ASSIST & TOOLS */}
        <Route path="/farm-assist" element={<PageTransition><FarmAssist /></PageTransition>} />
        <Route path="/weather" element={<PageTransition><Weather /></PageTransition>} />
        <Route path="/notes" element={<PageTransition><Notes /></PageTransition>} />
        <Route path="/study-hub" element={<PageTransition><StudyHub /></PageTransition>} />

        {/* FALLBACK */}
        <Route path="*" element={<PageTransition><Login /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      {/* GLOBAL AURORA BACKGROUND */}
      <AuroraBackground />

      {/* APPLICATION CONTENT WITH PAGE TRANSITIONS */}
      <div className="relative z-10 min-h-screen">
        <AnimatedRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;
