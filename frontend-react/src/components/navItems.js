import {
  BookOpenCheck,
  CloudSun,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  NotebookPen,
  Sprout,
} from "lucide-react";

// Shared navigation config (used by Sidebar and Navbar search)
export const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard", tint: "text-sky-300" },
  { label: "AI Chat", icon: MessageSquareText, path: "/chat", tint: "text-cyan-300" },
  { label: "Campus", icon: GraduationCap, path: "/campus", tint: "text-violet-300" },
  { label: "Farm Assist", icon: Sprout, path: "/farm-assist", tint: "text-emerald-300" },
  { label: "Weather", icon: CloudSun, path: "/weather", tint: "text-amber-300" },
  { label: "Study Hub", icon: BookOpenCheck, path: "/study-hub", tint: "text-pink-300" },
  { label: "Notes", icon: NotebookPen, path: "/notes", tint: "text-orange-300" },
];
