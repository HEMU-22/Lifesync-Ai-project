import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Pin,
  Search,
  Check,
  RefreshCw,
  FolderOpen,
} from "lucide-react";
import API from "../services/api";

const CATEGORIES = ["All", "Academics", "Programming", "Farming", "General"];

export default function Notes() {
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Academics");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Fetch Notes from API
  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await API.get("/notes");
      if (res.data?.success && Array.isArray(res.data.notes)) {
        setNotes(res.data.notes);
        localStorage.setItem("lifesync_cached_notes", JSON.stringify(res.data.notes));
      }
    } catch (err) {
      console.warn("Could not fetch remote notes, loading cache:", err);
      const cached = localStorage.getItem("lifesync_cached_notes");
      if (cached) {
        try {
          setNotes(JSON.parse(cached));
        } catch {
          // ignore
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;

    try {
      setSaving(true);
      const newNotePayload = {
        title: title.trim() || "Untitled Note",
        content: content.trim(),
        category,
        pinned: false,
      };

      const res = await API.post("/notes", newNotePayload);
      if (res.data?.success && res.data.note) {
        const updated = [res.data.note, ...notes];
        setNotes(updated);
        localStorage.setItem("lifesync_cached_notes", JSON.stringify(updated));
      } else {
        // Local offline fallback
        const offlineNote = {
          _id: `local_${Date.now()}`,
          ...newNotePayload,
          createdAt: new Date().toISOString(),
        };
        const updated = [offlineNote, ...notes];
        setNotes(updated);
        localStorage.setItem("lifesync_cached_notes", JSON.stringify(updated));
      }

      setTitle("");
      setContent("");
    } catch (err) {
      console.warn("Failed saving note to backend, keeping locally:", err);
      const offlineNote = {
        _id: `local_${Date.now()}`,
        title: title.trim() || "Untitled Note",
        content: content.trim(),
        category,
        pinned: false,
        createdAt: new Date().toISOString(),
      };
      const updated = [offlineNote, ...notes];
      setNotes(updated);
      localStorage.setItem("lifesync_cached_notes", JSON.stringify(updated));
      setTitle("");
      setContent("");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      const remaining = notes.filter((n) => n._id !== id);
      setNotes(remaining);
      localStorage.setItem("lifesync_cached_notes", JSON.stringify(remaining));

      if (!String(id).startsWith("local_")) {
        await API.delete(`/notes/${id}`);
      }
    } catch (err) {
      console.error("Delete note error:", err);
    }
  };

  const handleTogglePin = async (note) => {
    const updatedPinned = !note.pinned;
    const updated = notes.map((n) =>
      n._id === note._id ? { ...n, pinned: updatedPinned } : n
    );
    setNotes(updated);
    localStorage.setItem("lifesync_cached_notes", JSON.stringify(updated));

    if (!String(note._id).startsWith("local_")) {
      try {
        await API.put(`/notes/${note._id}`, { pinned: updatedPinned });
      } catch (err) {
        console.warn("Pin update error:", err);
      }
    }
  };

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    const matchesCategory =
      selectedCategory === "All" || n.category === selectedCategory;
    const matchesSearch =
      (n.title && n.title.toLowerCase().includes(search.toLowerCase())) ||
      (n.content && n.content.toLowerCase().includes(search.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-cyan-500/30">
      {/* ── Background Glow ────────────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[150px]" />
        <div className="absolute top-[50%] right-[-100px] h-[550px] w-[550px] rounded-full bg-purple-600/10 blur-[160px]" />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-5 py-8 md:px-8">
        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 border-b border-white/5 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="rounded-full border border-cyan-400/30 bg-cyan-950/40 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              Cloud Notes
            </span>
            <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
              Workspace <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Notes</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Persistent study notes, code snippets, and agricultural observations synced to your profile.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>

        {/* ── Add Note & Search Controls ─────────────────────── */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Create Note Column */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleAddNote}
              className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Plus className="h-4 w-4 text-cyan-400" /> Create New Note
              </h2>

              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  placeholder="Note Title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400"
                />

                <textarea
                  placeholder="Write your study notes, code references, or summary here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400"
                />

                <div className="flex items-center justify-between gap-3 pt-2">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-xl border border-white/10 bg-slate-900 p-2.5 text-xs font-semibold text-slate-200 outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    disabled={saving || (!title.trim() && !content.trim())}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_rgba(6,182,212,0.3)] transition hover:brightness-110 active:scale-95 disabled:opacity-50"
                  >
                    {saving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                    Save Note
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Notes List Column */}
          <div className="space-y-5 lg:col-span-7">
            {/* Filter & Search Bar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      selectedCategory === cat
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                        : "bg-white/5 text-slate-400 border border-white/5 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[200px]">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-1.5 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Notes Grid */}
            {loading ? (
              <div className="flex h-48 items-center justify-center text-slate-400">
                <RefreshCw className="h-6 w-6 animate-spin text-cyan-400" />
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-12 text-center">
                <FolderOpen className="h-12 w-12 text-slate-600" />
                <p className="mt-3 text-sm font-bold text-slate-400">No notes found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Create your first note using the form on the left.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <AnimatePresence>
                  {filteredNotes.map((note) => (
                    <motion.div
                      key={note._id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`relative flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition ${
                        note.pinned
                          ? "border-cyan-500/40 bg-gradient-to-br from-cyan-950/30 to-purple-950/20 shadow-[0_0_20px_rgba(6,182,212,0.15)]"
                          : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                            {note.category || "General"}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleTogglePin(note)}
                              title={note.pinned ? "Unpin Note" : "Pin Note"}
                              className={`rounded-lg p-1 transition ${
                                note.pinned
                                  ? "text-cyan-400 hover:text-cyan-300"
                                  : "text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              <Pin className="h-3.5 w-3.5" />
                            </button>

                            <button
                              onClick={() => handleDeleteNote(note._id)}
                              title="Delete Note"
                              className="rounded-lg p-1 text-slate-500 transition hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="mt-2 text-sm font-bold text-white">
                          {note.title}
                        </h3>

                        <p className="mt-2 line-clamp-4 text-xs leading-relaxed text-slate-300 whitespace-pre-line">
                          {note.content}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-white/5 pt-2 text-[10px] text-slate-500 font-mono">
                        {note.createdAt
                          ? new Date(note.createdAt).toLocaleDateString()
                          : "Saved"}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
