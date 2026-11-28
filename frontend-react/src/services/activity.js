// ======================================================
// LIFESYNC ACTIVITY TRACKER
// ------------------------------------------------------
// Lightweight, local-only record of real user actions
// (chat messages sent, PDFs analysed). Used by the
// Dashboard for statistics and "Recent Activity".
// Nothing here is fabricated: if the user has not done
// anything yet, the lists are simply empty.
// ======================================================

const STORAGE_KEY = "lifesync_activity";
const MAX_ITEMS = 200;
export const ACTIVITY_EVENT = "lifesync_activity_updated";

const getUserKey = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return user?.id || user?._id || user?.email || "guest";
  } catch {
    return "guest";
  }
};

const readAll = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

/** Returns this user's activity, newest first. */
export const getActivities = () => {
  const list = readAll()[getUserKey()];
  return Array.isArray(list) ? list : [];
};

/**
 * Record an activity.
 * @param {"chat"|"document"} type
 * @param {string} title  short human-readable label
 * @param {string} path   route to open when clicked
 */
export const logActivity = (type, title, path = "/chat") => {
  try {
    const all = readAll();
    const key = getUserKey();
    const list = Array.isArray(all[key]) ? all[key] : [];

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      title: String(title || "").trim().slice(0, 90) || "Untitled",
      path,
      timestamp: Date.now(),
    };

    all[key] = [entry, ...list].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(ACTIVITY_EVENT));
  } catch (error) {
    console.warn("Activity log failed:", error);
  }
};

/** "just now", "5 min ago", "2 hours ago", "3 days ago" */
export const timeAgo = (timestamp) => {
  const seconds = Math.floor((Date.now() - Number(timestamp)) / 1000);
  if (!Number.isFinite(seconds) || seconds < 45) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(Number(timestamp)).toLocaleDateString();
};

