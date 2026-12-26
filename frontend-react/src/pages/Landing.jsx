import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Magnetic from "../components/Magnetic";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Sprout,
  CloudRain,
  Stethoscope,
  CircleDot,
  Newspaper,
  Smile,
  Globe2,
  Menu,
  UserRound,
  Leaf,
  CheckCircle2,
  Clock3,
} from "lucide-react";

const features = [
  { icon: GraduationCap, title: "Smart Student\nPortal", status: "Available", available: true, color: "text-blue-600", bg: "bg-blue-100" },
  { icon: Leaf, title: "AI Farmer\nAssistant", status: "Available", available: true, color: "text-green-600", bg: "bg-green-100" },
  { icon: CloudRain, title: "Live\nWeather", status: "Available", available: true, color: "text-sky-500", bg: "bg-sky-100" },
  { icon: Sprout, title: "AI Crop\nDoctor", status: "Available", available: true, color: "text-green-600", bg: "bg-green-100" },
  { icon: CircleDot, title: "Live\nCricket", status: "Coming Soon", available: false, color: "text-orange-500", bg: "bg-orange-100" },
  { icon: Newspaper, title: "Live\nNews", status: "Coming Soon", available: false, color: "text-purple-600", bg: "bg-purple-100" },
  { icon: Smile, title: "Multilingual\nAI Chat", status: "Available", available: true, color: "text-blue-600", bg: "bg-blue-100" },
];

export default function Landing() {
  const navigate = useNavigate();
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const goToWorkspace = () => navigate(token ? "/dashboard" : "/login");

  return (
    <main className="min-h-screen overflow-hidden bg-[#eaf4ff] text-[#071b49]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/15 bg-[#041b3b]/95 text-white shadow-lg backdrop-blur-md">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="LifeSync AI home">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 text-white shadow-md">
              <BookOpen className="h-7 w-7" />
            </span>
            <span className="text-xl font-extrabold tracking-tight sm:text-2xl">
              LifeSync <span className="text-cyan-300">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-bold lg:flex">
            <a href="#home" className="border-b-2 border-cyan-300 pb-2 text-white">Home</a>
            <a href="#features" className="pb-2 text-white/85 transition hover:text-cyan-300">Features</a>
            <a href="#about" className="pb-2 text-white/85 transition hover:text-cyan-300">About</a>
            <a href="#contact" className="pb-2 text-white/85 transition hover:text-cyan-300">Contact</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button className="hidden items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold sm:flex">
              <Globe2 className="h-4 w-4" /> English <span aria-hidden="true">⌄</span>
            </button>
            <Link to="/login" className="rounded-full border border-cyan-400 px-5 py-2 text-sm font-bold transition hover:bg-cyan-400/15">
              Login
            </Link>
            <Link to="/register" className="hidden rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold shadow-lg transition hover:bg-blue-500 sm:inline-flex">
              Get Started
            </Link>
            <button className="rounded-lg p-2 lg:hidden" aria-label="Menu">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero: campus and farm */}
      <section id="home" className="relative isolate min-h-[650px] overflow-hidden bg-[#06376b] pb-8 pt-8 text-white sm:min-h-[700px] sm:pt-10">
        <div className="absolute inset-0 -z-20 grid grid-cols-2">
          <img
            src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=85"
            alt=""
            className="h-full w-full object-cover object-center"
          />
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85"
            alt=""
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-blue-700/65 via-blue-900/55 to-[#052c59]/90" />
        <div className="absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-sky-500/25 to-transparent" />

        <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
          <div className="mx-auto max-w-5xl text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/20 bg-blue-900/50 px-4 py-2 text-xs font-bold shadow-lg backdrop-blur sm:text-sm">
              <span className="text-green-300">✦</span> Education <span className="text-cyan-200">×</span>
              <span className="text-green-300">✦</span> Agriculture <span className="text-cyan-200">×</span>
              <span className="text-green-300">✦</span> AI Intelligence
            </div>
            <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight drop-shadow-lg sm:text-5xl lg:text-6xl">
              One Intelligent Platform.
              <span className="block text-cyan-300">Smarter Learning. <span className="text-lime-300">Better Farming.</span></span>
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-base font-medium leading-relaxed text-white/95 drop-shadow sm:text-lg">
              LifeSync AI connects students and farmers with intelligent tools, real-time information, and AI-powered assistance.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a href="#features" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#071b49] shadow-xl transition hover:-translate-y-0.5">
                Explore Platform <ArrowRight className="h-4 w-4" />
              </a>
              <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-extrabold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-blue-500">
                <UserRound className="h-5 w-5" /> Student Login
              </Link>
              <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-extrabold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-green-500">
                <Leaf className="h-5 w-5" /> Farmer Login
              </Link>
            </div>
          </div>

          {/* Weather preview */}
          <div className="mx-auto mt-7 flex max-w-5xl justify-end sm:mt-5">
            <div className="flex items-center gap-3 rounded-2xl border border-white/30 bg-blue-800/75 px-4 py-3 shadow-2xl backdrop-blur-md">
              <CloudRain className="h-10 w-10 text-cyan-100" />
              <div>
                <div className="text-2xl font-black leading-none">28°C</div>
                <div className="mt-1 text-xs font-semibold text-white/90">Weather preview · Light rain</div>
              </div>
            </div>
          </div>

          {/* Portal cards with Magnetic UI */}
          <div className="mx-auto mt-7 grid max-w-5xl gap-4 md:grid-cols-2">
            <Magnetic strength={0.12} maxDistance={10} radius={250} className="w-full flex h-full" glow={true}>
              <button onClick={goToWorkspace} className="w-full group flex min-h-[132px] items-center gap-4 rounded-3xl border border-blue-200 bg-gradient-to-r from-sky-100/95 to-blue-200/95 p-4 text-left text-[#071b49] shadow-[0_18px_35px_rgba(0,30,90,0.25)] transition hover:-translate-y-1 sm:p-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-700">
                  <GraduationCap className="h-12 w-12" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-lg font-black sm:text-xl"><GraduationCap className="h-5 w-5 text-blue-600" /> Student Portal</div>
                  <p className="mt-2 text-sm font-medium leading-snug">Academic dashboard, attendance, timetable, assignments, exams.</p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition group-hover:translate-x-1"><ArrowRight className="h-5 w-5" /></span>
              </button>
            </Magnetic>

            <Magnetic strength={0.12} maxDistance={10} radius={250} className="w-full flex h-full" glow={true}>
              <button onClick={goToWorkspace} className="w-full group flex min-h-[132px] items-center gap-4 rounded-3xl border border-green-200 bg-gradient-to-r from-green-100/95 to-emerald-200/95 p-4 text-left text-[#071b49] shadow-[0_18px_35px_rgba(0,30,90,0.25)] transition hover:-translate-y-1 sm:p-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-green-500/15 text-green-700">
                  <Sprout className="h-12 w-12" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-lg font-black sm:text-xl"><Leaf className="h-5 w-5 text-green-600" /> Farmer Assist</div>
                  <p className="mt-2 text-sm font-medium leading-snug">Weather intelligence, crop doctor, farming assistance, AI farmer chat.</p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition group-hover:translate-x-1"><ArrowRight className="h-5 w-5" /></span>
              </button>
            </Magnetic>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gradient-to-b from-[#d9edff] via-[#eef7ff] to-[#f7fbff] px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-[1500px]">
          <div className="text-center">
            <div className="mx-auto flex max-w-xl items-center justify-center gap-4">
              <span className="h-1 w-14 rounded-full bg-blue-500" />
              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Platform Features</h2>
              <span className="h-1 w-14 rounded-full bg-blue-500" />
            </div>
            <p className="mt-2 text-sm font-medium text-[#29456d] sm:text-base">A unified platform with AI-powered tools for students and farmers.</p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="flex min-h-[160px] flex-col items-center justify-between rounded-3xl border border-white bg-white/80 px-3 py-4 text-center shadow-[0_8px_18px_rgba(38,108,190,0.13)] transition hover:-translate-y-1 hover:shadow-[0_14px_25px_rgba(38,108,190,0.2)] sm:min-h-[175px] sm:px-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${feature.bg} ${feature.color}`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="mt-3 whitespace-pre-line text-sm font-black leading-tight text-[#0b1c3e] sm:text-base">{feature.title}</h3>
                  <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${feature.available ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}`}>
                    {feature.available ? <CheckCircle2 className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}
                    {feature.status}
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* About / contact */}
      <section id="about" className="bg-white px-5 py-12 text-center sm:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-black sm:text-3xl">One platform for campus and agriculture</h2>
          <p className="mt-3 leading-relaxed text-slate-600">LifeSync AI brings academic tools and farmer-focused assistance together in one accessible workspace.</p>
          <div id="contact" className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/login" className="rounded-full bg-blue-600 px-6 py-3 font-bold text-white transition hover:bg-blue-500">Login to LifeSync AI</Link>
            <Link to="/register" className="rounded-full border border-blue-200 px-6 py-3 font-bold text-blue-700 transition hover:bg-blue-50">Create Account</Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#041b3b] px-5 py-6 text-center text-sm text-white/75">
        © {new Date().getFullYear()} LifeSync AI. Designed for students and farmers.
      </footer>
    </main>
  );
}

