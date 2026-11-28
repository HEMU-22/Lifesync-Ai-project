import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  GraduationCap,
  Users,
  Sprout,
  Bot,
  FileText,
  CloudSun,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
} from "lucide-react";
import robotImage from "../assets/ai-robot.png";

const ROLES = [
  {
    id: "students",
    title: "For Students",
    icon: GraduationCap,
    badge: "Academic Supercharge",
    gradient: "from-cyan-500/20 via-blue-600/10 to-indigo-900/20",
    border: "border-cyan-500/30",
    glow: "shadow-[0_0_30px_rgba(6,182,212,0.15)]",
    heading: "Study smarter with personal AI tutoring and attendance insights",
    points: [
      "Real-time attendance tracking with minimum-threshold warnings",
      "Instant PDF textbook summarization & study guides",
      "Groq-accelerated AI tutor for coding, math, and exam prep",
      "Organized personal study notes saved directly to cloud",
    ],
  },
  {
    id: "faculty",
    title: "For Faculty & Staff",
    icon: Users,
    badge: "Classroom Efficiency",
    gradient: "from-purple-500/20 via-violet-600/10 to-indigo-900/20",
    border: "border-purple-500/30",
    glow: "shadow-[0_0_30px_rgba(168,85,247,0.15)]",
    heading: "Accurate session-based attendance in seconds without duplicates",
    points: [
      "Deterministic session ID hashing prevents double-marking",
      "One-click bulk attendance with live status toggles",
      "Instant cross-tab synchronization and student roster lookups",
      "Role-based access control safeguarding academic records",
    ],
  },
  {
    id: "farmers",
    title: "For Agriculture & Farmers",
    icon: Sprout,
    badge: "Smart Agriculture",
    gradient: "from-emerald-500/20 via-green-600/10 to-teal-900/20",
    border: "border-emerald-500/30",
    glow: "shadow-[0_0_30px_rgba(16,185,129,0.15)]",
    heading: "Multi-crop disease detection and weather-backed advice",
    points: [
      "15 Indian crops supported including Tomato, Chilli, Rice, and Maize",
      "AI diagnosis identifying symptoms, causes, and confidence ratings",
      "Organic & chemical treatment recommendations with dosage warnings",
      "Hyper-local weather forecasts and agricultural planning alerts",
    ],
  },
];

const FEATURES = [
  {
    icon: Bot,
    title: "Ultra-Fast AI Conversationalist",
    desc: "Powered by Groq Cloud LPU engine for sub-second, highly contextual responses across programming, academics, and general queries.",
    color: "from-cyan-500 to-blue-600",
  },
  {
    icon: ShieldCheck,
    title: "Session-Safe Attendance",
    desc: "Cryptographically hashed session IDs ensure that re-submitting attendance for the same period updates instead of creating duplicate records.",
    color: "from-purple-500 to-indigo-600",
  },
  {
    icon: FileText,
    title: "Smart PDF & Document Hub",
    desc: "Upload research papers, syllabus documents, and lecture notes for instant multi-page extraction, structured summaries, and Q&A.",
    color: "from-blue-500 to-sky-600",
  },
  {
    icon: Sprout,
    title: "FarmAssist Crop Health",
    desc: "Diagnose plant leaf blight, rust, and pests from smartphone photos with verified botanical knowledge and organic remedies.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: CloudSun,
    title: "Precision Microclimate Weather",
    desc: "Real-time atmospheric telemetry via Open-Meteo including hourly precipitation probability, humidity, and 7-day outlooks.",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: Lock,
    title: "Multi-Tier Role Security",
    desc: "Granular authorization ensures students only view their attendance while faculty and administrators control class rosters securely.",
    color: "from-pink-500 to-rose-600",
  },
];

const FAQS = [
  {
    q: "What makes LifeSync AI different from standard college portals?",
    a: "LifeSync AI unifies student productivity, faculty attendance automation, and precision agricultural intelligence into a single modern ecosystem powered by ultra-fast Groq AI inference and zero-duplicate database architecture.",
  },
  {
    q: "How does LifeSync AI prevent duplicate attendance entries?",
    a: "Every scheduled class session is assigned a deterministic 16-character SHA-256 session ID derived from subject code, slot, date, section, and college. Submitting attendance again updates the record rather than creating a duplicate.",
  },
  {
    q: "What crops are supported by FarmAssist?",
    a: "FarmAssist currently provides diagnoses and treatment guidelines for 15 core crops: Tomato, Chilli, Brinjal, Potato, Okra, Onion, Cabbage, Cauliflower, Cucumber, Beans, Peas, Spinach, Groundnut, Rice, and Maize.",
  },
  {
    q: "Can I use LifeSync AI on my mobile phone?",
    a: "Yes! LifeSync AI is fully responsive on all mobile browsers and is packaged with Capacitor for native Android deployment on the Google Play Store.",
  },
  {
    q: "Is LifeSync AI free to get started with?",
    a: "Yes, student and individual accounts are 100% free with access to AI chat, personal notes, weather telemetry, and campus tools.",
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("students");
  const [openFaq, setOpenFaq] = useState(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const handleLaunch = () => {
    if (token) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* ── Background Glows ────────────────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[650px] w-[850px] rounded-full bg-gradient-to-b from-cyan-500/15 via-purple-600/10 to-transparent blur-[140px]" />
        <div className="absolute top-[40%] -left-48 h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[150px]" />
        <div className="absolute top-[70%] -right-48 h-[600px] w-[600px] rounded-full bg-fuchsia-600/10 blur-[160px]" />
      </div>

      {/* ── Top Navigation Bar ────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#030712]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-[1.5px] shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-slate-950 text-xl">
                🤖
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white">
                  LifeSync <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">AI</span>
                </span>
                <span className="hidden rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300 sm:inline-block">
                  v2.0 Pro
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">All-in-One Intelligent Workspace</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="transition hover:text-cyan-400">Features</a>
            <a href="#solutions" className="transition hover:text-cyan-400">Solutions</a>
            <a href="#impact" className="transition hover:text-cyan-400">Impact</a>
            <a href="#faq" className="transition hover:text-cyan-400">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            {token ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(6,182,212,0.35)] transition hover:brightness-110 active:scale-95"
              >
                Go to Workspace <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="hidden sm:flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-4 py-2 text-sm font-bold text-white shadow-[0_0_20px_rgba(6,182,212,0.35)] transition hover:brightness-110 active:scale-95"
                >
                  Get Started <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero Section ──────────────────────────────────────────── */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-20 md:pt-24 md:pb-32">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:col-span-7 lg:text-left"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-950/40 px-4 py-1.5 text-xs font-semibold text-cyan-300 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>Next-Generation AI for Academics & Agriculture</span>
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:leading-[1.12]">
              Supercharge Learning, Teaching & Farming with{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-purple-400 bg-clip-text text-transparent">
                LifeSync AI
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base text-slate-300 sm:text-lg sm:leading-relaxed">
              An intelligent, all-in-one ecosystem uniting ultra-fast Groq AI conversations,
              duplicate-safe session attendance tracking, instant PDF synthesis, and multi-crop disease diagnostics.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <button
                onClick={handleLaunch}
                className="group flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-7 py-4 text-base font-bold text-white shadow-[0_0_35px_rgba(6,182,212,0.4)] transition hover:shadow-[0_0_45px_rgba(6,182,212,0.6)] hover:brightness-110 active:scale-95 sm:w-auto"
              >
                Launch LifeSync Workspace
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="#features"
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-base font-semibold text-slate-200 backdrop-blur-xl transition hover:bg-white/10 hover:text-white sm:w-auto"
              >
                Explore Architecture
              </a>
            </div>

            {/* Quick Metrics */}
            <div className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
              <div>
                <p className="text-2xl font-black text-cyan-400 sm:text-3xl">&lt; 100ms</p>
                <p className="mt-1 text-xs text-slate-400 font-medium">Groq AI Inference</p>
              </div>
              <div>
                <p className="text-2xl font-black text-purple-400 sm:text-3xl">100%</p>
                <p className="mt-1 text-xs text-slate-400 font-medium">Duplicate-Free Attendance</p>
              </div>
              <div>
                <p className="text-2xl font-black text-emerald-400 sm:text-3xl">15+ Crops</p>
                <p className="mt-1 text-xs text-slate-400 font-medium">Diagnosis Supported</p>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md rounded-3xl border border-cyan-500/30 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-6 backdrop-blur-2xl shadow-[0_0_50px_rgba(6,182,212,0.2)]">
              {/* Header inside card */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500 inline-block" />
                  <span className="h-3 w-3 rounded-full bg-amber-500 inline-block" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" />
                  <span className="ml-2 text-xs font-semibold text-slate-400">LifeSync AI Assistant</span>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  Online
                </span>
              </div>

              {/* Robot Illustration Centerpiece */}
              <div className="my-6 flex justify-center">
                <img
                  src={robotImage}
                  alt="LifeSync AI Assistant"
                  className="h-56 w-auto object-contain drop-shadow-[0_15px_30px_rgba(6,182,212,0.35)]"
                />
              </div>

              {/* Sample AI Dialog preview */}
              <div className="space-y-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs text-slate-300">
                  <span className="font-bold text-cyan-400">User:</span> What are the key leaf blight symptoms in Tomato crops?
                </div>
                <div className="rounded-2xl border border-cyan-500/20 bg-cyan-950/30 p-3.5 text-xs text-slate-200">
                  <span className="font-bold text-purple-400">LifeSync AI:</span> Early blight produces dark concentric target-shaped rings. For treatment, ensure drip irrigation and apply Copper Oxychloride spray.
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Groq LPU Accelerated
                </span>
                <span>SHA-256 Verified</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Solutions by Audience (Role Showcase) ─────────────────── */}
      <section id="solutions" className="relative z-10 border-t border-white/5 bg-slate-950/60 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <span className="rounded-full border border-purple-500/30 bg-purple-950/40 px-4 py-1 text-xs font-bold uppercase tracking-widest text-purple-300">
              Targeted Ecosystem
            </span>
            <h2 className="mt-4 text-3xl font-black text-white sm:text-4xl">
              Engineered specifically for your needs
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-400">
              Choose your role below to explore how LifeSync AI transforms daily academic and farming workflows.
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div className="mt-10 flex justify-center">
            <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 backdrop-blur-xl">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const active = activeTab === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setActiveTab(r.id)}
                    className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                      active
                        ? "bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.35)]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {r.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Role Content */}
          <div className="mt-12">
            {ROLES.filter((r) => r.id === activeTab).map((r) => {
              const Icon = r.icon;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className={`rounded-3xl border ${r.border} bg-gradient-to-br ${r.gradient} p-8 md:p-12 ${r.glow} backdrop-blur-2xl`}
                >
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                        <Icon className="h-3.5 w-3.5" />
                        {r.badge}
                      </div>
                      <h3 className="mt-4 text-2xl font-black text-white sm:text-3xl">
                        {r.heading}
                      </h3>
                      <div className="mt-6 space-y-3.5">
                        {r.points.map((pt, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-sm text-slate-200">{pt}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8">
                        <button
                          onClick={handleLaunch}
                          className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-slate-200 active:scale-95"
                        >
                          Access {r.title} Portal <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-5">
                      <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
                        <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                          Active Role Preview
                        </p>
                        <h4 className="mt-2 text-lg font-bold text-white">
                          Verified User Dashboard
                        </h4>
                        <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                          Equipped with state-level courseware, automated attendance calculations, and real-time Groq reasoning tools.
                        </p>

                        <div className="mt-5 space-y-2.5">
                          <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 text-xs">
                            <span className="text-slate-300">System Role</span>
                            <span className="font-bold uppercase text-cyan-400">{r.id}</span>
                          </div>
                          <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 text-xs">
                            <span className="text-slate-300">Data Synchronization</span>
                            <span className="font-bold text-emerald-400">Live BroadcastChannel</span>
                          </div>
                          <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 text-xs">
                            <span className="text-slate-300">Security Standard</span>
                            <span className="font-bold text-purple-400">JWT + RBAC Middleware</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Key Architectural Features Grid ──────────────────────── */}
      <section id="features" className="relative z-10 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <span className="rounded-full border border-cyan-500/30 bg-cyan-950/40 px-4 py-1 text-xs font-bold uppercase tracking-widest text-cyan-300">
              Core Architecture
            </span>
            <h2 className="mt-4 text-3xl font-black text-white sm:text-4xl">
              Engineered with modern, resilient AI building blocks
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-400">
              Zero fluff. Every component is designed to solve real daily challenges for students, teachers, and growers.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  whileHover={{ y: -4 }}
                  className="group rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-xl transition hover:border-cyan-500/40 hover:bg-white/[0.06]"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr ${f.color} text-white shadow-lg`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {f.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {f.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FAQ Section ───────────────────────────────────────────── */}
      <section id="faq" className="relative z-10 border-t border-white/5 bg-slate-950/70 py-20 md:py-28">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center">
            <span className="rounded-full border border-purple-500/30 bg-purple-950/40 px-4 py-1 text-xs font-bold uppercase tracking-widest text-purple-300">
              Questions & Answers
            </span>
            <h2 className="mt-4 text-3xl font-black text-white sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-slate-400">
              Everything you need to know about LifeSync AI capabilities, privacy, and architecture.
            </p>
          </div>

          <div className="mt-12 space-y-4">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition hover:border-white/20"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between p-5 text-left text-base font-bold text-white"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 text-cyan-400 shrink-0" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="border-t border-white/5 px-5 py-4 text-sm leading-relaxed text-slate-300"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Call to Action Banner ─────────────────────────────────── */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-cyan-500/30 bg-gradient-to-r from-cyan-950/70 via-slate-900 to-purple-950/70 p-10 text-center backdrop-blur-2xl md:p-16 shadow-[0_0_60px_rgba(6,182,212,0.2)]">
          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="rounded-full bg-cyan-500/20 px-4 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
              Launch Today
            </span>
            <h2 className="mt-4 text-3xl font-black text-white sm:text-4xl md:text-5xl">
              Ready to experience the new standard of AI tooling?
            </h2>
            <p className="mt-4 text-base text-slate-300">
              Join students, faculty, and agricultural pioneers working smarter with LifeSync AI.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                onClick={handleLaunch}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-8 py-4 text-base font-bold text-white shadow-xl transition hover:brightness-110 active:scale-95 sm:w-auto"
              >
                Open LifeSync AI Now <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/register"
                className="flex w-full items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-base font-semibold text-white transition hover:bg-white/20 sm:w-auto"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/5 bg-slate-950 py-12 text-sm text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
          <div className="flex items-center gap-3">
            <span className="text-xl">🤖</span>
            <span className="font-bold text-white">LifeSync AI</span>
            <span className="text-xs text-slate-500">| Developed by Hemanth Reddy</span>
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} LifeSync AI. All rights reserved. Designed for Students, Faculty & Agriculture.
          </p>

          <div className="flex items-center gap-5 text-xs">
            <Link to="/login" className="hover:text-cyan-400 transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-cyan-400 transition-colors">Register</Link>
            <a href="#faq" className="hover:text-cyan-400 transition-colors">FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
