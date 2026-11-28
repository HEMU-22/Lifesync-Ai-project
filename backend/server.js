// ======================================================
// LIFESYNC AI - COMPLETE BACKEND SERVER
// ======================================================

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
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
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."));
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
    const { message } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required.",
      });
    }

    if (!groq) {
      return res.status(500).json({
        success: false,
        error:
          "Groq AI is not configured. Check GROQ_API_KEY.",
      });
    }

    const cleanMessage = String(message).trim();
    const text = cleanMessage.toLowerCase();

    // ==================================================
    // CUSTOM RESPONSE - DEVELOPER
    // ==================================================

    if (
      text.includes("who developed you") ||
      text.includes("who created you") ||
      text.includes("who made you") ||
      text.includes("your developer")
    ) {
      return res.json({
        success: true,
        reply:
          "👨‍💻 I am LifeSync AI developed by Hemanth Reddy.",
      });
    }

    // ==================================================
    // CUSTOM RESPONSE - NAME
    // ==================================================

    if (
      text.includes("your name") ||
      text.includes("who are you")
    ) {
      return res.json({
        success: true,
        reply:
          "💎 My name is LifeSync Premium.",
      });
    }

    // ==================================================
    // USER MEMORY
    // ==================================================

    conversation.push({
      role: "user",
      content: cleanMessage,
    });

    if (conversation.length > 18) {
      conversation = conversation.slice(-18);
    }

    // ==================================================
    // SYSTEM PROMPT
    // ==================================================

    const systemMessage = {
      role: "system",

      content: `
You are LifeSync Premium.

You were developed by Hemanth Reddy.

Answer politely, clearly and accurately.

You can help with:

- Programming
- Artificial Intelligence
- Machine Learning
- Data Science
- Web Development
- College Projects
- Career Guidance
- Interview Preparation
- Resume Building
- General Knowledge
- Education
- Coding
- Study Planning

If the user asks for code:
- Give complete working code when requested.
- Clearly explain where to paste it.
- Avoid unnecessary complexity.

If the user asks a technical question:
- Give practical steps.
- Explain errors clearly.
- Do not invent information.

Do not invent personal information about the user.
`,
    };

    // ==================================================
    // GROQ REQUEST
    // ==================================================

    const completion =
      await groq.chat.completions.create({
        model: GROQ_MODEL,

        messages: [
          systemMessage,
          ...conversation,
        ],

        temperature: 0.7,
        max_tokens: 4096,
      });

    const reply =
      completion?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't generate a response.";

    // ==================================================
    // SAVE AI RESPONSE
    // ==================================================

    conversation.push({
      role: "assistant",
      content: reply,
    });

    if (conversation.length > 20) {
      conversation = conversation.slice(-20);
    }

    // ==================================================
    // RESPONSE
    // ==================================================

    return res.json({
      success: true,
      reply,
    });

  } catch (error) {
    console.error("❌ Chat Error:");
    console.error(error);

    return res.status(500).json({
      success: false,
      error:
        error.message ||
        "Chat request failed.",
    });
  }
});

// ======================================================
// PDF UPLOAD + AI ANALYSIS
// ======================================================

app.post(
  "/api/upload-pdf",
  upload.single("pdf"),

  async (req, res) => {
    try {
      // ==================================================
      // CHECK FILE
      // ==================================================

      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "Please upload a PDF file.",
        });
      }

      if (!groq) {
        return res.status(500).json({
          success: false,
          error:
            "Groq AI is not configured.",
        });
      }

      console.log(
        "📄 PDF received:",
        req.file.originalname
      );

      // ==================================================
      // EXTRACT PDF TEXT
      // ==================================================

      const pdfData = await pdfParse(
        req.file.buffer
      );

      const extractedText =
        pdfData.text?.trim() || "";

      if (!extractedText) {
        return res.status(400).json({
          success: false,
          error:
            "Could not extract text from this PDF.",
        });
      }

      console.log("✅ PDF text extracted");
      console.log(
        "📄 Pages:",
        pdfData.numpages
      );

      console.log(
        "📝 Characters:",
        extractedText.length
      );

      // ==================================================
      // LIMIT TEXT
      // ==================================================

      const limitedText =
        extractedText.slice(0, 50000);

      // ==================================================
      // AI ANALYSIS
      // ==================================================

      const completion =
        await groq.chat.completions.create({
          model: GROQ_MODEL,

          messages: [
            {
              role: "system",

              content: `
You are LifeSync Premium Document Assistant.

The user uploaded a PDF.

Read the extracted document carefully.

Provide:

1. Clear summary
2. Important points
3. Main topics
4. Useful questions the user can ask
5. Important definitions if present

IMPORTANT:

Do not invent information.

Use only information available
in the uploaded document.
`,
            },

            {
              role: "user",

              content: `
PDF Name:
${req.file.originalname}

Page Count:
${pdfData.numpages}

Document Text:

${limitedText}
`,
            },
          ],

          temperature: 0.3,
          max_tokens: 4096,
        });

      const aiSummary =
        completion?.choices?.[0]?.message?.content ||
        "PDF uploaded successfully, but a summary could not be generated.";

      // ==================================================
      // SAVE PDF CONTEXT
      // ==================================================

      conversation.push({
        role: "system",

        content: `
The user uploaded a PDF named:
${req.file.originalname}

Extracted PDF text:

${limitedText}
`,
      });

      if (conversation.length > 20) {
        conversation =
          conversation.slice(-20);
      }

      // ==================================================
      // RESPONSE
      // ==================================================

      return res.json({
        success: true,

        message:
          "PDF uploaded and analyzed successfully.",

        file: {
          name: req.file.originalname,
          size: req.file.size,
          pages: pdfData.numpages,
        },

        textLength:
          extractedText.length,

        summary: aiSummary,
      });

    } catch (error) {
      console.error(
        "❌ PDF Upload Error:"
      );

      console.error(error);

      return res.status(500).json({
        success: false,
        error:
          error.message ||
          "PDF processing failed.",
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
  process.env.PORT || 5000;

const server = app.listen(
  PORT,

  () => {
    console.log("");

    console.log(
      "========================================"
    );

    console.log(
      "🚀 LifeSync Premium Backend"
    );

    console.log(
      "========================================"
    );

    console.log(
      `🌍 http://localhost:${PORT}`
    );

    console.log(
      `❤️ Health: http://localhost:${PORT}/health`
    );

    console.log(
      `🤖 Chat: http://localhost:${PORT}/api/chat`
    );

    console.log(
      `📄 PDF: http://localhost:${PORT}/api/upload-pdf`
    );

    console.log(
      `📊 Attendance: http://localhost:${PORT}/api/attendance`
    );

    console.log(
      `🧑‍🎓 Student Attendance: http://localhost:${PORT}/api/student-attendance/:studentId`
    );

    console.log(
      `🧠 AI Model: ${GROQ_MODEL}`
    );

    console.log(
      "========================================"
    );

    console.log("");
  }
);

// ======================================================
// PORT ERROR
// ======================================================

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `❌ Port ${PORT} is already in use.`
    );

    console.error(
      `Run: netstat -ano | findstr :${PORT}`
    );
  } else {
    console.error(
      "❌ Server Error:",
      error
    );
  }
});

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