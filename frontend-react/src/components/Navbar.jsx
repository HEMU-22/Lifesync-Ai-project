import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  FileText,
  LogOut,
  Menu,
  Search,
  User,
  Code2,
  Mic,
} from "lucide-react";
import { NAV_ITEMS } from "./navItems";
import Magnetic from "./Magnetic";

// Searchable destinations — every entry maps to an existing route.
const SEARCH_ITEMS = [
  ...NAV_ITEMS.map((item) => ({ ...item, hint: "Page" })),
  { label: "PDF Workspace", icon: FileText, path: "/chat", hint: "Upload & summarise PDFs in AI Chat" },
  { label: "Voice Assistant", icon: Mic, path: "/chat", hint: "Voice input in AI Chat" },
  { label: "Programming Help", icon: Code2, path: "/chat", hint: "Ask coding questions in AI Chat" },
  { label: "Profile", icon: User, path: "/profile", hint: "Page" },
];

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}") || {};
  } catch {
    return {};
  }
};

/**
 * Top navigation bar.
 * @param {string} title            current page title
 * @param {Component} icon          lucide icon for the page
 * @param {Array} notifications     [{ id, title, time, path }]
 * @param {Function} onMenuClick    opens the mobile sidebar
 */
function Navbar({ title = "Dashboard", icon: TitleIcon, notifications = [], onMenuClick = () => {} }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useMemo(getStoredUser, []);
  const firstName = String(user.name || "").trim().split(/\s+/)[0] || "there";
  const initial = (firstName[0] || "U").toUpperCase();

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menu, setMenu] = useState(null); // "notifications" | "profile" | null
  const [seenCount, setSeenCount] = useState(() =>
    Number(sessionStorage.getItem("lifesync_seen_notifications") || 0)
  );

  const searchRef = useRef(null);
  const wrapperRef = useRef(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_ITEMS.slice(0, 7);
    return SEARCH_ITEMS.filter(
      (item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
    );
  }, [query]);

  const unread = Math.max(0, notifications.length - seenCount);

  // Ctrl/⌘ + K focuses search; Escape closes popovers
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenu(null);
        searchRef.current?.blur();
      }
    };
    const onClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setSearchOpen(false);
        setMenu(null);
      }
    };
    // Other components can open the search palette with this event
    const onOpenSearch = () => {
      searchRef.current?.focus();
      setSearchOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("lifesync_open_search", onOpenSearch);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("lifesync_open_search", onOpenSearch);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const go = (path) => {
    setSearchOpen(false);
    setMenu(null);
    setQuery("");
    if (path !== location.pathname) navigate(path);
  };

  const onSearchKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      go(results[activeIndex].path);
    }
  };

  const toggleNotifications = () => {
    setMenu((m) => (m === "notifications" ? null : "notifications"));
    setSeenCount(notifications.length);
    sessionStorage.setItem("lifesync_seen_notifications", String(notifications.length));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <header
      ref={wrapperRef}
      className="sticky top-0 z-30 flex h-[68px] items-center gap-3 border-b border-white/[0.06] bg-[#060a1c]/70 px-4 backdrop-blur-xl sm:px-6"
    >
      {/* Mobile menu */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="rounded-xl p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Title */}
      <div className="flex min-w-0 items-center gap-2.5">
        {TitleIcon && (
          <span className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-blue-500/25 to-violet-500/25 sm:flex">
            <TitleIcon className="h-[18px] w-[18px] text-sky-300" />
          </span>
        )}
        <h1 className="truncate text-base font-bold text-white sm:text-lg">{title}</h1>
      </div>

      {/* Search */}
      <div className="relative mx-auto hidden w-full max-w-md md:block">
        <div
          className={`flex items-center gap-2 rounded-2xl border bg-white/[0.04] px-3.5 py-2 transition ${
            searchOpen
              ? "border-cyan-400/40 shadow-[0_0_0_4px_rgba(34,211,238,0.08)]"
              : "border-white/10 hover:border-white/20"
          }`}
        >
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={onSearchKey}
            placeholder="Search chats, notes, tools..."
            aria-label="Search LifeSync"
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="hidden shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 lg:flex">
            Ctrl <span className="text-slate-500">K</span>
          </kbd>
        </div>

        {searchOpen && (
          <div className="ls-pop absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-2xl border border-white/10 bg-[#0b1028]/95 p-1.5 shadow-2xl backdrop-blur-2xl">
            {results.length === 0 ? (
              <p className="px-3 py-4 text-center text-sm text-slate-400">No matches for “{query}”.</p>
            ) : (
              results.map(({ label, icon: Icon, path, hint }, i) => (
                <button
                  key={`${label}-${i}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => go(path)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${
                    i === activeIndex ? "bg-white/[0.08] text-white" : "text-slate-300"
                  }`}
                >
                  <Icon className="h-4 w-4 text-cyan-300" />
                  <span className="font-medium">{label}</span>
                  <span className="ml-auto truncate text-xs text-slate-500">{hint}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-3 md:ml-0">
        {/* Notifications */}
        <div className="relative">
          <Magnetic strength={0.25} maxDistance={6} radius={60}>
            <button
              type="button"
              onClick={toggleNotifications}
              aria-label="Notifications"
              className="relative rounded-xl p-2.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 ring-2 ring-[#060a1c]" />
              )}
            </button>
          </Magnetic>

          {menu === "notifications" && (
            <div className="ls-pop absolute right-0 top-[calc(100%+8px)] w-80 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1028]/95 shadow-2xl backdrop-blur-2xl">
              <div className="border-b border-white/[0.06] px-4 py-3">
                <p className="text-sm font-bold text-white">Notifications</p>
              </div>
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="mx-auto h-6 w-6 text-slate-600" />
                  <p className="mt-2 text-sm text-slate-400">You're all caught up.</p>
                </div>
              ) : (
                <ul className="max-h-72 overflow-y-auto p-1.5">
                  {notifications.slice(0, 6).map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => go(n.path || "/dashboard")}
                        className="w-full rounded-xl px-3 py-2 text-left transition hover:bg-white/[0.06]"
                      >
                        <p className="truncate text-sm text-slate-200">{n.title}</p>
                        <p className="text-xs text-slate-500">{n.time}</p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenu((m) => (m === "profile" ? null : "profile"))}
            aria-haspopup="menu"
            aria-expanded={menu === "profile"}
            className="flex items-center gap-2.5 rounded-2xl py-1 pl-1 pr-2 transition hover:bg-white/[0.06] sm:pl-3"
          >
            <span className="hidden text-sm text-slate-300 sm:inline">
              Welcome, <span className="font-semibold text-white">{firstName}</span> 👋
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-sm font-bold text-white shadow-[0_0_16px_rgba(56,189,248,0.45)]">
              {initial}
            </span>
            <ChevronDown className={`h-4 w-4 text-slate-400 transition ${menu === "profile" ? "rotate-180" : ""}`} />
          </button>

          {menu === "profile" && (
            <div
              role="menu"
              className="ls-pop absolute right-0 top-[calc(100%+8px)] w-60 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1028]/95 p-1.5 shadow-2xl backdrop-blur-2xl"
            >
              <div className="px-3 py-2.5">
                <p className="truncate text-sm font-bold text-white">{user.name || "LifeSync User"}</p>
                <p className="truncate text-xs text-slate-400">{user.email || "Not signed in"}</p>
              </div>
              <div className="my-1 h-px bg-white/[0.06]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => go("/profile")}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
              >
                <User className="h-4 w-4" /> My Profile
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-400 transition hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
