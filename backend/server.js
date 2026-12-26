// ======================================================
// LIFESYNC AI - COMPLETE BACKEND SERVER
// ======================================================

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const Groq = require("groq-sdk");
const multer = require("multer");
const pdfParse = require("pdf-parse");

dotenv.config();

const app = express();

// ======================================================
// ROUTES
// ======================================================

const authRoutes = require("./routes/auth");
const attendanceRoutes = require("./routes/attendance");
const studentRoutes = require("./routes/students");
const notesRoutes = require("./routes/notes");
const farmRoutes = require("./routes/farm");
const dashboardRoutes = require("./routes/dashboard");
const aiRoutes = require("./routes/ai");
// ======================================================
// MIDDLEWARE
// ======================================================

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ======================================================
// MONGODB
// ======================================================

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI is missing in .env");
} else {
  mongoose
    .connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    })
    .then(() => {
      console.log("================================");
      console.log("✅ MongoDB Connected");
      console.log("================================");
    })
    .catch((error) => {
      console.error("❌ MongoDB Connection Failed");
      console.error(error.message);
    });
}

// ======================================================
// MONGODB EVENTS
// ======================================================

mongoose.connection.on("connected", () => {
  console.log("🟢 MongoDB connection established");
  if (attendanceRoutes && attendanceRoutes.dropLegacyUniqueIndex) {
    attendanceRoutes.dropLegacyUniqueIndex().catch(() => {});
  }
});

mongoose.connection.on("error", (error) => {
  console.error("🔴 MongoDB error:", error.message);
});

mongoose.connection.on("disconnected", () => {
  console.log("🟡 MongoDB disconnected");
});

// ======================================================
// AUTH ROUTES
// ======================================================

app.use("/api/auth", authRoutes);

// ======================================================
// ATTENDANCE ROUTES
// ======================================================

app.use("/api/attendance", attendanceRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/farm", farmRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ai", aiRoutes);
// ======================================================
// GROQ AI
// ======================================================

let groq = null;

const GROQ_MODEL =
  process.env.GROQ_MODEL || "openai/gpt-oss-20b";

if (process.env.GROQ_API_KEY) {
  groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  console.log("🤖 Groq AI configured");
  console.log("🧠 Model:", GROQ_MODEL);
} else {
  console.warn("⚠️ GROQ_API_KEY is missing");
}

// ======================================================
// CONVERSATION MEMORY
// ======================================================

let conversation = [];

// ======================================================
// PDF UPLOAD
// ======================================================

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");
    if (isPdf) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF documents (.pdf) are allowed."));
    }
  },
});

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const validMimes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];
    const validExts = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = "." + (file.originalname.split(".").pop() || "").toLowerCase();

    if (validMimes.includes(file.mimetype) || validExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Supported image formats are JPG, JPEG, PNG, and WebP."));
    }
  },
});

// ======================================================
// HOME
// ======================================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "LifeSync AI Backend Running 🚀",
    server: "LifeSync Premium Backend",
    model: GROQ_MODEL,
  });
});

// ======================================================
// HEALTH CHECK
// ======================================================

app.get("/health", (req, res) => {
  res.json({
    success: true,
    server: "running",

    mongodb:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",

    groq: groq
      ? "configured"
      : "not configured",

    model: GROQ_MODEL,
  });
});

// ======================================================
// HELLO
// ======================================================

app.get("/hello", (req, res) => {
  res.send("HELLO WORKING");
});

// ======================================================
// GROQ TEST
// ======================================================

app.get("/test", async (req, res) => {
  try {
    if (!groq) {
      return res.status(500).json({
        success: false,
        error: "GROQ_API_KEY is missing.",
      });
    }

    const completion =
      await groq.chat.completions.create({
        model: GROQ_MODEL,

        messages: [
          {
            role: "user",
            content:
              "Say Hello from LifeSync AI",
          },
        ],

        temperature: 0.5,
        max_tokens: 100,
      });

    const reply =
      completion?.choices?.[0]?.message?.content ||
      "Hello from LifeSync AI";

    res.json({
      success: true,
      model: GROQ_MODEL,
      reply,
    });
  } catch (error) {
    console.error("❌ Groq Test Error:");
    console.error(error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// ======================================================
// CHAT API
// ======================================================

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, settings } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required.",
      });
    }

    if (!groq) {
      return res.status(500).json({
        success: false,
        error: "Groq AI is not configured. Check GROQ_API_KEY.",
      });
    }

    const cleanMessage = String(message).trim();
    const text = cleanMessage.toLowerCase();

    // Custom developer and identity responses
    if (
      text.includes("who developed you") ||
      text.includes("who created you") ||
      text.includes("who made you") ||
      text.includes("your developer")
    ) {
      return res.json({
        success: true,
        reply: "👨‍💻 I am LifeSync AI developed by Hemanth Reddy.",
      });
    }

    if (text.includes("your name") || text.includes("who are you")) {
      return res.json({
        success: true,
        reply: "💎 My name is LifeSync AI — your personalized intelligent workspace assistant.",
      });
    }

    // Role detection from JWT Authorization header if available
    let detectedRole = "student";
    try {
      let authHeader = req.header("Authorization") || "";
      if (authHeader.startsWith("Bearer ")) authHeader = authHeader.slice(7).trim();
      if (authHeader) {
        const decoded = jwt.verify(authHeader, process.env.JWT_SECRET);
        if (decoded && decoded.role) detectedRole = decoded.role;
      }
    } catch (e) {
      // Unauthenticated callers default to student assistant
    }

    // User settings & personal preferences
    const activeMode = (settings?.mode || detectedRole || "student").toLowerCase();
    const lang = settings?.language || "English";
    const depth = settings?.depth || "detailed";
    const style = settings?.style || "academic";

    let roleSpecialization = "";
    if (activeMode === "farmer") {
      roleSpecialization = `
You are LifeSync AI's Agricultural & Farm Intelligence Specialist.
Your primary domain is supporting Indian agriculture across 15 core crops:
(Tomato, Chilli, Brinjal, Potato, Okra, Onion, Cabbage, Cauliflower, Cucumber, Beans, Peas, Spinach, Groundnut, Rice, Maize).
Provide practical agronomy guidance:
- Organic biological controls (Neem NSKE 5%, Trichoderma, Pseudomonas fluorescens).
- CIBRC-registered chemical controls with clear dosages and safety precautions.
- Weather-informed irrigation, frost protection, and humidity risk management.
- Soil NPK management and disease symptom identification.
Do NOT invent non-existent pesticides or incorrect dosages.`;
    } else {
      roleSpecialization = `
You are LifeSync AI's Senior Academic & Engineering Mentor for University Students.
Your domain covers:
- Computer Science, Software Engineering, AI/ML, Data Science, Algorithms & Mathematics.
- Clear, step-by-step code explanations with bug analysis.
- Exam preparation, practice viva questions, and high-yield concept summaries.
- Structured reasoning for university assignments.
- Cite specific sections or page references when provided with document context.`;
    }

    const systemPromptText = `You are LifeSync Premium AI Assistant, developed by Hemanth Reddy.
${roleSpecialization}

Response Guidelines:
- Language: Respond in ${lang}. (If the query is in Telugu/Tamil/Hindi/Hinglish, reply fluently in that requested tongue).
- Depth: ${depth === "concise" ? "Concise, direct, bulleted, and immediately actionable." : "Detailed, step-by-step, thorough with practical examples."}
- Tone: ${style === "engineer" ? "Pragmatic, technical, production-ready code without fluff." : "Supportive, clear, academic tutor."}

Accuracy & Privacy:
- Never mix private student records and farm records across users.
- Distinguish retrieved factual context from AI-generated suggestions.
- Do not fabricate grades, attendance marks, or personal academic records.`;

    // Session-isolated conversation history (passed by client or local session window)
    let messagesPayload = [{ role: "system", content: systemPromptText }];

    if (Array.isArray(history) && history.length > 0) {
      // Map valid history items
      const recentHistory = history.slice(-12).map((item) => ({
        role: item.role === "user" || item.sender === "user" ? "user" : "assistant",
        content: String(item.content || item.text || ""),
      })).filter((m) => m.content.trim());
      messagesPayload.push(...recentHistory);
    }

    // Add current query
    messagesPayload.push({ role: "user", content: cleanMessage });

    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: messagesPayload,
      temperature: 0.5,
      max_tokens: 4096,
    });

    const reply =
      completion?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't generate a response.";

    return res.json({
      success: true,
      role: activeMode,
      model: GROQ_MODEL,
      reply,
    });
  } catch (error) {
    console.error("❌ Chat Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Chat request failed.",
    });
  }
});

// ======================================================
// PDF UPLOAD + AI ANALYSIS
// ======================================================

// Wrapper to handle multer errors gracefully
const handlePdfUpload = (req, res, next) => {
  upload.single("pdf")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          error: "File size exceeds the 10MB limit. Please upload a smaller PDF.",
        });
      }
      return res.status(400).json({ success: false, error: err.message });
    }
    next();
  });
};

const handleImgUpload = (req, res, next) => {
  imageUpload.single("image")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          error: "Image size exceeds the 10MB limit. Please upload a smaller image.",
        });
      }
      return res.status(400).json({ success: false, error: err.message });
    }
    next();
  });
};

app.post(
  "/api/upload-pdf",
  handlePdfUpload,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "Please select a valid PDF file to upload.",
        });
      }

      if (!groq) {
        return res.status(500).json({
          success: false,
          error: "Groq AI is not configured. Check GROQ_API_KEY.",
        });
      }

      console.log("📄 PDF received:", req.file.originalname, `(${(req.file.size / 1024).toFixed(1)} KB)`);

      // Extract PDF text
      let pdfData;
      try {
        pdfData = await pdfParse(req.file.buffer);
      } catch (parseErr) {
        console.error("PDF Parse error:", parseErr);
        return res.status(400).json({
          success: false,
          error: "Could not parse PDF. The document may be damaged, password-protected, or image-only without selectable text.",
        });
      }

      const extractedText = (pdfData.text || "").trim();
      if (!extractedText) {
        return res.status(400).json({
          success: false,
          error: "No readable text found in this PDF. It may be scanned or empty.",
        });
      }

      const limitedText = extractedText.slice(0, 50000);
      const userQuestion = (req.body.prompt || req.body.message || "").trim();

      const systemPrompt = userQuestion
        ? `You are LifeSync Premium Document Assistant.
The user uploaded a PDF named "${req.file.originalname}" (${pdfData.numpages} pages).
Answer the user's specific question or instruction accurately based on the document text.
If the answer cannot be found in the document, state that clearly.`
        : `You are LifeSync Premium Document Assistant.
The user uploaded a PDF named "${req.file.originalname}".
Provide:
1. Executive Summary
2. Key Topics & Core Findings
3. Important Definitions / Formulas (if applicable)
4. Recommended Questions the user can ask`;

      const userContent = userQuestion
        ? `User Question: ${userQuestion}\n\nDocument Text:\n${limitedText}`
        : `PDF Name: ${req.file.originalname}\nPage Count: ${pdfData.numpages}\n\nDocument Text:\n${limitedText}`;

      const completion = await groq.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
        temperature: 0.3,
        max_tokens: 4096,
      });

      const reply = completion?.choices?.[0]?.message?.content || "PDF processed successfully.";

      conversation.push({
        role: "system",
        content: `The user uploaded PDF "${req.file.originalname}". Extracted text sample: ${limitedText.slice(0, 4000)}`,
      });
      if (conversation.length > 20) conversation = conversation.slice(-20);

      return res.json({
        success: true,
        message: "PDF analyzed successfully.",
        file: {
          name: req.file.originalname,
          size: req.file.size,
          pages: pdfData.numpages,
        },
        textLength: extractedText.length,
        summary: reply,
        reply: reply,
      });
    } catch (error) {
      console.error("❌ PDF Processing Error:", error);
      return res.status(500).json({
        success: false,
        error: error.message || "PDF processing failed.",
      });
    }
  }
);

// ======================================================
// IMAGE UPLOAD + AI VISION / METADATA ANALYSIS
// ======================================================
app.post(
  "/api/upload-image",
  handleImgUpload,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "Please select an image file (JPG, JPEG, PNG, or WebP).",
        });
      }

      if (!groq) {
        return res.status(500).json({
          success: false,
          error: "Groq AI is not configured. Check GROQ_API_KEY.",
        });
      }

      const sizeKb = (req.file.size / 1024).toFixed(1);
      console.log("🖼️ Image received:", req.file.originalname, `(${sizeKb} KB, ${req.file.mimetype})`);

      const userQuestion = (req.body.prompt || req.body.message || "").trim();
      const base64Image = req.file.buffer.toString("base64");
      const dataUri = `data:${req.file.mimetype};base64,${base64Image}`;

      // Check for vision model
      const visionModel = process.env.GROQ_VISION_MODEL;
      if (visionModel) {
        try {
          const completion = await groq.chat.completions.create({
            model: visionModel,
            messages: [
              {
                role: "system",
                content: "You are LifeSync Premium Vision Assistant. Analyze the uploaded image and provide detailed, accurate answers.",
              },
              {
                role: "user",
                content: [
                  { type: "text", text: userQuestion || "Analyze this image and describe its key elements in detail." },
                  { type: "image_url", image_url: { url: dataUri } },
                ],
              },
            ],
            temperature: 0.3,
            max_tokens: 2048,
          });

          const reply = completion?.choices?.[0]?.message?.content || "Image processed successfully.";
          return res.json({
            success: true,
            model: visionModel,
            file: {
              name: req.file.originalname,
              size: req.file.size,
              mimetype: req.file.mimetype,
            },
            reply,
          });
        } catch (visionErr) {
          console.warn("Vision model request failed, falling back:", visionErr.message);
        }
      }

      // Transparent, honest response when running on text-focused LLM
      const honestReply = `🖼️ **Image Attached**: \`${req.file.originalname}\` (${sizeKb} KB, ${req.file.mimetype})\n\n**Vision Capability Notice**: The currently active AI model (\`${GROQ_MODEL}\`) is specialized for text, code, logic, and document reasoning without native multimodal vision weights enabled on this endpoint.\n\n${userQuestion ? `**Your Question**: "${userQuestion}"\n\n` : ""}💡 **Recommendation**: If this image contains code, a programming error, an academic diagram, or lecture text, please paste the relevant text or describe the diagram elements here, and I'll analyze and debug it for you with full precision!`;

      conversation.push({
        role: "user",
        content: `[User attached image: ${req.file.originalname} (${sizeKb} KB)] ${userQuestion}`,
      });
      conversation.push({
        role: "assistant",
        content: honestReply,
      });
      if (conversation.length > 20) conversation = conversation.slice(-20);

      return res.json({
        success: true,
        model: GROQ_MODEL,
        file: {
          name: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
        },
        reply: honestReply,
      });
    } catch (error) {
      console.error("❌ Image Processing Error:", error);
      return res.status(500).json({
        success: false,
        error: error.message || "Image processing failed.",
      });
    }
  }
);

// ======================================================
// ATTENDANCE HEALTH CHECK
// ======================================================

app.get(
  "/api/attendance/health",

  async (req, res) => {
    try {
      const Attendance =
        require("./models/Attendance");

      const count =
        await Attendance.countDocuments();

      return res.json({
        success: true,
        message:
          "Attendance API working.",
        totalRecords: count,
      });

    } catch (error) {
      console.error(
        "❌ Attendance Health Error:",
        error
      );

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
);

// ======================================================
// ATTENDANCE STUDENT TEST
// ======================================================
//
// IMPORTANT:
// Student frontend should call:
//
// GET /api/attendance/student/:studentId
//
// Example:
//
// /api/attendance/student/23CSE001
//
// Do NOT use /api/attendance for student dashboard
// because that endpoint returns all attendance records.
//
// ======================================================

app.get(
  "/api/student-attendance/:studentId",

  async (req, res) => {
    try {
      const Attendance =
        require("./models/Attendance");

      const studentId =
        String(req.params.studentId).trim();

      if (!studentId) {
        return res.status(400).json({
          success: false,
          error:
            "Student ID is required.",
        });
      }

      const records =
        await Attendance.find({
          studentId,
        })
          .sort({
            date: -1,
            createdAt: -1,
          })
          .lean();

      const total =
        records.length;

      const present =
        records.filter(
          (record) =>
            String(record.status).toLowerCase() ===
            "present"
        ).length;

      const absent =
        records.filter(
          (record) =>
            String(record.status).toLowerCase() ===
            "absent"
        ).length;

      const percentage =
        total > 0
          ? Math.round(
              (present / total) * 100
            )
          : 0;

      return res.json({
        success: true,

        studentId,

        summary: {
          total,
          present,
          absent,
          percentage,
        },

        records,
      });

    } catch (error) {
      console.error(
        "❌ Student Attendance Error:",
        error
      );

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
);

// ======================================================
// UNKNOWN ROUTES
// ======================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found",
    path: req.originalUrl,
  });
});

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

app.use(
  (err, req, res, next) => {
    console.error(
      "❌ Global Error:",
      err
    );

    res.status(500).json({
      success: false,
      message:
        err.message ||
        "Internal Server Error",
    });
  }
);

// ======================================================
// START SERVER
// ======================================================

const PORT =
  process.env.PORT ? parseInt(process.env.PORT, 10) : 5001;

let server = null;

function startServer(portToUse) {
  server = app.listen(portToUse, () => {
    console.log("");
    console.log("========================================");
    console.log("🚀 LifeSync Premium Backend");
    console.log("========================================");
    console.log(`🌍 http://localhost:${portToUse}`);
    console.log(`❤️ Health: http://localhost:${portToUse}/health`);
    console.log(`🤖 Chat: http://localhost:${portToUse}/api/chat`);
    console.log(`📄 PDF: http://localhost:${portToUse}/api/upload-pdf`);
    console.log(`📊 Attendance: http://localhost:${portToUse}/api/attendance`);
    console.log(`🧑‍🎓 Student Attendance: http://localhost:${portToUse}/api/student-attendance/:studentId`);
    console.log(`🧠 AI Model: ${GROQ_MODEL}`);
    console.log("========================================");
    console.log("");
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.warn(`⚠️ Port ${portToUse} is already in use.`);
      if (portToUse === 5000) {
        console.log("🔄 Port 5000 is occupied. Automatically falling back to port 5001...");
        startServer(5001);
      } else {
        console.error(`❌ Port ${portToUse} is already in use. Run: netstat -ano | findstr :${portToUse}`);
      }
    } else {
      console.error("❌ Server Error:", error);
    }
  });
}

if (require.main === module) {
  startServer(PORT);
}

module.exports = app;

// ======================================================
// GRACEFUL SHUTDOWN
// ======================================================

process.on(
  "SIGINT",

  async () => {
    console.log(
      "\n🛑 Shutting down server..."
    );

    await mongoose.connection.close();

    server.close(() => {
      console.log(
        "✅ Server stopped."
      );

      process.exit(0);
    });
  }
);

process.on(
  "SIGTERM",

  async () => {
    console.log(
      "\n🛑 SIGTERM received..."
    );

    await mongoose.connection.close();

    server.close(() => {
      process.exit(0);
    });
  }
);