import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Code2,
  Cpu,
  Database,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Compass,
} from "lucide-react";

const TRACKS = [
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    icon: Code2,
    gradient: "from-blue-500/20 via-cyan-600/10 to-indigo-900/20",
    border: "border-blue-500/30",
    badge: "Core Engineering",
    topics: [
      "Arrays, Linked Lists, Stacks & Queues",
      "Trees & Graph Traversal (DFS/BFS)",
      "Dynamic Programming & Memoization",
      "Sorting & Binary Search Paradigms",
    ],
    prompt: "Give me 5 essential DSA interview practice problems on Dynamic Programming with step-by-step logic.",
  },
  {
    id: "ai-ml",
    title: "Artificial Intelligence & ML",
    icon: Cpu,
    gradient: "from-purple-500/20 via-violet-600/10 to-indigo-900/20",
    border: "border-purple-500/30",
    badge: "Specialization",
    topics: [
      "Supervised vs Unsupervised Learning",
      "Neural Networks & Deep Backpropagation",
      "Transformers & LLM Prompt Engineering",
      "Convolutional Networks for Computer Vision",
    ],
    prompt: "Explain how attention mechanisms in Transformers work simply with an intuitive analogy and Python code.",
  },
  {
    id: "web",
    title: "Full-Stack Web Development",
    icon: Compass,
    gradient: "from-emerald-500/20 via-teal-600/10 to-slate-900/20",
    border: "border-emerald-500/30",
    badge: "Practical Skills",
    topics: [
      "React 19 & Modern State Management",
      "RESTful API & Express Architecture",
      "JWT Authentication & RBAC Security",
      "Tailwind CSS & Mobile-First Design",
    ],
    prompt: "How do I secure an Express REST API using JWT tokens and role-based access middleware? Provide complete code.",
  },
  {
    id: "dbms",
    title: "Database Management Systems",
    icon: Database,
    gradient: "from-amber-500/20 via-orange-600/10 to-slate-900/20",
    border: "border-amber-500/30",
    badge: "Foundations",
    topics: [
      "ACID Properties & Transaction Isolation",
      "SQL Indexing & Query Optimization",
      "MongoDB Schema Design & Aggregation",
      "Database Normalization (1NF to BCNF)",
    ],
    prompt: "Explain database indexing, B-Trees vs Hash Indexes, and when to avoid indexing a column.",
  },
];

export default function StudyHub() {
  const navigate = useNavigate();

  const handleLaunchChatWithPrompt = (prompt) => {
    // Store quick prompt for Chat page
    try {
      localStorage.setItem("lifesync_pending_chat_prompt", prompt);
    } catch {
      // ignore
    }
    navigate("/chat");
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-cyan-500/30">
      {/* Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/3 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[150px]" />
        <div className="absolute top-[40%] right-[-100px] h-[550px] w-[550px] rounded-full bg-violet-600/10 blur-[160px]" />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-5 py-8 md:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-white/5 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="rounded-full border border-blue-400/30 bg-blue-950/40 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-300">
              Academic Hub
            </span>
            <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
              Study <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">Hub</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Curated subject roadmaps, exam preparation prompts, and deep learning resources.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/notes")}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              📝 Open My Notes
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>

        {/* Quick Tools Banner */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div
            onClick={() => navigate("/chat")}
            className="group cursor-pointer rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-cyan-400/50 hover:bg-white/[0.06]"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">🤖</span>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-cyan-400 transition" />
            </div>
            <h3 className="mt-3 text-base font-bold text-white group-hover:text-cyan-300">
              AI Code & Concept Tutor
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Instant code debugging, algorithmic explanations, and viva prep.
            </p>
          </div>

          <div
            onClick={() => navigate("/chat")}
            className="group cursor-pointer rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-blue-400/50 hover:bg-white/[0.06]"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">📄</span>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-blue-400 transition" />
            </div>
            <h3 className="mt-3 text-base font-bold text-white group-hover:text-blue-300">
              PDF Exam Summarizer
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Upload textbook chapters and lecture slides to extract key question banks.
            </p>
          </div>

          <div
            onClick={() => navigate("/notes")}
            className="group cursor-pointer rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-purple-400/50 hover:bg-white/[0.06]"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">📝</span>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-purple-400 transition" />
            </div>
            <h3 className="mt-3 text-base font-bold text-white group-hover:text-purple-300">
              Cloud Notebook
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Pin and search through your persistent lecture notes and formulas.
            </p>
          </div>
        </div>

        {/* Subject Roadmaps */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-white">
            Curated Academic Roadmaps
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Click any subject to launch an interactive AI study session with pre-tailored prompts.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {TRACKS.map((track) => {
              const Icon = track.icon;
              return (
                <div
                  key={track.id}
                  className={`rounded-3xl border ${track.border} bg-gradient-to-br ${track.gradient} p-6 backdrop-blur-xl`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      <Icon className="h-3 w-3" /> {track.badge}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-black text-white">
                    {track.title}
                  </h3>

                  <div className="mt-4 space-y-2">
                    {track.topics.map((top, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                        <span>{top}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                    <button
                      onClick={() => handleLaunchChatWithPrompt(track.prompt)}
                      className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-slate-200 active:scale-95"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-purple-600" /> Start AI Study Session
                    </button>
                    <span className="text-[11px] text-slate-400 font-medium">Groq Accelerated</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
