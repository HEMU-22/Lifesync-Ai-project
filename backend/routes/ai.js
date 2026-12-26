const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/authMiddleware");
const Attendance = require("../models/Attendance");
const Note = require("../models/Note");
const CourseRegistration = require("../models/CourseRegistration");
const User = require("../models/User");

let groq = null;
const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
if (process.env.GROQ_API_KEY) {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

// Helper to safely extract user from Authorization header if present
function extractUserFromHeader(req) {
  try {
    let authHeader = req.header("Authorization") || "";
    if (authHeader.startsWith("Bearer ")) authHeader = authHeader.slice(7).trim();
    if (!authHeader) return null;
    return jwt.verify(authHeader, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// ======================================================
// 1. SMART STUDY ASSISTANT
// POST /api/ai/study-assist
// ======================================================
router.post("/study-assist", async (req, res) => {
  try {
    if (!groq) {
      return res.status(500).json({ success: false, error: "Groq AI is not configured." });
    }

    const { action, topic, notes, examDate, subjects, hoursPerDay, difficulty } = req.body;

    if (!action) {
      return res.status(400).json({ success: false, error: "Action is required." });
    }

    let prompt = "";
    let systemPrompt = "You are LifeSync AI's Senior Academic Tutor. Answer with precision, structured clarity, and zero fabricated claims.";

    if (action === "generate-mcqs") {
      const targetTopic = topic || "Computer Science Core Fundamentals";
      prompt = `Generate 5 high-yield multiple choice questions (MCQs) for university exam preparation on: "${targetTopic}".
${notes ? `Use these student notes as source context:\n${notes.slice(0, 4000)}` : ""}

Return strictly a valid JSON array matching this format (no markdown code fences, no extra text):
[
  {
    "id": 1,
    "question": "Question text here?",
    "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
    "correctAnswer": "A",
    "explanation": "Clear explanation why A is correct and why other options are incorrect."
  }
]`;
    } else if (action === "explain-concept") {
      const targetTopic = topic || "Attention Mechanism in Transformers";
      prompt = `Explain the concept: "${targetTopic}" for a student at ${difficulty || "intermediate"} level.
Structure your response clearly with:
1. **Intuitive 1-Minute Analogy** (relatable everyday comparison)
2. **Core Technical Principle** (accurate mechanism and math/logic)
3. **Step-by-Step Code Walkthrough** (concise Python/JavaScript example)
4. **Common Exam & Interview Pitfall** (what students frequently misunderstand)`;
    } else if (action === "generate-study-plan") {
      const today = new Date();
      const exam = examDate ? new Date(examDate) : new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
      const diffTime = Math.max(1, Math.ceil((exam - today) / (1000 * 60 * 60 * 24)));
      const subList = Array.isArray(subjects) && subjects.length > 0 ? subjects.join(", ") : "Operating Systems, DBMS, Algorithms";

      prompt = `Create a realistic ${diffTime}-day academic study and revision plan.
- Subjects: ${subList}
- Daily Study Budget: ${hoursPerDay || 3} hours/day
- Days Remaining until exam: ${diffTime} days

Rules:
1. Include active recall and spaced repetition milestones.
2. Reserve the last 2 days for full-length mock papers and formula memorization.
3. Structure with realistic daily blocks: Morning Concept Block, Afternoon Problem Solving, Evening Quick Recall.`;
    } else if (action === "summarize-notes") {
      if (!notes || !notes.trim()) {
        return res.status(400).json({ success: false, error: "Notes content is required to summarize." });
      }
      prompt = `Read these student study notes carefully:
"""
${notes.slice(0, 15000)}
"""

Provide an executive study revision pack:
1. **Core Thesis & Key Takeaways** (bullet points)
2. **Essential Formulas & Definitions** (clean LaTeX or monospace where applicable)
3. **High-Probability Exam Questions** (3-5 predicted questions)
4. **Flashcard Summary** (5 quick Q&A pairs for active recall)`;
    } else {
      return res.status(400).json({ success: false, error: `Unknown action: ${action}` });
    }

    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
      max_tokens: 3000,
    });

    const reply = completion?.choices?.[0]?.message?.content || "";

    if (action === "generate-mcqs") {
      try {
        const cleaned = reply.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        return res.json({ success: true, action, questions: parsed });
      } catch (parseErr) {
        // Fallback to text if JSON parse failed
        return res.json({ success: true, action, rawReply: reply });
      }
    }

    return res.json({
      success: true,
      action,
      result: reply,
    });
  } catch (err) {
    console.error("Study assist error:", err);
    res.status(500).json({ success: false, error: err.message || "Study assistant failed." });
  }
});

// ======================================================
// 2. PERSONAL AI INSIGHTS
// GET /api/ai/insights
// ======================================================
router.get("/insights", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("name studentId role branch year").lean();
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const studentId = user.studentId || "23CSE001";
    const insights = [];

    // 1. Attendance Verified Insights
    const records = await Attendance.find({
      $or: [{ studentId }, { studentId: String(user._id) }],
    }).lean();

    if (records.length > 0) {
      const total = records.length;
      const present = records.filter((r) => String(r.status).toLowerCase() === "present").length;
      const pct = Math.round((present / total) * 100);

      if (pct < 75) {
        // Calculate needed present classes: (present + x) / (total + x) >= 0.75 => x >= 3*total - 4*present
        const needed = Math.max(1, 3 * total - 4 * present);
        insights.push({
          id: "att-warning",
          category: "attendance",
          severity: "warning",
          title: "Attendance Warning",
          message: `Your verified attendance is currently ${pct}%, which is below the mandatory 75% exam eligibility threshold. You must attend the next ${needed} classes without absence to achieve 75%.`,
          actionLabel: "View Attendance",
          actionUrl: "/campus",
        });
      } else {
        insights.push({
          id: "att-good",
          category: "attendance",
          severity: "positive",
          title: "Attendance in Safe Zone",
          message: `Your attendance is ${pct}% (${present}/${total} classes), comfortably above the 75% minimum for university examinations.`,
          actionLabel: "View Breakdown",
          actionUrl: "/campus",
        });
      }
    }

    // 2. Study Activity Insight
    const notesCount = await Note.countDocuments({ userId: user._id });
    if (notesCount > 0) {
      insights.push({
        id: "notes-insight",
        category: "academic",
        severity: "info",
        title: "Active Study Notes",
        message: `You have ${notesCount} saved study note${notesCount > 1 ? "s" : ""}. Use the AI Quiz Generator in Study Hub to test yourself on your notes before term tests.`,
        actionLabel: "Open Study Hub",
        actionUrl: "/study-hub",
      });
    } else {
      insights.push({
        id: "notes-empty",
        category: "academic",
        severity: "info",
        title: "Start Your Digital Notebook",
        message: "No study notes created yet. Create concise summaries or formulas in Cloud Notes for easy revision.",
        actionLabel: "Create Note",
        actionUrl: "/notes",
      });
    }

    // 3. Farming Advisory Insight (Agricultural module)
    insights.push({
      id: "farm-advisory",
      category: "farm",
      severity: "neutral",
      title: "Crop Health & Weather Alert",
      message: "Monsoon and high relative humidity increase fungal leaf spot susceptibility in solanaceous vegetables (Tomato, Chilli). Check leaves for circular lesions.",
      actionLabel: "Diagnose Crops",
      actionUrl: "/farm-assist",
    });

    res.json({
      success: true,
      insights,
    });
  } catch (err) {
    console.error("AI insights error:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate insights." });
  }
});

// ======================================================
// 3. AI TASK AUTOMATION
// POST /api/ai/automate
// ======================================================
router.post("/automate", authMiddleware, async (req, res) => {
  try {
    if (!groq) {
      return res.status(500).json({ success: false, error: "Groq AI is not configured." });
    }

    const { taskType, parameters, confirmSave } = req.body;

    if (!taskType) {
      return res.status(400).json({ success: false, error: "Task type is required." });
    }

    if (taskType === "create-revision-plan") {
      const subject = parameters?.subject || "Core Computer Science";
      const days = parameters?.days || 7;

      const completion = await groq.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          {
            role: "system",
            content: "You are an automated academic planner. Create structured, realistic daily study tasks.",
          },
          {
            role: "user",
            content: `Generate a structured ${days}-day revision timetable for "${subject}". Format as markdown with actionable checkboxes: [ ] Day 1: Task...`,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const planContent = completion?.choices?.[0]?.message?.content || "";

      // If user confirmed saving as a persistent Note
      if (confirmSave) {
        const savedNote = await Note.create({
          userId: req.user.id,
          title: `Automated ${days}-Day Study Plan: ${subject}`,
          content: planContent,
          category: "Study Plan",
          pinned: true,
          tags: ["StudyPlan", "AI-Generated", subject],
        });

        return res.json({
          success: true,
          message: "Study plan created and saved to your Notes!",
          note: savedNote,
        });
      }

      return res.json({
        success: true,
        preview: planContent,
        requiresConfirmation: true,
        message: "Revision plan generated. Confirm to save to your Cloud Notes.",
      });
    }

    if (taskType === "farm-checklist") {
      const crop = parameters?.crop || "Tomato";
      const season = parameters?.season || "Current Season";

      const completion = await groq.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          {
            role: "system",
            content: "You are an expert agronomist preparing practical weekly farm management checklists.",
          },
          {
            role: "user",
            content: `Prepare an actionable 7-step weekly crop care checklist for "${crop}" during ${season}. Include soil aeration, organic prophylactic spray, and irrigation check.`,
          },
        ],
        temperature: 0.3,
        max_tokens: 1500,
      });

      const checklist = completion?.choices?.[0]?.message?.content || "";
      return res.json({
        success: true,
        preview: checklist,
      });
    }

    return res.status(400).json({ success: false, error: `Unsupported task automation: ${taskType}` });
  } catch (err) {
    console.error("AI automation error:", err);
    res.status(500).json({ success: false, error: err.message || "Automation task failed." });
  }
});

module.exports = router;
