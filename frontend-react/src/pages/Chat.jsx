import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { motion, AnimatePresence } from "framer-motion";

import API from "../services/api";
import { logActivity } from "../services/activity";

const Chat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: "1",
      sender: "ai",
      text: "Hello! I am **LifeSync Premium**, your AI assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState(["Hello", "Python", "React"]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [typingMessageId, setTypingMessageId] = useState(null);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);
  const pdfInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const typingTimerRef = useRef(null);
  const imageUrlsRef = useRef(new Set());

  const scrollToBottom = (behavior = "smooth") => {
    const container = messagesContainerRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
  };

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container || !shouldAutoScrollRef.current) return;

    // Only scroll the chat's own scroll area.
    // Never use scrollIntoView(), because it can move the whole page.
    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    });
  }, [messages, isLoading]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const distanceFromBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight;

      // Keep automatic scrolling enabled only when the user is already
      // close to the bottom. If they scroll up, new messages won't force
      // them back to the bottom.
      shouldAutoScrollRef.current = distanceFromBottom < 120;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }

      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      imageUrlsRef.current.clear();
    };
  }, []);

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

  const typeAIMessage = (fullText) => {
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
        fullText.length > 1200 ? 5 : fullText.length > 500 ? 4 : 3;

      position = Math.min(position + chunkSize, fullText.length);

      setMessages((prev) =>
        prev.map((message) =>
          message.id === messageId
            ? { ...message, text: fullText.slice(0, position) }
            : message
        )
      );

      if (position < fullText.length) {
        typingTimerRef.current = window.setTimeout(typeNextChunk, 14);
      } else {
        typingTimerRef.current = null;
        setTypingMessageId(null);
      }
    };

    typeNextChunk();
  };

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
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-speech-error`,
          sender: "ai",
          text: "🔊 Voice playback is not supported in this browser. Please use Google Chrome or Microsoft Edge.",
        },
      ]);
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
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setSpeakingId(messageId);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading || typingMessageId) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentQuery = input;
    logActivity("chat", `AI Chat - ${currentQuery}`, "/chat");
    setInput("");
    setIsLoading(true);

    try {
      const apiClient = API || axios;
      const response = await apiClient.post("/chat", { message: currentQuery });

      let replyText = "No response text received.";
      if (response?.data) {
        if (typeof response.data.reply === "string") {
          replyText = response.data.reply;
        } else if (response.data.choices && response.data.choices[0]?.message?.content) {
          replyText = response.data.choices[0].message.content;
        } else if (typeof response.data.message === "string") {
          replyText = response.data.message;
        } else if (typeof response.data === "string") {
          replyText = response.data;
        }
      }

      setIsLoading(false);
      typeAIMessage(replyText);
    } catch (error) {
      setIsLoading(false);
      typeAIMessage(
        "⚠️ **Error:** Failed to connect to the server. Please try again later."
      );
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleHistoryClick = (item) => {
    imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    imageUrlsRef.current.clear();

    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setTypingMessageId(null);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }

    shouldAutoScrollRef.current = true;

    const starterMessages = {
      Hello: {
        id: `${Date.now()}-hello`,
        sender: "ai",
        text: "Hello! 👋 I’m LifeSync Premium. What would you like to work on today?",
      },
      Python: {
        id: `${Date.now()}-python`,
        sender: "ai",
        text: "🐍 Python workspace opened. Ask me for Python code, debugging, data analysis, or explanations.",
      },
      React: {
        id: `${Date.now()}-react`,
        sender: "ai",
        text: "⚛️ React workspace opened. Ask me about React components, hooks, Tailwind CSS, routing, or debugging.",
      },
    };

    setMessages([starterMessages[item] || starterMessages.Hello]);
    setInput("");

    requestAnimationFrame(() => {
      messagesContainerRef.current?.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const handleNewChat = () => {
    imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    imageUrlsRef.current.clear();

    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setTypingMessageId(null);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }

    shouldAutoScrollRef.current = true;
    setMessages([
      {
        id: Date.now().toString(),
        sender: "ai",
        text: "Started a new conversation! What would you like to explore next?",
      },
    ]);
  };

  const handlePdfUpload = async (e) => {
  const file = e.target.files?.[0];

  if (!file) return;

  if (file.type !== "application/pdf") {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: "ai",
        text: "❌ Please select a valid PDF file.",
      },
    ]);
    return;
  }

  const formData = new FormData();
  formData.append("pdf", file);

  setMessages((prev) => [
    ...prev,
    {
      id: Date.now().toString(),
      sender: "user",
      text: `📄 Uploading **${file.name}**...`,
    },
  ]);

  setIsLoading(true);

  try {
    const response = await API.post("/upload-pdf", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const data = response.data;
    logActivity("document", `PDF - ${file.name}`, "/chat");

    const summary =
      data?.summary ||
      "PDF uploaded successfully, but no summary was returned.";

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: "ai",
        text: `## 📄 PDF Ready\n\n**${file.name}** has been uploaded and analyzed successfully.\n\n${summary}\n\n💬 **You can now ask me questions about this PDF.**`,
      },
    ]);
  } catch (error) {
    console.error("PDF Upload Error:", error);

    const errorMessage =
      error?.response?.data?.error ||
      "PDF upload failed. Please try again.";

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: "ai",
        text: `❌ **PDF Upload Failed**\n\n${errorMessage}`,
      },
    ]);
  } finally {
    setIsLoading(false);
    e.target.value = "";
  }
};
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "ai",
          text: "❌ Please select a valid image file.",
        },
      ]);
      e.target.value = "";
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    imageUrlsRef.current.add(imageUrl);

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: "user",
        text: `🖼️ **${file.name}**`,
        imageUrl,
        imageName: file.name,
      },
    ]);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "ai",
          text: `✅ **Image uploaded successfully!**\n\nI can see **${file.name}** attached to this conversation. What would you like me to do with it?`,
        },
      ]);
    }, 300);

    e.target.value = "";
  };

  const handleVoiceClick = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "ai",
          text: "🎤 Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge.",
        },
      ]);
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
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript || "";
      }

      if (transcript.trim()) {
        setInput(transcript.trim());
      }
    };

    recognition.onerror = (event) => {
      console.error("LifeSync voice recognition error:", event.error);

      let message = "🎤 Voice input could not start.";

      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        message =
          "🎤 Microphone permission is blocked. Click the 🔒 icon near localhost, allow Microphone, then try again.";
      } else if (event.error === "no-speech") {
        message = "🎤 I didn't hear anything. Please try speaking again.";
      } else if (event.error === "audio-capture") {
        message = "🎤 No microphone was detected. Check your microphone connection.";
      } else if (event.error === "network") {
        message = "🎤 Voice recognition needs a network connection. Please try again.";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "ai",
          text: message,
        },
      ]);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error("LifeSync microphone start error:", error);
      setIsListening(false);
      recognitionRef.current = null;
    }
  };

  const handleEmojiClick = () => {
    setInput((prev) => prev + " 😊");
  };

  const copyToClipboard = (codeText, index) => {
    navigator.clipboard.writeText(codeText);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <>
      {/* LIFESYNC_ZOOM_FIX: keeps the full chat UI usable at 100%-200% browser zoom */}
      <style>{`
        html, body, #root {
          width: 100%;
          height: 100%;
          min-width: 0;
          min-height: 0;
          margin: 0;
          overflow: hidden;
        }

        #root {
          isolation: isolate;
        }

        .lifesync-shell {
          width: 100%;
          height: 100dvh;
          min-height: 100dvh;
          min-width: 0;
          display: flex;
          overflow: hidden;
        }

        .lifesync-main {
          min-width: 0;
          min-height: 0;
          flex: 1 1 auto;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .lifesync-messages {
          min-height: 0;
          flex: 1 1 auto;
          overflow-y: auto;
          overflow-x: hidden;
          overscroll-behavior: contain;
        }

        .lifesync-composer {
          flex: 0 0 auto;
          width: 100%;
          max-width: 100%;
        }

        @media (max-width: 900px) {
          .lifesync-sidebar-desktop {
            width: 16rem !important;
          }
        }

        @media (max-width: 640px) {
          .lifesync-sidebar-desktop {
            width: min(82vw, 18rem) !important;
          }
        }

        /* Browser zoom 125%-200% effectively reduces CSS viewport width.
           Prevent fixed-width children from forcing horizontal overflow. */
        button, textarea, input, img, pre, code {
          max-width: 100%;
        }

        textarea {
          min-width: 0;
        }

        .lifesync-messages,
        .lifesync-sidebar-scroll {
          scrollbar-width: thin;
          scrollbar-gutter: stable;
          -webkit-overflow-scrolling: touch;
        }

        .lifesync-messages > * {
          min-width: 0;
          max-width: 100%;
        }

        .lifesync-messages img,
        .lifesync-messages table,
        .lifesync-messages pre {
          max-width: 100%;
        }

        @media (max-height: 700px) {
          .lifesync-composer {
            padding-top: 8px;
            padding-bottom: 8px;
          }
        }

        @media (max-width: 700px) {
          .lifesync-messages {
            padding-left: 12px;
            padding-right: 12px;
          }

          .lifesync-composer {
            padding-left: 10px;
            padding-right: 10px;
          }
        }
      `}</style>
    <div className="lifesync-shell relative flex h-[100dvh] min-h-0 w-full min-w-0 overflow-hidden bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Aurora Gradient Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-indigo-900/30 via-purple-900/20 to-transparent blur-[120px] animate-pulse" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-tl from-blue-900/30 via-emerald-900/20 to-transparent blur-[120px] animate-pulse" />
      </div>

      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={pdfInputRef}
        onChange={handlePdfUpload}
        accept=".pdf"
        className="hidden"
      />
      <input
        type="file"
        ref={imageInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Sidebar */}
      <aside
        className={`relative z-20 flex flex-col justify-between h-full min-h-0 shrink-0 bg-slate-900/60 backdrop-blur-xl border-r border-slate-800/80 transition-all duration-300 ${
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
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center space-x-2 active:scale-95"
          >
            <span className="text-xl leading-none">+</span>
            {isSidebarOpen && <span>New Chat</span>}
          </button>

          {/* History Items */}
          <div className="lifesync-sidebar-scroll mt-8 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain space-y-2 pr-1">
            {isSidebarOpen && (
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">
                Recent Conversations
              </p>
            )}
            {history.map((item, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => handleHistoryClick(item)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors duration-150 flex items-center space-x-3 text-sm truncate"
              >
                <svg
                  className="w-4 h-4 shrink-0 text-slate-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
                {isSidebarOpen && <span className="truncate">{item}</span>}
              </button>
            ))}
          </div>

          {/* Sidebar Bottom */}
          <div className="pt-4 border-t border-slate-800/80 space-y-1">
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors text-sm"
            >
              <svg
                className="w-5 h-5 text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              {isSidebarOpen && <span>Settings</span>}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-sm"
            >
              <svg
                className="w-5 h-5 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              {isSidebarOpen && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Settings Modal */}
      {showSettings && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowSettings(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lifesync-settings-title"
            className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-6 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  LifeSync Premium
                </p>
                <h2 id="lifesync-settings-title" className="mt-1 text-2xl font-bold">
                  Settings
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="rounded-xl bg-white/10 px-3 py-2 text-slate-300 transition hover:bg-white/15 hover:text-white"
                aria-label="Close settings"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="font-semibold">💎 Premium Interface</p>
                <p className="mt-1 text-sm text-slate-400">
                  LifeSync Premium dark aurora interface is active.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-full rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:bg-white/[0.08]"
              >
                <p className="font-semibold">🌌 Appearance</p>
                <p className="mt-1 text-sm text-slate-400">
                  Dark mode is currently enabled.
                </p>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 py-3 font-bold text-slate-950 transition active:scale-[0.98]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="lifesync-main relative z-10 flex-1 min-w-0 min-h-0 flex flex-col h-full overflow-hidden bg-transparent">
        {/* Header */}
        <header className="h-16 min-h-16 shrink-0 border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent flex items-center gap-1.5">
                💎 LifeSync Premium
              </h1>
              <p className="text-xs text-slate-400">Your Premium AI Assistant</p>
            </div>
          </div>
        </header>

        {/* Chat Messages */}
        <div
          ref={messagesContainerRef}
          className="lifesync-messages flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain p-4 md:p-6 space-y-6"
        >
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => {
              const isUser = msg.sender === "user";
              return (
                <motion.div
                  key={msg.id || index}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  {/* AI Header indicator */}
                  {!isUser && (
                    <div className="flex items-center space-x-2 mb-1.5 px-1">
                      <span className="text-sm">🤖</span>
                      <span className="text-xs font-semibold text-cyan-400 tracking-wide">
                        LifeSync Premium
                      </span>
                    </div>
                  )}

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 shadow-xl text-sm leading-relaxed ${
                      typingMessageId === msg.id
                        ? "ring-1 ring-cyan-400/10"
                        : ""
                    } ${
                      isUser
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none"
                        : "bg-slate-900/70 border border-slate-800 backdrop-blur-md text-slate-200 rounded-tl-none"
                    }`}
                  >
                    {isUser && msg.imageUrl && (
                      <div className="mb-3">
                        <div className="mb-2 flex items-center gap-2 text-xs text-white/80">
                          <span>🖼️</span>
                          <span className="max-w-[260px] truncate">
                            {msg.imageName || "Uploaded image"}
                          </span>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-white/20 bg-black/20">
                          <img
                            src={msg.imageUrl}
                            alt={msg.imageName || "Uploaded image"}
                            className="block max-h-[420px] w-auto max-w-full rounded-xl object-contain"
                            loading="lazy"
                            draggable="false"
                          />
                        </div>
                      </div>
                    )}

                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        code({ node, inline, className, children, ...props }) {
                          const match = /language-(\w+)/.exec(className || "");
                          const codeString = String(children).replace(/\n$/, "");
                          const codeIndex = `${msg.id}-${index}`;

                          return !inline && match ? (
                            <div className="relative my-3 rounded-lg overflow-hidden border border-slate-700/80 bg-slate-950">
                              <div className="flex items-center justify-between px-4 py-1.5 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
                                <span>{match[1]}</span>
                                <button
                                  onClick={() => copyToClipboard(codeString, codeIndex)}
                                  className="hover:text-white transition-colors"
                                >
                                  {copiedIndex === codeIndex ? "Copied!" : "Copy Code"}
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
                        table({ children }) {
                          return (
                            <div className="overflow-x-auto my-3">
                              <table className="min-w-full divide-y divide-slate-800 border border-slate-800 rounded-lg text-left">
                                {children}
                              </table>
                            </div>
                          );
                        },
                        thead({ children }) {
                          return <thead className="bg-slate-800/50">{children}</thead>;
                        },
                        th({ children }) {
                          return (
                            <th className="px-3 py-2 text-xs font-semibold text-slate-300">
                              {children}
                            </th>
                          );
                        },
                        td({ children }) {
                          return (
                            <td className="px-3 py-2 text-xs border-t border-slate-800/60 text-slate-300">
                              {children}
                            </td>
                          );
                        },
                        ul({ children }) {
                          return <ul className="list-disc list-inside my-2 space-y-1">{children}</ul>;
                        },
                        ol({ children }) {
                          return <ol className="list-decimal list-inside my-2 space-y-1">{children}</ol>;
                        },
                        a({ href, children }) {
                          return (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-400 hover:underline"
                            >
                              {children}
                            </a>
                          );
                        },
                        img({ src, alt }) {
                          return (
                            <img
                              src={src}
                              alt={alt || "Image"}
                              loading="lazy"
                              className="max-w-full max-h-[420px] h-auto rounded-xl my-2 border border-slate-700 object-contain"
                            />
                          );
                        },
                      }}
                    >
                      {msg.text || (typingMessageId === msg.id ? "▌" : "")}
                    </ReactMarkdown>
                  </div>

                  {!isUser && msg.text && (
                    <div className="flex items-center gap-2 mt-2 px-1">
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg.id, msg.text)}
                        disabled={typingMessageId === msg.id}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-all ${
                          speakingId === msg.id
                            ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300"
                            : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-cyan-400/40 hover:text-cyan-300 hover:bg-slate-800/70"
                        } disabled:opacity-40`}
                        title={
                          speakingId === msg.id
                            ? "Stop listening"
                            : "Listen to AI response"
                        }
                      >
                        <span>{speakingId === msg.id ? "⏹️" : "🔊"}</span>
                        <span>{speakingId === msg.id ? "Stop" : "Listen"}</span>
                      </button>

                      {typingMessageId === msg.id && (
                        <span className="text-[11px] text-slate-500 animate-pulse">
                          Generating response...
                        </span>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Thinking Animation */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center space-x-3 bg-slate-900/60 border border-slate-800/80 backdrop-blur-md px-4 py-3 rounded-2xl w-fit"
            >
              <span className="text-sm">🤖</span>
              <div className="flex space-x-1.5">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                <div
                  className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
                  style={{ animationDelay: "0.15s" }}
                />
                <div
                  className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                  style={{ animationDelay: "0.3s" }}
                />
              </div>
              <span className="text-xs text-slate-400 font-medium">LifeSync is thinking...</span>
            </motion.div>
          )}
          <div ref={messagesEndRef} aria-hidden="true" />
        </div>

        {/* Bottom Input Area */}
        <div className="lifesync-composer shrink-0 w-full p-4 border-t border-slate-800/80 bg-slate-900/50 backdrop-blur-xl">
          <div className="w-full max-w-5xl mx-auto flex flex-col space-y-2">
            {/* Input Row */}
            <div className="flex items-center space-x-2 bg-slate-950/80 border border-slate-800 rounded-2xl p-2 focus-within:border-indigo-500/50 transition-all shadow-inner">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message here..."
                rows={1}
                className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 border-none outline-none resize-none px-3 py-1.5 text-sm max-h-32 min-h-[38px]"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white p-2.5 rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center shrink-0"
              >
                <span>🚀</span>
              </button>
            </div>

            {/* Attachments & Actions */}
            <div className="flex items-center space-x-1 px-1 pt-1">
              <button
                onClick={handleEmojiClick}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors text-sm flex items-center space-x-1"
                title="Add Emoji"
              >
                <span>😊</span>
              </button>
              <button
                onClick={() => pdfInputRef.current?.click()}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors text-sm flex items-center space-x-1"
                title="Upload PDF"
              >
                <span>📄</span>
              </button>
              <button
                onClick={() => imageInputRef.current?.click()}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors text-sm flex items-center space-x-1"
                title="Upload Image"
              >
                <span>🖼</span>
              </button>
              <button
                onClick={handleVoiceClick}
                className={`p-2.5 rounded-lg transition-all text-base flex items-center justify-center min-w-10 min-h-10 ${
                  isListening
                    ? "bg-red-500/20 text-red-300 ring-2 ring-red-400/40 animate-pulse"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
                title={isListening ? "Stop Voice Input" : "Voice Input"}
                aria-label={isListening ? "Stop voice input" : "Start voice input"}
              >
                <span>{isListening ? "🔴" : "🎤"}</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
    </>
  );
};

export default Chat;