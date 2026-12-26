import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { Bot, LogOut, Plus, Settings, Sparkles, X } from "lucide-react";
import { NAV_ITEMS } from "./navItems";

/**
 * Sidebar
 * - Desktop (lg+): fixed 272px rail.
 * - Mobile/tablet: slide-in drawer controlled by `open` / `onClose`.
 */
function Sidebar({ open = false, onClose = () => {} }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [showSettings, setShowSettings] = useState(false);

  // Close mobile drawer on Escape key press
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const goTo = (path) => {
    navigate(path);
    onClose();
  };

  const handleLogout = () => {
    onClose();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* MOBILE BACKDROP */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`ls-sidebar fixed left-0 top-0 z-50 flex h-[100dvh] w-[272px] flex-col overflow-hidden border-r border-white/[0.07] bg-[#060a1c]/95 px-4 py-5 text-white backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Decorative wave at the bottom */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 left-0 w-full opacity-60"
          viewBox="0 0 272 160"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="lsWaveA" x1="0" x2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
              <stop offset="50%" stopColor="#6366f1" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#d946ef" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id="lsWaveB" x1="0" x2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path d="M0 90 C 70 40, 140 140, 272 70 L272 160 L0 160 Z" fill="url(#lsWaveB)" opacity="0.35" />
          <path d="M0 110 C 80 60, 160 150, 272 95" fill="none" stroke="url(#lsWaveA)" strokeWidth="2" />
          <path d="M0 125 C 90 80, 170 160, 272 110" fill="none" stroke="url(#lsWaveA)" strokeWidth="1.2" opacity="0.7" />
        </svg>

        {/* BRAND */}
        <div className="relative mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => goTo("/dashboard")}
            className="flex items-center gap-3 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
          >
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_24px_rgba(56,189,248,0.45)]">
              <Bot className="h-6 w-6 text-white" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-tight tracking-tight">LifeSync AI</h1>
              <p className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Sparkles className="h-3 w-3 text-amber-300" /> Premium AI Workspace
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* NEW CHAT */}
        <motion.button
          type="button"
          onClick={() => goTo("/chat")}
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          className="relative mb-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-violet-500 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_30px_rgba(56,189,248,0.35)] transition-shadow hover:shadow-[0_10px_40px_rgba(139,92,246,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <Plus className="h-4 w-4" strokeWidth={3} /> New Chat
        </motion.button>

        {/* MENU SCROLL AREA */}
        <nav className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          <p className="mb-2.5 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            LifeSync Workspace
          </p>

          <ul className="space-y-1">
            {NAV_ITEMS.map(({ label, icon: Icon, path, tint }) => {
              const active = location.pathname === path;
              return (
                <li key={path} className="relative">
                  <button
                    type="button"
                    onClick={() => goTo(path)}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${
                      active
                        ? "text-white shadow-[0_6px_24px_rgba(99,102,241,0.35)]"
                        : "text-slate-300 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="sidebar-active-indicator"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600/90 via-indigo-500/80 to-violet-600/80"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110 ${
                        active ? "bg-white/15" : "bg-white/[0.04] group-hover:bg-white/[0.08]"
                      }`}
                    >
                      <Icon className={`h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-105 ${active ? "text-white" : tint}`} />
                    </span>
                    <span className="relative z-10 font-medium tracking-wide">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* PINNED BOTTOM ACTIONS: Settings & Clearly Accessible Logout */}
        <div className="relative mt-auto shrink-0 border-t border-white/[0.08] pt-3 z-10 space-y-1">
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.04] group-hover:bg-white/[0.08]">
              <Settings className="h-[18px] w-[18px] text-slate-300" />
            </span>
            Settings
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
              <LogOut className="h-[18px] w-[18px]" />
            </span>
            Logout
          </button>

          {/* FOOTER */}
          <div className="px-2 pt-2 text-[11px]">
            <p className="font-semibold text-slate-300">LifeSync AI v2.0</p>
            <p className="text-slate-500">All-in-One Student Workspace</p>
          </div>
        </div>
      </aside>

      {/* SETTINGS MODAL */}
      {showSettings && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowSettings(false);
          }}
        >
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/95 p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">LifeSync</p>
                <h2 className="mt-1 text-2xl font-bold">Settings</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                aria-label="Close settings"
                className="rounded-xl bg-white/10 p-2 text-slate-300 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {[
                ["💎 Premium UI", "Your LifeSync Premium interface is enabled."],
                ["🌾 Farmer Mode", "Crop assistance, weather alerts and farming tools."],
                ["🎓 Student Mode", "Campus, study, notes and academic tools."],
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm text-slate-400">{text}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-3 font-bold text-white transition active:scale-[0.98]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
