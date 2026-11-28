import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import {
  MdEmail,
  MdLock,
  MdVisibility,
  MdVisibilityOff,
} from "react-icons/md";

import API from "../services/api";
import Background from "../components/Background";
import GlassCard from "../components/GlassCard";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // 3-second premium intro
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const loginUser = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    try {
      const res = await API.post("/auth/login", {
        email,
        password,
      });

      
localStorage.setItem("token", res.data.token);
localStorage.setItem("user", JSON.stringify(res.data.user));
console.log("Login response:", {
  ...res.data,
  token: "[HIDDEN]"
});

      toast.success("Login Successful 🎉");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Login Failed"
      );
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#0f172a",
            color: "#fff",
            border: "1px solid rgba(34,211,238,0.3)",
          },
        }}
      />

      {/* ================================
          3 SECOND LIFESYNC INTRO
      ================================= */}
      {showIntro && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#020617]">
          
          {/* Aurora background */}
          <div className="absolute inset-0">
            <div className="absolute w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-[120px] animate-pulse -top-40 -left-40" />
            <div className="absolute w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] -bottom-40 -right-40 animate-pulse" />
            <div className="absolute w-[350px] h-[350px] bg-purple-600/10 rounded-full blur-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>

          {/* Main logo */}
          <div className="relative z-10 flex flex-col items-center">

            {/* AI Orb */}
            <div className="relative w-32 h-32 flex items-center justify-center animate-logo-enter">

              {/* Outer rings */}
              <div className="absolute inset-0 rounded-full border border-cyan-400/30 animate-spin-slow" />

              <div className="absolute inset-3 rounded-full border border-indigo-400/30 animate-spin-reverse" />

              {/* Glow */}
              <div className="absolute inset-6 rounded-full bg-cyan-400/20 blur-xl animate-pulse" />

              {/* Core */}
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 shadow-[0_0_50px_rgba(34,211,238,0.7)] flex items-center justify-center animate-core">

                <span className="text-4xl">
                  🤖
                </span>
              </div>
            </div>

            {/* Brand */}
            <div className="mt-7 text-center animate-text-enter">
              <h1 className="text-4xl md:text-5xl font-bold tracking-wide">
                <span className="text-white">
                  LifeSync
                </span>{" "}
                <span className="text-cyan-400">
                  AI
                </span>
              </h1>

              <p className="mt-2 text-sm tracking-[0.35em] uppercase text-slate-400">
                Your Premium AI Assistant
              </p>
            </div>

            {/* Loading line */}
            <div className="mt-8 w-48 h-1 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 animate-loading-line" />
            </div>

            <p className="mt-4 text-xs text-slate-500 animate-pulse">
              Initializing LifeSync...
            </p>
          </div>

          <style>{`
            @keyframes logoEnter {
              0% {
                opacity: 0;
                transform: scale(0.3);
              }
              60% {
                opacity: 1;
                transform: scale(1.08);
              }
              100% {
                opacity: 1;
                transform: scale(1);
              }
            }

            @keyframes textEnter {
              0% {
                opacity: 0;
                transform: translateY(20px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }

            @keyframes core {
              0%, 100% {
                transform: scale(1);
                box-shadow: 0 0 30px rgba(34,211,238,0.4);
              }
              50% {
                transform: scale(1.08);
                box-shadow: 0 0 70px rgba(34,211,238,0.8);
              }
            }

            @keyframes spinSlow {
              from {
                transform: rotate(0deg);
              }
              to {
                transform: rotate(360deg);
              }
            }

            @keyframes spinReverse {
              from {
                transform: rotate(360deg);
              }
              to {
                transform: rotate(0deg);
              }
            }

            @keyframes loadingLine {
              0% {
                width: 0%;
              }
              100% {
                width: 100%;
              }
            }

            .animate-logo-enter {
              animation: logoEnter 1s ease-out forwards;
            }

            .animate-text-enter {
              animation: textEnter 0.8s ease-out 0.5s both;
            }

            .animate-core {
              animation: core 1.5s ease-in-out infinite;
            }

            .animate-spin-slow {
              animation: spinSlow 4s linear infinite;
            }

            .animate-spin-reverse {
              animation: spinReverse 3s linear infinite;
            }

            .animate-loading-line {
              animation: loadingLine 2.7s ease-in-out forwards;
            }
          `}</style>
        </div>
      )}

      {/* ================================
          LOGIN PAGE
      ================================= */}
      <div
        className={`min-h-screen transition-all duration-700 ${
          showIntro
            ? "opacity-0 scale-[0.98]"
            : "opacity-100 scale-100"
        }`}
      >
        <Background />

        <div className="min-h-screen flex items-center justify-center p-6">

          <GlassCard>

            {/* Logo */}
            <div className="text-center">

              <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_35px_rgba(34,211,238,0.35)]">
                <span className="text-3xl">
                  🤖
                </span>
              </div>

              <h1 className="text-4xl font-bold text-center text-white">
                LifeSync{" "}
                <span className="text-cyan-400">
                  AI
                </span>
              </h1>

              <p className="text-center text-gray-300 mt-2">
                Welcome Back
              </p>

              <p className="text-center text-xs text-cyan-400/70 mt-1">
                Your Premium AI Assistant
              </p>

            </div>

            {/* Login Form */}
            <form
              onSubmit={loginUser}
              className="space-y-5 mt-8"
            >

              {/* Email */}
              <div className="relative">

                <MdEmail
                  className="absolute left-3 top-3 text-cyan-400"
                  size={22}
                />

                <input
                  type="email"
                  placeholder="Email"
                  autoComplete="email"
                  className="w-full rounded-xl bg-white/10 border border-white/20 pl-10 pr-4 py-3 text-white outline-none transition-all duration-300 focus:border-cyan-400 focus:bg-white/15 focus:ring-2 focus:ring-cyan-400/20 placeholder:text-gray-400"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                />

              </div>

              {/* Password */}
              <div className="relative">

                <MdLock
                  className="absolute left-3 top-3 text-cyan-400"
                  size={22}
                />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Password"
                  autoComplete="current-password"
                  className="w-full rounded-xl bg-white/10 border border-white/20 pl-10 pr-12 py-3 text-white outline-none transition-all duration-300 focus:border-cyan-400 focus:bg-white/15 focus:ring-2 focus:ring-cyan-400/20 placeholder:text-gray-400"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-3 text-cyan-400 hover:text-cyan-300 transition"
                >
                  {showPassword ? (
                    <MdVisibilityOff size={22} />
                  ) : (
                    <MdVisibility size={22} />
                  )}
                </button>

              </div>

              {/* Login Button */}
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:via-blue-400 hover:to-indigo-500 transition-all duration-300 py-3 font-semibold text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 active:scale-[0.98]"
              >
                Login
              </button>

            </form>

          </GlassCard>

        </div>
      </div>
    </>
  );
}

export default Login;