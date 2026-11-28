import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  ChevronRight,
  Clock3,
  Code2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  Leaf,
  MessageCircle,
  MessageSquareText,
  Mic,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import robotImage from "../assets/ai-robot.png";
import { ACTIVITY_EVENT, getActivities, timeAgo } from "../services/activity";

// ======================================================
// STATIC CONFIG (visual only — no fake data)
// ======================================================

const FEATURES = [
  {
    title: "AI Chat",
    description: "Chat with LifeSync AI for coding, study and general questions.",
    icon: MessageSquareText,
    path: "/chat",
    card: "from-violet-600/35 via-fuchsia-700/20 to-indigo-900/30 border-violet-400/25 hover:border-violet-300/60",
    iconWrap: "from-violet-500 to-fuchsia-500 shadow-[0_0_24px_rgba(192,132,252,0.55)]",
    arrow: "bg-violet-500 shadow-[0_0_16px_rgba(167,139,250,0.7)]",
  },
  {
    title: "PDF Workspace",
    description: "Upload PDFs, summarize documents and study smarter.",
    icon: FileText,
    path: "/chat",
    card: "from-sky-600/35 via-blue-700/20 to-slate-900/30 border-sky-400/25 hover:border-sky-300/60",
    iconWrap: "from-sky-400 to-blue-600 shadow-[0_0_24px_rgba(56,189,248,0.55)]",
    arrow: "bg-sky-500 shadow-[0_0_16px_rgba(56,189,248,0.7)]",
  },
  {
    title: "Voice Assistant",
    description: "Use voice input for a more natural AI experience.",
    icon: Mic,
    path: "/chat",
    card: "from-purple-600/35 via-violet-800/20 to-slate-900/30 border-purple-400/25 hover:border-purple-300/60",
    iconWrap: "from-purple-500 to-indigo-500 shadow-[0_0_24px_rgba(168,85,247,0.55)]",
    arrow: "bg-purple-500 shadow-[0_0_16px_rgba(168,85,247,0.7)]",
  },
  {
    title: "Programming",
    description: "Learn and build with Python, Java, C, C++ and more.",
    icon: Code2,
    path: "/chat",
    card: "from-emerald-600/30 via-teal-800/20 to-slate-900/30 border-emerald-400/25 hover:border-emerald-300/60",
    iconWrap: "from-emerald-400 to-teal-600 shadow-[0_0_24px_rgba(52,211,153,0.5)]",
    arrow: "bg-emerald-500 shadow-[0_0_16px_rgba(52,211,153,0.7)]",
  },
  {
    title: "Study Hub",
    description: "Notes, resources, and exam preparation tools in one place.",
    icon: GraduationCap,
    path: "/study-hub",
    card: "from-amber-500/30 via-orange-700/20 to-slate-900/30 border-amber-400/25 hover:border-amber-300/60",
    iconWrap: "from-amber-400 to-orange-500 shadow-[0_0_24px_rgba(251,191,36,0.5)]",
    arrow: "bg-amber-500 shadow-[0_0_16px_rgba(251,191,36,0.7)]",
  },
];

const FLOATING_ICONS = [
  { icon: Code2, className: "left-[2%] top-[14%] from-violet-500 to-fuchsia-600", delay: 0 },
  { icon: FileText, className: "right-[4%] top-[8%] from-sky-400 to-blue-600", delay: 0.8 },
  { icon: BarChart3, className: "left-[0%] bottom-[18%] from-emerald-400 to-teal-600", delay: 1.6 },
  { icon: TrendingUp, className: "right-[0%] bottom-[22%] from-fuchsia-500 to-purple-600", delay: 2.4 },
];

const DAY = 24 * 60 * 60 * 1000;

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.06, ease: "easeOut" } }),
};

// ======================================================
// DASHBOARD
// ======================================================

function Dashboard() {
  const navigate = useNavigate();
  const featuresRef = useRef(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activities, setActivities] = useState(getActivities);
  const [showAllActivity, setShowAllActivity] = useState(false);

  // Keep activity in sync (same tab via custom event, other tabs via storage)
  const refreshActivities = useCallback(() => setActivities(getActivities()), []);
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "lifesync_activity") refreshActivities();
    };
    window.addEventListener(ACTIVITY_EVENT, refreshActivities);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refreshActivities);
    return () => {
      window.removeEventListener(ACTIVITY_EVENT, refreshActivities);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refreshActivities);
    };
  }, [refreshActivities]);

  // ── Real statistics derived from tracked activity ──
  const stats = useMemo(() => {
    const now = Date.now();
    const chats = activities.filter((a) => a.type === "chat");
    const docs = activities.filter((a) => a.type === "document");
    const chatsToday = chats.filter((a) => now - a.timestamp < DAY).length;
    const docsWeek = docs.filter((a) => now - a.timestamp < 7 * DAY).length;

    return [
      {
        label: "AI Chats",
        isTrackingAvailable: true,
        count: chats.length,
        badge: chats.length > 0
          ? (chatsToday > 0 ? `+${chatsToday} today` : "Active")
          : "Start chatting",
        badgeTone: chatsToday > 0 ? "positive" : "muted",
        icon: MessageCircle,
        path: "/chat",
        card: "from-violet-600/30 to-fuchsia-900/10 border-violet-400/20 hover:border-violet-300/50",
        iconWrap: "from-violet-500 to-fuchsia-500 shadow-[0_0_20px_rgba(168,85,247,0.35)]",
      },
      {
        label: "Documents",
        isTrackingAvailable: true,
        count: docs.length,
        badge: docs.length > 0
          ? (docsWeek > 0 ? `+${docsWeek} this week` : "Active")
          : "Upload a PDF",
        badgeTone: docsWeek > 0 ? "positive" : "muted",
        icon: FileText,
        path: "/chat",
        card: "from-amber-500/25 to-orange-900/10 border-amber-400/20 hover:border-amber-300/50",
        iconWrap: "from-amber-400 to-orange-500 shadow-[0_0_20px_rgba(251,191,36,0.35)]",
      },
      {
        label: "Study Hours",
        isTrackingAvailable: false,
        count: null,
        badge: "Not tracked yet",
        badgeTone: "muted",
        icon: BookOpen,
        path: "/study-hub",
        card: "from-sky-500/25 to-blue-900/10 border-sky-400/20 hover:border-sky-300/50",
        iconWrap: "from-sky-400 to-blue-600 shadow-[0_0_20px_rgba(56,189,248,0.35)]",
      },
      {
        label: "Farm Insights",
        isTrackingAvailable: false,
        count: null,
        badge: "Not tracked yet",
        badgeTone: "muted",
        icon: Leaf,
        path: "/farm-assist",
        card: "from-emerald-500/25 to-teal-900/10 border-emerald-400/20 hover:border-emerald-300/50",
        iconWrap: "from-emerald-400 to-teal-600 shadow-[0_0_20px_rgba(52,211,153,0.35)]",
      },
    ];
  }, [activities]);

  const notifications = useMemo(
    () =>
      activities
        .filter((a) => a.type === "document")
        .slice(0, 6)
        .map((a) => ({ id: a.id, title: `${a.title} analysed`, time: timeAgo(a.timestamp), path: a.path })),
    [activities]
  );

  const visibleActivity = activities.slice(0, showAllActivity ? 8 : 3);

  const scrollToTools = () =>
    featuresRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="ls-dashboard relative min-h-[100dvh] w-full overflow-x-hidden bg-[#050816] text-white">
      {/* ── BACKGROUND DECORATION ── */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute right-[-10%] top-[10%] h-[520px] w-[520px] rounded-full bg-fuchsia-600/10 blur-[150px]" />
        <div className="absolute bottom-[-20%] left-[30%] h-[600px] w-[600px] rounded-full bg-cyan-500/10 blur-[160px]" />
        <div className="ls-grid absolute inset-0 opacity-[0.35]" />
      </div>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="relative z-10 flex min-h-[100dvh] min-w-0 flex-col lg:pl-[272px]">
        <Navbar
          title="Dashboard"
          icon={LayoutDashboard}
          notifications={notifications}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-10 pt-5 sm:px-6 lg:px-8">
          {/* ================= HERO ================= */}
          <motion.section
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="relative overflow-hidden rounded-[28px] border border-sky-400/25 bg-gradient-to-br from-[#0a1b4d] via-[#14135a] to-[#2b0d55] shadow-[0_20px_80px_-20px_rgba(59,130,246,0.45)]"
          >
            {/* glow + border light */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
              <div className="absolute -bottom-32 right-10 h-80 w-80 rounded-full bg-fuchsia-500/25 blur-3xl" />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
              <svg className="absolute bottom-0 left-0 h-28 w-full" viewBox="0 0 1200 120" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="heroWave" x1="0" x2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.05" />
                    <stop offset="50%" stopColor="#818cf8" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#e879f9" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                <path d="M0 80 C 250 20, 450 120, 700 60 S 1050 30, 1200 70 L1200 120 L0 120 Z" fill="url(#heroWave)" />
                <path d="M0 95 C 260 45, 470 125, 720 78 S 1060 50, 1200 88" fill="none" stroke="#a5b4fc" strokeOpacity="0.35" strokeWidth="1.5" />
              </svg>
              {/* sparkles */}
              <span className="ls-twinkle absolute left-[55%] top-[18%] h-1 w-1 rounded-full bg-white" />
              <span className="ls-twinkle absolute left-[48%] top-[70%] h-1.5 w-1.5 rounded-full bg-cyan-200 [animation-delay:1.2s]" />
              <span className="ls-twinkle absolute right-[8%] top-[55%] h-1 w-1 rounded-full bg-fuchsia-200 [animation-delay:2s]" />
            </div>

            <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:p-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-200">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" /> LifeSync AI Premium
                </span>

                <h2 className="mt-4 text-2xl sm:text-3xl lg:text-[36px] xl:text-[42px] font-extrabold leading-tight tracking-tight text-white whitespace-normal lg:whitespace-nowrap">
                  Welcome to{" "}
                  <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                    LifeSync AI
                  </span>{" "}
                  <span
                    aria-hidden="true"
                    className="inline-block select-none drop-shadow-[0_0_14px_rgba(244,63,94,0.45)]"
                  >
                    🚀
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                  Your all-in-one AI workspace for conversations, documents, programming, academic
                  tools, and interview preparation.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate("/chat")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_8px_30px_rgba(34,211,238,0.4)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_40px_rgba(34,211,238,0.55)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <MessageSquareText className="h-4 w-4" /> Start AI Chat
                  </button>
                  <button
                    type="button"
                    onClick={scrollToTools}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.12] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <LayoutGrid className="h-4 w-4" /> Explore Tools
                  </button>
                </div>
              </div>

              {/* Robot illustration */}
              <div className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[360px]">
                <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-gradient-to-br from-cyan-400/30 via-blue-500/20 to-fuchsia-500/30 blur-3xl pointer-events-none" />
                <motion.img
                  src={robotImage}
                  alt="LifeSync AI robot assistant holding a graduation tablet"
                  className="ls-robot relative h-full w-full object-contain"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  draggable={false}
                />
                {FLOATING_ICONS.map(({ icon: Icon, className, delay }) => (
                  <motion.span
                    key={className}
                    aria-hidden="true"
                    className={`absolute hidden h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg ring-1 ring-white/20 sm:flex ${className}`}
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.section>

          {/* ================= STATS ================= */}
          <section className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-4" aria-label="Your statistics">
            {stats.map((s, i) => (
              <motion.button
                key={s.label}
                type="button"
                custom={i + 1}
                initial="hidden"
                animate="show"
                variants={fadeUp}
                onClick={() => navigate(s.path)}
                className={`group relative flex min-h-[86px] items-center gap-3.5 overflow-hidden rounded-2xl border bg-gradient-to-br p-3.5 sm:p-4 text-left backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(99,102,241,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${s.card}`}
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${s.iconWrap}`}>
                  <s.icon className="h-6 w-6 text-white" />
                </span>

                <span className="min-w-0 flex-1 flex flex-col justify-center">
                  <span className="text-[12px] font-medium leading-tight text-slate-300 whitespace-nowrap">
                    {s.label}
                  </span>
                  <span className="mt-1 leading-none tracking-tight">
                    {s.isTrackingAvailable ? (
                      <span className="text-2xl font-black text-white">{s.count}</span>
                    ) : (
                      <span className="text-sm font-semibold text-slate-400 whitespace-nowrap">
                        Not tracked yet
                      </span>
                    )}
                  </span>
                </span>

                {s.isTrackingAvailable && s.badge && (
                  <span
                    className={`ml-auto shrink-0 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                      s.badgeTone === "positive"
                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30"
                        : "bg-white/[0.05] text-slate-400 ring-1 ring-white/10"
                    }`}
                  >
                    {s.badge}
                  </span>
                )}
              </motion.button>
            ))}
          </section>

          {/* ================= FEATURES ================= */}
          <section ref={featuresRef} className="mt-8 scroll-mt-24" aria-labelledby="tools-heading">
            <div className="mb-4 flex items-end justify-between gap-3">
              <h3 id="tools-heading" className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
                <Zap className="h-5 w-5 fill-amber-300 text-amber-300" />
                Everything you need in one place
              </h3>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("lifesync_open_search"))}
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-sky-300 transition hover:text-sky-200"
              >
                View All Tools <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              {FEATURES.map((f, i) => (
                <motion.button
                  key={f.title}
                  type="button"
                  custom={i + 2}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={fadeUp}
                  whileHover={{ y: -6 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(f.path)}
                  className={`group relative flex min-h-[190px] flex-col overflow-hidden rounded-3xl border bg-gradient-to-br p-5 text-left backdrop-blur-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${f.card}`}
                >
                  <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.iconWrap}`}>
                    <f.icon className="h-6 w-6 text-white" />
                  </span>
                  <span className="mt-4 text-lg font-bold text-white">{f.title}</span>
                  <span className="mt-1.5 pr-10 text-sm leading-6 text-slate-300">{f.description}</span>
                  <span className={`absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full text-white transition group-hover:translate-x-0.5 ${f.arrow}`}>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </motion.button>
              ))}
            </div>
          </section>

          {/* ================= BOTTOM PANELS ================= */}
          <section className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Recent Activity */}
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <Clock3 className="h-5 w-5 text-violet-300" /> Recent Activity
                </h3>
                {activities.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setShowAllActivity((v) => !v)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-sky-300 hover:text-sky-200"
                  >
                    {showAllActivity ? "Show Less" : "View All"} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {visibleActivity.length === 0 ? (
                <EmptyState
                  icon={MessageCircle}
                  title="No activity yet"
                  text="Your AI chats and analysed PDFs will appear here."
                  action="Start a chat"
                  onAction={() => navigate("/chat")}
                />
              ) : (
                <ul className="space-y-2">
                  {visibleActivity.map((a) => {
                    const isDoc = a.type === "document";
                    const Icon = isDoc ? FileText : MessageCircle;
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => navigate(a.path || "/chat")}
                          className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 text-left transition hover:border-white/15 hover:bg-white/[0.06]"
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isDoc ? "bg-rose-500/20 text-rose-300" : "bg-sky-500/20 text-sky-300"
                            }`}
                          >
                            <Icon className="h-[18px] w-[18px]" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-slate-100">{a.title}</span>
                            <span className="block text-xs text-slate-500">{timeAgo(a.timestamp)}</span>
                          </span>
                          <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-slate-300" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Upcoming Schedule */}
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <CalendarDays className="h-5 w-5 text-fuchsia-300" /> Upcoming Schedule
                </h3>
                <button
                  type="button"
                  onClick={() => navigate("/campus")}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-fuchsia-300 hover:text-fuchsia-200"
                >
                  Open Campus <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <EmptyState
                icon={BookOpenCheck}
                title="No upcoming classes scheduled"
                text="Your timetable and attendance live in Campus. Dated class schedules will appear here once they are available."
                action="View timetable"
                onAction={() => navigate("/campus")}
              />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

// ======================================================
// EMPTY STATE
// ======================================================

function EmptyState({ icon: Icon, title, text, action, onAction }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-7 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.05] ring-1 ring-white/10">
        <Icon className="h-5 w-5 text-slate-400" />
      </span>
      <p className="mt-3 text-sm font-semibold text-slate-200">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">{text}</p>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/10 transition hover:bg-white/[0.12]"
        >
          {action} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export default Dashboard;
