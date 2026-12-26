import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Image as ImageIcon,
  Sparkles,
  Paperclip,
  Send,
  X,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  Square,
  MessageSquare,
  Code2,
  BookOpen,
  HelpCircle,
  Lightbulb,
  AlertCircle,
  Layers,
  ArrowRight,
  Settings,
  Download,
  Trash2,
} from "lucide-react";

import API from "../services/api";
import { logActivity } from "../services/activity";
import { ThinkingOrb } from "thinking-orbs";
import { VoiceBeam, useMicrophone } from "voice-glow";
import { VoiceRing } from "voice-ring";
import { MetalFx, MetalBadge } from "metal-fx";
import { ImageGeneration } from "img-fx";
import Magnetic from "../components/Magnetic";
import ChatErrorBoundary from "../components/ChatErrorBoundary";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB limit

const SUGGESTED_PROMPTS = [
  {
    id: "prompt-pdf",
    icon: FileText,
    title: "Explain a PDF",
    description: "Upload lecture slides or research papers for instant summary & Q&A",
    color: "from-sky-500/20 to-blue-600/20 text-sky-400 border-sky-500/30",
    action: "pdf",
  },
  {
    id: "prompt-img",
    icon: ImageIcon,
    title: "Analyze an image",
    description: "Attach diagrams, charts, or error screenshots for detailed explanation",
    color: "from-violet-500/20 to-fuchsia-600/20 text-violet-400 border-violet-500/30",
    action: "image",
  },
  {
    id: "prompt-python",
    icon: Code2,
    title: "Help me with Python",
    description: "Debug code, explain algorithms, or build fast data scripts",
    color: "from-emerald-500/20 to-teal-600/20 text-emerald-400 border-emerald-500/30",
    action: "text",
    query: "Help me write and debug a clean Python script for data processing with proper error handling.",
  },
  {
    id: "prompt-notes",
    icon: BookOpen,
    title: "Summarize my notes",
    description: "Condense long study materials into key revision points & formulas",
    color: "from-amber-500/20 to-orange-600/20 text-amber-400 border-amber-500/30",
    action: "text",
    query: "Can you summarize my notes into key revision concepts, important definitions, and exam memory tips?",
  },
  {
    id: "prompt-concept",
    icon: Lightbulb,
    title: "Explain a technical concept",
    description: "Break down complex engineering, OS, or Machine Learning topics",
    color: "from-rose-500/20 to-pink-600/20 text-rose-400 border-rose-500/30",
    action: "text",
    query: "Explain how neural networks and self-attention work using a clear, intuitive analogy and real-world example.",
  },
];

const Chat = () => {
  const navigate = useNavigate();

  // Load authenticated user for personalized greeting
  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}") || {};
    } catch {
      return {};
    }
  }, []);

  const firstName = storedUser.name ? storedUser.name.trim().split(/\s+/)[0] : "Scholar";

  // Persistent conversation messages
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem("lifesync_chat_messages");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Could not load stored messages", e);
    }
    return []; // Empty by default so welcome screen displays
  });

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [stagedAttachment, setStagedAttachment] = useState(null); // { file, type, name, size, previewUrl }
  const [attachmentError, setAttachmentError] = useState("");
  const [history, setHistory] = useState(["Python Help", "Data Structures", "Coursework Q&A"]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState(null);
  const [copiedResponseId, setCopiedResponseId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [aiSettings, setAiSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("lifesync_ai_settings");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      language: "English",
      depth: "detailed",
      mode: storedUser?.role === "farmer" ? "farmer" : "student",
      style: "academic",
    };
  });

  const updateSetting = (key, val) => {
    setAiSettings((prev) => {
      const updated = { ...prev, [key]: val };
      try {
        localStorage.setItem("lifesync_ai_settings", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleExportChat = () => {
    if (messages.length === 0) {
      alert("No messages to export yet.");
      return;
    }
    const mdContent = messages.map((m) => {
      const role = m.sender === "user" ? "### 👤 You" : "### 🤖 LifeSync AI";
      return `${role}\n\n${m.text}\n\n---\n`;
    }).join("\n");

    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LifeSync_Chat_${new Date().toISOString().slice(0, 10)}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleClearHistoryConfirm = () => {
    if (window.confirm("Are you sure you want to clear this entire conversation?")) {
      handleNewChat();
      setShowSettings(false);
    }
  };
  const [speakingId, setSpeakingId] = useState(null);
  const [typingMessageId, setTypingMessageId] = useState(null);
  const mic = useMicrophone();
  const [showVoiceRingModal, setShowVoiceRingModal] = useState(false);

  const messagesContainerRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);
  const pdfInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const typingTimerRef = useRef(null);
  const inputRef = useRef(null);
  const pendingFilesRef = useRef(new Map());

  // Sync messages to localStorage
  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem("lifesync_chat_messages", JSON.stringify(messages.slice(-50)));
      } else {
        localStorage.removeItem("lifesync_chat_messages");
      }
    } catch (e) {
      console.warn("Could not persist messages", e);
    }
  }, [messages]);

  // Clean up timers and speech on unmount only
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Read any pending prompt transferred from other modules
  useEffect(() => {
    try {
      const pendingPrompt = localStorage.getItem("lifesync_pending_chat_prompt");
      if (pendingPrompt) {
        setInput(pendingPrompt);
        localStorage.removeItem("lifesync_pending_chat_prompt");
      }
    } catch {
      // ignore
    }
  }, []);

  // Auto-scroll controller
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container || !shouldAutoScrollRef.current) return;

    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    });
  }, [messages, isLoading, typingMessageId]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const distanceFromBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight;
      shouldAutoScrollRef.current = distanceFromBottom < 120;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Typewriter effect for AI replies
  const typeAIMessage = (fullText, callback) => {
    const messageId = `${Date.now()}-ai`;

    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        sender: "ai",
        text: "",
      },
    ]);

    setTypingMessageId(messageId);
    let position = 0;

    const typeNextChunk = () => {
      const chunkSize =
        fullText.length > 1500 ? 8 : fullText.length > 600 ? 5 : 3;

      position = Math.min(position + chunkSize, fullText.length);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, text: fullText.slice(0, position) } : msg
        )
      );

      if (position < fullText.length) {
        typingTimerRef.current = window.setTimeout(typeNextChunk, 12);
      } else {
        typingTimerRef.current = null;
        setTypingMessageId(null);
        if (callback) callback();
      }
    };

    typeNextChunk();
  };

  // Speech synthesis for AI responses
  const stripMarkdownForSpeech = (value = "") => {
    return value
      .replace(/```[\s\S]*?```/g, " code block omitted. ")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_~`>#-]/g, " ")
      .replace(/\|/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const handleSpeak = (messageId, messageText) => {
    if (!("speechSynthesis" in window)) {
      alert("Voice playback is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (speakingId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = stripMarkdownForSpeech(messageText);
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "en-IN";
    utterance.rate = 0.95;

    utterance.onstart = () => setSpeakingId(messageId);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const copyToClipboard = (text, id, isCode = false) => {
    navigator.clipboard.writeText(text);
    if (isCode) {
      setCopiedCodeIndex(id);
      setTimeout(() => setCopiedCodeIndex(null), 2000);
    } else {
      setCopiedResponseId(id);
      setTimeout(() => setCopiedResponseId(null), 2000);
    }
  };

  // File Selection Handlers
  const handleSelectPdf = (e) => {
    setAttachmentError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setAttachmentError("Invalid file type. Only PDF documents (.pdf) are supported.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setAttachmentError("File size exceeds 10MB limit. Please select a smaller PDF.");
      e.target.value = "";
      return;
    }

    // Stage the PDF attachment
    if (stagedAttachment?.previewUrl) {
      URL.revokeObjectURL(stagedAttachment.previewUrl);
    }
    setStagedAttachment({
      file,
      type: "pdf",
      name: file.name,
      size: file.size,
    });

    e.target.value = "";
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelectImage = (e) => {
    setAttachmentError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const isValidImg = file.type.startsWith("image/") || /\.(jpg|jpeg|png|webp)$/i.test(file.name);
    if (!isValidImg) {
      setAttachmentError("Invalid image format. Supported formats: JPG, JPEG, PNG, WebP.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setAttachmentError("Image size exceeds 10MB limit. Please select a smaller image.");
      e.target.value = "";
      return;
    }

    if (stagedAttachment?.previewUrl) {
      URL.revokeObjectURL(stagedAttachment.previewUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    setStagedAttachment({
      file,
      type: "image",
      name: file.name,
      size: file.size,
      previewUrl,
    });

    e.target.value = "";
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const removeStagedAttachment = (revokePreview = true) => {
    if (revokePreview && stagedAttachment?.previewUrl) {
      URL.revokeObjectURL(stagedAttachment.previewUrl);
    }
    setStagedAttachment(null);
    setAttachmentError("");
    if (pdfInputRef.current) pdfInputRef.current.value = "";
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  // Execute Sending Message (Text, PDF, or Image)
  const executeSend = async (queryText, attachmentToSend) => {
    const cleanQuery = queryText ? queryText.trim() : "";
    if (!cleanQuery && !attachmentToSend) return;
    if (isLoading) return;

    // If a previous typewriter animation is still running, finish it cleanly instead of blocking
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
      setTypingMessageId(null);
    }

    const effectivePrompt =
      cleanQuery ||
      (attachmentToSend?.type === "image"
        ? "Describe this image"
        : attachmentToSend?.type === "pdf"
        ? "Summarize this file"
        : "");

    const userMsgId = Date.now().toString();
    if (attachmentToSend?.file) {
      pendingFilesRef.current.set(userMsgId, attachmentToSend.file);
    }

    const userMessage = {
      id: userMsgId,
      sender: "user",
      text: effectivePrompt,
      attachment: attachmentToSend
        ? {
            type: attachmentToSend.type,
            name: attachmentToSend.name,
            size: attachmentToSend.size,
            previewUrl: attachmentToSend.previewUrl,
          }
        : null,
      rawQuery: effectivePrompt,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    // Clear staged attachment card without revoking previewUrl (used in sent bubble)
    removeStagedAttachment(false);
    setIsLoading(true);

    try {
      let replyText = "";

      if (attachmentToSend && attachmentToSend.type === "pdf") {
        if (!attachmentToSend.file) {
          throw new Error("The attached PDF file is no longer available. Please re-attach and send.");
        }
        const formData = new FormData();
        formData.append("pdf", attachmentToSend.file);
        formData.append("prompt", effectivePrompt);

        logActivity("document", `PDF - ${attachmentToSend.name}`, "/chat");
        const res = await API.post("/upload-pdf", formData);
        replyText = res.data?.reply || res.data?.summary || "PDF processed successfully.";
      } else if (attachmentToSend && attachmentToSend.type === "image") {
        if (!attachmentToSend.file) {
          throw new Error("The attached image file is no longer available. Please re-attach and send.");
        }
        const formData = new FormData();
        formData.append("image", attachmentToSend.file);
        formData.append("prompt", effectivePrompt);

        logActivity("chat", `Image Analysis - ${attachmentToSend.name}`, "/chat");
        const res = await API.post("/upload-image", formData);
        replyText = res.data?.reply || "Image processed successfully.";
      } else {
        logActivity("chat", `AI Chat - ${effectivePrompt.slice(0, 30)}`, "/chat");
        const res = await API.post("/chat", {
          message: effectivePrompt,
          history: messages.slice(-10).map((m) => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text,
          })),
          settings: aiSettings,
        });
        replyText =
          res.data?.reply ||
          res.data?.choices?.[0]?.message?.content ||
          res.data?.message ||
          "No response received from AI.";
      }

      setIsLoading(false);
      typeAIMessage(replyText);
    } catch (err) {
      console.error("Chat send error:", err);
      setIsLoading(false);

      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        (err.code === "ECONNABORTED"
          ? "Request timed out after 60 seconds. The model or document extraction took too long."
          : err.message || "Failed to connect to the LifeSync AI server. Please verify network and try again.");

      // Mark the user message as failed and offer retry
      setMessages((prev) =>
        prev.map((m) => (m.id === userMsgId ? { ...m, status: "failed" } : m))
      );

      typeAIMessage(`⚠️ **Request Failed**\n\n${errorMsg}\n\nClick **Retry** on your message to attempt sending again.`);
    }
  };

  const handleSend = () => {
    executeSend(input, stagedAttachment);
  };

  // Retry failed user message
  const handleRetry = (msg) => {
    if (isLoading) return;
    const savedFile = pendingFilesRef.current.get(msg.id) || null;
    executeSend(
      msg.rawQuery || msg.text,
      msg.attachment
        ? {
            file: savedFile,
            type: msg.attachment.type,
            name: msg.attachment.name,
            size: msg.attachment.size,
            previewUrl: msg.attachment.previewUrl,
          }
        : null
    );
  };

  // Keyboard shortcut: Enter = send, Shift+Enter = new line
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // New Chat: resets conversation to show intelligent Welcome Screen
  const handleNewChat = () => {
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setTypingMessageId(null);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    removeStagedAttachment();
    setInput("");
    setMessages([]);
    localStorage.removeItem("lifesync_chat_messages");
    shouldAutoScrollRef.current = true;
  };

  const handlePromptClick = (prompt) => {
    if (prompt.action === "pdf") {
      pdfInputRef.current?.click();
    } else if (prompt.action === "image") {
      imageInputRef.current?.click();
    } else if (prompt.query) {
      executeSend(prompt.query, null);
    }
  };

  const handleVoiceClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0]?.transcript || "";
      }
      if (transcript.trim()) {
        setInput(transcript.trim());
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <>
      <style>{`
        html, body, #root {
          width: 100%;
          height: 100%;
          margin: 0;
          overflow: hidden;
        }
        .lifesync-shell {
          width: 100%;
          height: 100dvh;
          min-height: 100dvh;
          display: flex;
          overflow: hidden;
        }
        .lifesync-messages {
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.15) transparent;
        }
      `}</style>

      <div className="lifesync-shell relative flex h-[100dvh] w-full overflow-hidden bg-[#030712] text-slate-100 font-sans antialiased">
        {/* Ambient Aurora Gradient */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute -left-[10%] -top-[15%] h-[55vw] w-[55vw] rounded-full bg-gradient-to-br from-indigo-900/25 via-blue-900/15 to-transparent blur-[140px]" />
          <div className="absolute -bottom-[15%] -right-[10%] h-[55vw] w-[55vw] rounded-full bg-gradient-to-tl from-cyan-900/20 via-emerald-900/15 to-transparent blur-[140px]" />
        </div>

        {/* Hidden File Inputs */}
        <input
          type="file"
          ref={pdfInputRef}
          onChange={handleSelectPdf}
          accept=".pdf,application/pdf"
          className="hidden"
        />
        <input
          type="file"
          ref={imageInputRef}
          onChange={handleSelectImage}
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
        />

        {/* ── SIDEBAR ── */}
        <aside
          className={`relative z-20 flex flex-col justify-between h-full shrink-0 bg-slate-900/70 backdrop-blur-2xl border-r border-slate-800/80 transition-all duration-300 ${
            isSidebarOpen ? "w-64" : "w-0 md:w-20"
          } overflow-hidden`}
        >
          <div className="p-4 flex flex-col h-full min-h-0">
            {/* Logo */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-xl shadow-lg shadow-cyan-500/20">
                  🤖
                </div>
                {isSidebarOpen && (
                  <span className="font-bold text-lg tracking-wide bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                    LifeSync AI
                  </span>
                )}
              </div>
            </div>

            {/* New Chat Button */}
            <button
              onClick={handleNewChat}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center space-x-2 active:scale-95"
            >
              <span className="text-xl leading-none">+</span>
              {isSidebarOpen && <span>New Chat</span>}
            </button>

            {/* History Items */}
            <div className="mt-8 flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
              {isSidebarOpen && (
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">
                  Sample Topics
                </p>
              )}
              {history.map((item, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => executeSend(item, null)}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors flex items-center space-x-3 text-sm truncate"
                >
                  <MessageSquare className="w-4 h-4 shrink-0 text-slate-500" />
                  {isSidebarOpen && <span className="truncate">{item}</span>}
                </button>
              ))}
            </div>

            {/* Sidebar Bottom Nav */}
            <div className="pt-4 border-t border-slate-800/80 space-y-1">
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors text-sm"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                {isSidebarOpen && <span>AI Settings</span>}
              </button>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors text-sm"
              >
                <Layers className="w-4 h-4 text-slate-500" />
                {isSidebarOpen && <span>Dashboard</span>}
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("user");
                  navigate("/login", { replace: true });
                }}
                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-sm"
              >
                <RotateCcw className="w-4 h-4 text-red-400" />
                {isSidebarOpen && <span>Logout</span>}
              </button>
            </div>
          </div>
        </aside>

        {/* ── MAIN CHAT AREA ── */}
        <main className="relative z-10 flex flex-1 flex-col h-full min-w-0 min-h-0 overflow-hidden bg-transparent">
          {/* Header */}
          <header className="h-16 shrink-0 border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md px-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 transition-colors"
                title="Toggle Sidebar"
              >
                <Layers className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-base sm:text-lg font-bold bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
                  <span>LifeSync AI Premium</span>
                  <MetalBadge>v2.5</MetalBadge>
                </h1>
                <p className="text-xs text-slate-400">Conversations, Documents & Code</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-slate-300 transition text-xs font-semibold flex items-center gap-1.5"
                title="AI Personalization Settings"
              >
                <Settings className="w-4 h-4 text-cyan-400" />
                <span className="hidden sm:inline">Settings</span>
              </button>
              <MetalFx preset="chromatic" variant="button" strength={0.85}>
                <button
                  onClick={() => {
                    setShowVoiceRingModal(true);
                    if (mic.state !== "live") mic.start();
                  }}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 text-xs font-semibold text-slate-200 transition-all shadow-md active:scale-95"
                  title="Open Voice Ring Assistant"
                >
                  <span>🎙️</span>
                  <span className="hidden sm:inline">Voice Mode</span>
                </button>
              </MetalFx>
            </div>
          </header>

          {/* ── MESSAGES / WELCOME SCREEN CONTAINER ── */}
          <div
            ref={messagesContainerRef}
            className="lifesync-messages flex-1 min-h-0 overflow-y-auto p-4 md:p-6 space-y-6"
          >
            <ChatErrorBoundary onReset={() => setIsLoading(false)}>
            {/* 1. Intelligent Welcome Screen (Only when no messages exist) */}
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mx-auto max-w-4xl py-6 md:py-10 flex flex-col items-center text-center"
              >
                <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 shadow-2xl shadow-cyan-500/30">
                  <span className="text-4xl">🤖</span>
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500"></span>
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-300 mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Your Intelligent Campus & AI Companion
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                  Welcome to LifeSync AI,{" "}
                  <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
                    {firstName}!
                  </span>
                </h2>

                <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-slate-300">
                  Ask me anything from technical programming questions and document analysis to revision summaries and academic problem solving.
                </p>

                {/* Suggested Prompt Cards */}
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 w-full text-left">
                  {SUGGESTED_PROMPTS.map((prompt) => {
                    const Icon = prompt.icon;
                    return (
                      <Magnetic key={prompt.id} strength={0.15} maxDistance={8} radius={180}>
                        <button
                          type="button"
                          onClick={() => handlePromptClick(prompt)}
                          className="w-full h-full flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-slate-800/80 hover:shadow-xl hover:shadow-cyan-950/30 text-left group"
                        >
                          <div>
                            <span className={`inline-flex p-2.5 rounded-xl border bg-gradient-to-br ${prompt.color} mb-3`}>
                              <Icon className="w-5 h-5" />
                            </span>
                            <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                              {prompt.title}
                            </h4>
                            <p className="mt-1 text-xs leading-5 text-slate-400">
                              {prompt.description}
                            </p>
                          </div>
                          <div className="mt-4 flex items-center text-xs font-medium text-cyan-400 group-hover:translate-x-1 transition-transform">
                            Try prompt <ArrowRight className="w-3.5 h-3.5 ml-1" />
                          </div>
                        </button>
                      </Magnetic>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              /* 2. Message History */
              <AnimatePresence initial={false}>
                {messages.map((msg, index) => {
                  const isUser = msg.sender === "user";
                  return (
                    <motion.div
                      key={msg.id || index}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      {/* AI Sender Label */}
                      {!isUser && (
                        <div className="flex items-center space-x-2 mb-1.5 px-1">
                          <span className="text-sm">🤖</span>
                          <span className="text-xs font-bold text-cyan-400 tracking-wide">
                            LifeSync AI
                          </span>
                        </div>
                      )}

                      {/* Message Bubble */}
                      <div
                        className={`max-w-[88%] md:max-w-[78%] rounded-2xl p-4 shadow-xl text-sm leading-relaxed ${
                          isUser
                            ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white rounded-tr-none border border-indigo-400/20"
                            : "bg-slate-900/80 border border-slate-800/90 backdrop-blur-md text-slate-100 rounded-tl-none shadow-slate-950/50"
                        }`}
                      >
                        {/* Attached Card in User Bubble */}
                        {isUser && msg.attachment && (
                          <div className="mb-3 rounded-xl border border-white/20 bg-black/25 p-2.5 flex items-center gap-3">
                            {msg.attachment.type === "image" ? (
                              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-white/20 bg-slate-950">
                                {msg.attachment.previewUrl ? (
                                  <img
                                    src={msg.attachment.previewUrl}
                                    alt={msg.attachment.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <ImageIcon className="h-6 w-6 m-auto text-violet-400" />
                                )}
                              </div>
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
                                <FileText className="h-6 w-6" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1 text-left">
                              <p className="truncate text-xs font-bold text-white">
                                {msg.attachment.name}
                              </p>
                              <p className="text-[11px] text-white/70">
                                {(msg.attachment.size / 1024).toFixed(1)} KB • {msg.attachment.type.toUpperCase()}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Markdown Rendering */}
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            code({ node, inline, className, children, ...props }) {
                              const match = /language-(\w+)/.exec(className || "");
                              const codeString = String(children).replace(/\n$/, "");
                              const codeIndex = `${msg.id}-${index}`;

                              return !inline && match ? (
                                <div className="relative my-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                                  <div className="flex items-center justify-between px-4 py-1.5 bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
                                    <span className="font-mono text-cyan-400">{match[1]}</span>
                                    <button
                                      type="button"
                                      onClick={() => copyToClipboard(codeString, codeIndex, true)}
                                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                                    >
                                      {copiedCodeIndex === codeIndex ? (
                                        <>
                                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                                          <span className="text-emerald-400">Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3.5 h-3.5" />
                                          <span>Copy code</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <SyntaxHighlighter
                                    style={atomDark}
                                    language={match[1]}
                                    PreTag="div"
                                    customStyle={{
                                      margin: 0,
                                      padding: "1rem",
                                      background: "transparent",
                                      fontSize: "0.85rem",
                                    }}
                                    {...props}
                                  >
                                    {codeString}
                                  </SyntaxHighlighter>
                                </div>
                              ) : (
                                <code
                                  className="bg-slate-800/80 text-cyan-300 px-1.5 py-0.5 rounded text-xs font-mono"
                                  {...props}
                                >
                                  {children}
                                </code>
                              );
                            },
                          }}
                        >
                          {msg.text || (typingMessageId === msg.id ? "▌" : "")}
                        </ReactMarkdown>
                      </div>

                      {/* Action buttons under AI message */}
                      {!isUser && msg.text && (
                        <div className="flex items-center gap-2 mt-2 px-1">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(msg.text, msg.id, false)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1 text-xs text-slate-400 hover:border-slate-700 hover:text-slate-200 transition"
                            title="Copy response"
                          >
                            {copiedResponseId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400 font-medium">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSpeak(msg.id, msg.text)}
                            disabled={typingMessageId === msg.id}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition ${
                              speakingId === msg.id
                                ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300"
                                : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                            }`}
                            title={speakingId === msg.id ? "Stop reading" : "Read aloud"}
                          >
                            {speakingId === msg.id ? (
                              <>
                                <Square className="w-3 h-3 fill-current text-cyan-300" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Read</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {/* Retry button for failed user messages */}
                      {isUser && msg.status === "failed" && (
                        <div className="flex items-center gap-2 mt-1 px-1">
                          <button
                            type="button"
                            onClick={() => handleRetry(msg)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/20 transition"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Retry</span>
                          </button>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}

            {/* Thinking Animation */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-3.5 bg-slate-900/90 border border-slate-800/90 backdrop-blur-md px-4 py-3 rounded-2xl w-fit shadow-xl shadow-indigo-950/30"
              >
                <ThinkingOrb state="searching" size={32} theme="dark" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-slate-200">LifeSync is reasoning...</span>
                  <span className="text-[11px] text-slate-400">Processing document & generating solution</span>
                </div>
              </motion.div>
            )}
            </ChatErrorBoundary>
          </div>

          {/* ── BOTTOM COMPOSER AREA ── */}
          <div className="shrink-0 w-full p-4 border-t border-slate-800/80 bg-slate-900/60 backdrop-blur-xl">
            <div className="w-full max-w-4xl mx-auto flex flex-col space-y-2">
              {/* Attachment Preview Card (Before sending) */}
              {stagedAttachment && (
                <div className="flex items-center justify-between rounded-2xl border border-cyan-400/30 bg-slate-950/90 px-3.5 py-2.5 shadow-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    {stagedAttachment.type === "image" ? (
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/20 bg-slate-900">
                        <img
                          src={stagedAttachment.previewUrl}
                          alt="Staged preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400">
                        <FileText className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">
                        {stagedAttachment.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {(stagedAttachment.size / 1024).toFixed(1)} KB • Ready to send
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeStagedAttachment}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                    title="Remove attachment"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Error warning if attachment validation fails */}
              {attachmentError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{attachmentError}</span>
                </div>
              )}

              {/* Listening pill */}
              {isListening && (
                <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 w-fit text-xs text-red-300">
                  <ThinkingOrb state="listening" size={20} theme="dark" />
                  <span>Listening to speech... Speak clearly</span>
                </div>
              )}

              {/* Input Container */}
              <VoiceBeam
                stream={mic.stream}
                data-processing={isLoading ? "true" : "false"}
                colorVariant="ocean"
                theme="dark"
              >
                <div className="flex items-center space-x-2 bg-slate-950/90 border border-slate-800 focus-within:border-cyan-500/50 rounded-2xl p-2 transition shadow-inner">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      stagedAttachment
                        ? `Ask a question about ${stagedAttachment.name} (or press Enter to summarize)...`
                        : "Ask LifeSync AI anything, or attach a PDF/Image..."
                    }
                    rows={1}
                    className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 border-none outline-none resize-none px-3 py-1.5 text-sm max-h-32 min-h-[38px]"
                  />

                  {/* Send Button */}
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={isLoading || (!input.trim() && !stagedAttachment)}
                    className="inline-flex items-center justify-center shrink-0 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:opacity-35 disabled:cursor-not-allowed text-white p-2.5 transition shadow-md active:scale-95"
                    title="Send Message"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </VoiceBeam>

              {/* Toolbar Buttons */}
              <div className="flex items-center justify-between px-1 pt-1">
                <div className="flex items-center space-x-1.5">
                  <Magnetic strength={0.25} maxDistance={6} radius={50}>
                    <button
                      type="button"
                      onClick={() => pdfInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-sky-300 hover:bg-slate-800/60 border border-transparent hover:border-sky-500/20 transition"
                      title="Attach PDF Document"
                    >
                      <FileText className="w-4 h-4 text-sky-400" />
                      <span className="hidden sm:inline">Attach PDF</span>
                    </button>
                  </Magnetic>

                  <Magnetic strength={0.25} maxDistance={6} radius={50}>
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-violet-300 hover:bg-slate-800/60 border border-transparent hover:border-violet-500/20 transition"
                      title="Attach Image"
                    >
                      <ImageIcon className="w-4 h-4 text-violet-400" />
                      <span className="hidden sm:inline">Attach Image</span>
                    </button>
                  </Magnetic>

                  <Magnetic strength={0.25} maxDistance={6} radius={50}>
                    <button
                      type="button"
                      onClick={handleVoiceClick}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                        isListening
                          ? "bg-red-500/20 text-red-300 border border-red-500/30 animate-pulse"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                      }`}
                      title="Speech-to-Text"
                    >
                      <span>{isListening ? "🔴" : "🎤"}</span>
                      <span className="hidden sm:inline">Voice</span>
                    </button>
                  </Magnetic>
                </div>

                <div className="text-[11px] text-slate-500 hidden md:block">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono">Enter</kbd> to send • <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono">Shift+Enter</kbd> for new line
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* ── AI PERSONALIZATION SETTINGS MODAL ── */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setShowSettings(false);
              }}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-6 text-white shadow-2xl overflow-hidden"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      Personalization & Intelligence
                    </span>
                    <h2 className="text-xl font-extrabold text-white">AI Assistant Settings</h2>
                  </div>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-4 space-y-4 max-h-[65vh] overflow-y-auto pr-1">
                  {/* 1. Assistant Role Mode */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Assistant Specialization Mode
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => updateSetting("mode", "student")}
                        className={`rounded-xl border p-3 text-left transition ${
                          aiSettings.mode === "student"
                            ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                            : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <span className="block text-sm font-bold text-white">🎓 Student Mode</span>
                        <span className="block text-[11px] text-slate-400 mt-0.5">Academic Q&A, Coding & Exams</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateSetting("mode", "farmer")}
                        className={`rounded-xl border p-3 text-left transition ${
                          aiSettings.mode === "farmer"
                            ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                            : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <span className="block text-sm font-bold text-white">🌾 Farmer Mode</span>
                        <span className="block text-[11px] text-slate-400 mt-0.5">15 Indian Crops & Agronomy</span>
                      </button>
                    </div>
                  </div>

                  {/* 2. Response Language */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Preferred Response Language
                    </label>
                    <select
                      value={aiSettings.language}
                      onChange={(e) => updateSetting("language", e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs sm:text-sm text-white outline-none focus:border-cyan-400"
                    >
                      <option value="English">English (Standard)</option>
                      <option value="Hinglish">Hinglish (Hindi + English mix)</option>
                      <option value="Hindi">हिंदी (Hindi)</option>
                      <option value="Telugu">తెలుగు (Telugu)</option>
                      <option value="Tamil">தமிழ் (Tamil)</option>
                      <option value="Spanish">Español (Spanish)</option>
                    </select>
                  </div>

                  {/* 3. Explanation Depth */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Explanation Depth
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => updateSetting("depth", "detailed")}
                        className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                          aiSettings.depth === "detailed"
                            ? "border-indigo-400 bg-indigo-500/15 text-indigo-200"
                            : "border-slate-800 bg-slate-950 text-slate-400"
                        }`}
                      >
                        📖 Detailed & Step-by-Step
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSetting("depth", "concise")}
                        className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                          aiSettings.depth === "concise"
                            ? "border-indigo-400 bg-indigo-500/15 text-indigo-200"
                            : "border-slate-800 bg-slate-950 text-slate-400"
                        }`}
                      >
                        ⚡ Concise & Direct
                      </button>
                    </div>
                  </div>

                  {/* 4. Tone / Style */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      AI Response Style
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "academic", label: "Academic Tutor" },
                        { id: "engineer", label: "Engineer" },
                        { id: "agri", label: "Agronomist" },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => updateSetting("style", item.id)}
                          className={`rounded-xl border p-2 text-center text-xs font-medium transition ${
                            aiSettings.style === item.id
                              ? "border-purple-400 bg-purple-500/15 text-purple-200"
                              : "border-slate-800 bg-slate-950 text-slate-400"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 5. Privacy & Data Controls */}
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Privacy & History Controls
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={handleExportChat}
                        className="flex-1 rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 flex items-center justify-center gap-1.5 transition"
                      >
                        <Download className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Export Chat (.md)</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleClearHistoryConfirm}
                        className="flex-1 rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 flex items-center justify-center gap-1.5 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        <span>Clear History</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-white/10 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-md transition active:scale-95"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* VoiceRing Modal */}
        <AnimatePresence>
          {showVoiceRingModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative flex flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-950/90 p-8 shadow-2xl max-w-md w-full text-center"
              >
                <button
                  onClick={() => {
                    setShowVoiceRingModal(false);
                    mic.stop();
                  }}
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-900 border border-slate-800"
                >
                  ✕
                </button>

                <div className="mb-4">
                  <MetalBadge>LIBRARIES.DEV</MetalBadge>
                  <h3 className="mt-2 text-xl font-bold text-white">Voice Mode</h3>
                  <p className="text-xs text-slate-400">Sound-reactive spectrum ring assistant</p>
                </div>

                <div className="my-6 flex items-center justify-center min-h-[240px]">
                  <VoiceRing
                    size={220}
                    state={isLoading ? "processing" : mic.state === "live" ? "listening" : "idle"}
                    stream={mic.stream}
                    theme="dark"
                    hoverBend={true}
                  />
                </div>

                <div className="flex flex-col items-center gap-3 w-full">
                  <span className="text-xs font-medium text-slate-300">
                    {mic.state === "live"
                      ? "🎙️ Live — Speak to LifeSync..."
                      : isLoading
                      ? "⚡ Processing voice query..."
                      : "Tap button below to start voice capture"}
                  </span>

                  <div className="flex gap-3">
                    <MetalFx preset="chromatic" variant="button" strength={1}>
                      <button
                        onClick={mic.state === "live" ? mic.stop : mic.start}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-lg"
                      >
                        {mic.state === "live" ? "Stop Listening" : "Start Listening"}
                      </button>
                    </MetalFx>

                    <button
                      onClick={() => {
                        setShowVoiceRingModal(false);
                        mic.stop();
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold border border-slate-700"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default Chat;
