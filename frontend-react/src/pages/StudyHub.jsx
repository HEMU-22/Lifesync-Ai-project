import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2,
  Cpu,
  Database,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Compass,
  BookOpen,
  HelpCircle,
  Calendar,
  FileText,
  Lightbulb,
  Check,
  RotateCcw,
  Copy,
  Clock,
  Layers,
  ChevronRight,
  AlertCircle,
  CheckSquare,
} from "lucide-react";
import API from "../services/api";
import { ThinkingOrb } from "thinking-orbs";
import Magnetic from "../components/Magnetic";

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

  // Active workspace tab
  const [activeTab, setActiveTab] = useState("tracks"); // tracks | mcqs | planner | explainer | summarizer

  // 1. MCQ Generator State
  const [mcqTopic, setMcqTopic] = useState("Data Structures & Algorithms");
  const [mcqLoading, setMcqLoading] = useState(false);
  const [mcqList, setMcqList] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [mcqError, setMcqError] = useState("");

  // 2. Study Planner State
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split("T")[0];
  });
  const [planSubjects, setPlanSubjects] = useState("Operating Systems, Database Systems, Computer Networks");
  const [studyHours, setStudyHours] = useState(3);
  const [planLoading, setPlanLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState("");
  const [planSaved, setPlanSaved] = useState(false);

  // 3. Concept Explainer State
  const [conceptQuery, setConceptQuery] = useState("Attention Mechanism in Transformers");
  const [conceptDifficulty, setConceptDifficulty] = useState("intermediate");
  const [conceptLoading, setConceptLoading] = useState(false);
  const [conceptResult, setConceptResult] = useState("");

  // 4. Notes Summarizer State
  const [notesInput, setNotesInput] = useState("");
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesSummary, setNotesSummary] = useState("");
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Handlers
  const handleGenerateMCQs = async () => {
    if (!mcqTopic.trim()) return;
    try {
      setMcqLoading(true);
      setMcqError("");
      setSelectedAnswers({});
      const res = await API.post("/ai/study-assist", {
        action: "generate-mcqs",
        topic: mcqTopic.trim(),
      });
      if (res.data?.success && Array.isArray(res.data?.questions)) {
        setMcqList(res.data.questions);
      } else if (res.data?.rawReply) {
        setMcqError("MCQs generated in text format. Check Chat for details.");
      } else {
        setMcqError("Could not generate questions. Please try another topic.");
      }
    } catch (err) {
      console.error(err);
      setMcqError("AI Quiz generator request failed. Check network.");
    } finally {
      setMcqLoading(false);
    }
  };

  const handleSelectOption = (qId, optionPrefix) => {
    if (selectedAnswers[qId]) return; // already answered
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionPrefix }));
  };

  const handleGeneratePlan = async () => {
    try {
      setPlanLoading(true);
      setPlanSaved(false);
      const res = await API.post("/ai/study-assist", {
        action: "generate-study-plan",
        examDate,
        subjects: planSubjects.split(",").map((s) => s.trim()).filter(Boolean),
        hoursPerDay: studyHours,
      });
      if (res.data?.success) {
        setGeneratedPlan(res.data.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPlanLoading(false);
    }
  };

  const handleSavePlanToNotes = async () => {
    if (!generatedPlan) return;
    try {
      await API.post("/notes", {
        title: `Exam Revision Plan (${examDate})`,
        content: generatedPlan,
        category: "Study Plan",
        pinned: true,
        tags: ["StudyPlan", "ExamPrep"],
      });
      setPlanSaved(true);
    } catch (err) {
      console.error("Save note error:", err);
      alert("Failed to save plan. Please ensure you are logged in.");
    }
  };

  const handleExplainConcept = async () => {
    if (!conceptQuery.trim()) return;
    try {
      setConceptLoading(true);
      const res = await API.post("/ai/study-assist", {
        action: "explain-concept",
        topic: conceptQuery.trim(),
        difficulty: conceptDifficulty,
      });
      if (res.data?.success) {
        setConceptResult(res.data.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setConceptLoading(false);
    }
  };

  const handleSummarizeNotes = async () => {
    if (!notesInput.trim()) return;
    try {
      setNotesLoading(true);
      const res = await API.post("/ai/study-assist", {
        action: "summarize-notes",
        notes: notesInput.trim(),
      });
      if (res.data?.success) {
        setNotesSummary(res.data.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setNotesLoading(false);
    }
  };

  const handleLaunchChatWithPrompt = (prompt) => {
    try {
      localStorage.setItem("lifesync_pending_chat_prompt", prompt);
    } catch {}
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
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-blue-400/30 bg-blue-950/40 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-300">
                AI Workspace v4
              </span>
              <span className="rounded-full border border-violet-400/30 bg-violet-950/40 px-3 py-0.5 text-xs font-bold text-violet-300">
                Smart Study Assistant
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
              Study <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">Hub</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Interactive practice MCQs, exam revision scheduling, and concept explanations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/notes")}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              📝 Cloud Notes
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              ← Dashboard
            </button>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {[
            { id: "tracks", label: "Subject Roadmaps", icon: Compass },
            { id: "mcqs", label: "AI Practice MCQs", icon: HelpCircle },
            { id: "planner", label: "Exam Revision Planner", icon: Calendar },
            { id: "explainer", label: "Concept Explainer", icon: Lightbulb },
            { id: "summarizer", label: "Notes Summarizer", icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                    : "bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-slate-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── TAB 1: SUBJECT ROADMAPS ── */}
        {activeTab === "tracks" && (
          <div className="mt-8">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white">Curated Academic Roadmaps</h2>
              <p className="mt-1 text-xs text-slate-400">
                Launch interactive study sessions or deep dives into foundational CS disciplines.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {TRACKS.map((track) => {
                const Icon = track.icon;
                return (
                  <div
                    key={track.id}
                    className={`rounded-3xl border ${track.border} bg-gradient-to-br ${track.gradient} p-6 backdrop-blur-xl flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          <Icon className="h-3 w-3" /> {track.badge}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-black text-white">{track.title}</h3>
                      <div className="mt-4 space-y-2">
                        {track.topics.map((top, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                            <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                            <span>{top}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                      <button
                        onClick={() => handleLaunchChatWithPrompt(track.prompt)}
                        className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-slate-200 active:scale-95"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-purple-600" /> Start AI Study Session
                      </button>
                      <button
                        onClick={() => {
                          setMcqTopic(track.title);
                          setActiveTab("mcqs");
                        }}
                        className="text-xs text-cyan-400 hover:underline"
                      >
                        Practice MCQs →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TAB 2: AI PRACTICE MCQS ── */}
        {activeTab === "mcqs" && (
          <div className="mt-8 max-w-4xl">
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                <HelpCircle className="h-4 w-4" /> AI Examination Question Bank
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-white">Generate High-Yield Practice Questions</h2>
              <p className="mt-1 text-xs text-slate-400">
                Enter any subject or syllabus topic to receive 5 targeted multiple choice questions with detailed rationale.
              </p>

              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={mcqTopic}
                  onChange={(e) => setMcqTopic(e.target.value)}
                  placeholder="e.g. Binary Search Trees, Paging in OS, Normalization in SQL"
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={handleGenerateMCQs}
                  disabled={mcqLoading || !mcqTopic.trim()}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg disabled:opacity-50 transition active:scale-95 flex items-center justify-center gap-2"
                >
                  {mcqLoading ? (
                    <>
                      <ThinkingOrb state="searching" size={20} theme="light" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Generate 5 MCQs</span>
                    </>
                  )}
                </button>
              </div>

              {mcqError && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{mcqError}</span>
                </div>
              )}
            </div>

            {/* Generated MCQs Display */}
            {mcqList.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between px-2">
                  <span className="text-sm font-bold text-slate-300">
                    Practice Test: {mcqTopic}
                  </span>
                  <span className="text-xs text-slate-500">
                    {Object.keys(selectedAnswers).length} / {mcqList.length} Answered
                  </span>
                </div>

                {mcqList.map((item, idx) => {
                  const userChoice = selectedAnswers[item.id || idx];
                  const hasAnswered = Boolean(userChoice);
                  return (
                    <div
                      key={item.id || idx}
                      className="rounded-2xl border border-white/10 bg-slate-900/50 p-5 backdrop-blur-md"
                    >
                      <p className="font-semibold text-white text-sm sm:text-base">
                        <span className="text-cyan-400 mr-2 font-mono">Q{idx + 1}.</span>
                        {item.question}
                      </p>

                      <div className="mt-3.5 space-y-2">
                        {item.options.map((opt, optIdx) => {
                          const optKey = opt.slice(0, 1).toUpperCase();
                          const isCorrect = optKey === String(item.correctAnswer).trim().toUpperCase();
                          const isSelected = userChoice === optKey;

                          let btnStyle = "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700";
                          if (hasAnswered) {
                            if (isCorrect) {
                              btnStyle = "border-emerald-500/60 bg-emerald-500/15 text-emerald-300";
                            } else if (isSelected && !isCorrect) {
                              btnStyle = "border-red-500/60 bg-red-500/15 text-red-300";
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleSelectOption(item.id || idx, optKey)}
                              className={`w-full text-left rounded-xl border p-3 text-xs sm:text-sm font-medium transition flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {hasAnswered && isCorrect && (
                                <Check className="h-4 w-4 text-emerald-400 shrink-0 ml-2" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {hasAnswered && (
                        <div className="mt-3.5 rounded-xl border border-cyan-400/20 bg-cyan-950/20 p-3 text-xs text-slate-300 leading-relaxed">
                          <span className="font-bold text-cyan-300 mr-1">Explanation:</span>
                          {item.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: EXAM REVISION PLANNER ── */}
        {activeTab === "planner" && (
          <div className="mt-8 max-w-4xl">
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                <Calendar className="h-4 w-4" /> Spaced Repetition Timetable Generator
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-white">Create Exam Revision Plan</h2>
              <p className="mt-1 text-xs text-slate-400">
                Enter your subjects and target exam date to create a day-by-day active recall study plan.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Subjects for this Exam Session
                  </label>
                  <input
                    type="text"
                    value={planSubjects}
                    onChange={(e) => setPlanSubjects(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Exam Target Date
                  </label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Daily Budget:</span>
                  <select
                    value={studyHours}
                    onChange={(e) => setStudyHours(Number(e.target.value))}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                  >
                    <option value={2}>2 Hours / day</option>
                    <option value={3}>3 Hours / day</option>
                    <option value={4}>4 Hours / day</option>
                    <option value={6}>6 Hours / day (Intensive)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleGeneratePlan}
                  disabled={planLoading}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2 text-xs sm:text-sm font-bold text-white shadow-lg disabled:opacity-50"
                >
                  {planLoading ? "Generating Schedule..." : "Generate AI Plan"}
                </button>
              </div>
            </div>

            {/* Generated Plan Output */}
            {generatedPlan && (
              <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-5 w-5 text-emerald-400" />
                    <span className="font-bold text-white text-base">Your Customized Revision Plan</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSavePlanToNotes}
                    disabled={planSaved}
                    className="rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 transition flex items-center gap-1.5"
                  >
                    {planSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Saved to Cloud Notes</span>
                      </>
                    ) : (
                      <>
                        <FileText className="h-3.5 w-3.5" />
                        <span>Save to My Notes</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="prose prose-invert max-w-none text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-slate-300 font-sans">
                  {generatedPlan}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 4: CONCEPT EXPLAINER ── */}
        {activeTab === "explainer" && (
          <div className="mt-8 max-w-4xl">
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider">
                <Lightbulb className="h-4 w-4" /> 4-Part Pedagogical Breakdown
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-white">Explain Difficult Concept Simply</h2>
              <p className="mt-1 text-xs text-slate-400">
                Get an intuitive everyday analogy, core technical math, code walkthrough, and exam pitfalls.
              </p>

              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={conceptQuery}
                  onChange={(e) => setConceptQuery(e.target.value)}
                  placeholder="e.g. Backpropagation, Virtual Memory, CAP Theorem, Dijkstra Algorithm"
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-rose-400"
                />
                <select
                  value={conceptDifficulty}
                  onChange={(e) => setConceptDifficulty(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  <option value="beginner">Beginner (1st Year)</option>
                  <option value="intermediate">Intermediate (Core)</option>
                  <option value="advanced">Advanced (Industry/Grad)</option>
                </select>
                <button
                  type="button"
                  onClick={handleExplainConcept}
                  disabled={conceptLoading || !conceptQuery.trim()}
                  className="rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg disabled:opacity-50 transition active:scale-95"
                >
                  {conceptLoading ? "Explaining..." : "Explain"}
                </button>
              </div>
            </div>

            {conceptResult && (
              <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
                <div className="prose prose-invert max-w-none text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-slate-200">
                  {conceptResult}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 5: NOTES SUMMARIZER ── */}
        {activeTab === "summarizer" && (
          <div className="mt-8 max-w-4xl">
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <FileText className="h-4 w-4" /> AI Document & Note Digest
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-white">Summarize Study Notes & Lecture Materials</h2>
              <p className="mt-1 text-xs text-slate-400">
                Paste raw lecture notes, chapter text, or syllabus points to extract formulas and revision flashcards.
              </p>

              <div className="mt-5">
                <textarea
                  rows={6}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Paste your lecture notes, textbook paragraphs, or slides text here..."
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400"
                />
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleSummarizeNotes}
                  disabled={notesLoading || !notesInput.trim()}
                  className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg disabled:opacity-50"
                >
                  {notesLoading ? "Synthesizing Notes..." : "Generate Revision Pack"}
                </button>
              </div>
            </div>

            {notesSummary && (
              <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                  <span className="font-bold text-amber-400 text-xs uppercase tracking-wider">
                    Executive Study Revision Pack
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(notesSummary);
                      setCopiedSummary(true);
                      setTimeout(() => setCopiedSummary(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
                  >
                    {copiedSummary ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedSummary ? "Copied" : "Copy Pack"}</span>
                  </button>
                </div>
                <div className="prose prose-invert max-w-none text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-slate-300">
                  {notesSummary}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
