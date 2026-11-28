import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Sprout,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Leaf,
  RefreshCw,
  Sparkles,
  Info,
  Beaker,
} from "lucide-react";
import API from "../services/api";

const CROPS = [
  { id: "tomato", name: "Tomato (Tamatar)", icon: "🍅" },
  { id: "chilli", name: "Chilli (Mirchi)", icon: "🌶️" },
  { id: "brinjal", name: "Brinjal (Baingan)", icon: "🍆" },
  { id: "potato", name: "Potato (Aloo)", icon: "🥔" },
  { id: "okra", name: "Okra (Bhindi)", icon: "🌱" },
  { id: "onion", name: "Onion (Pyaaz)", icon: "🧅" },
  { id: "cabbage", name: "Cabbage (Patta Gobhi)", icon: "🥬" },
  { id: "cauliflower", name: "Cauliflower (Phool Gobhi)", icon: "🥦" },
  { id: "cucumber", name: "Cucumber (Kheera)", icon: "🥒" },
  { id: "beans", name: "Beans (French Beans)", icon: "🫘" },
  { id: "peas", name: "Peas (Matar)", icon: "🟢" },
  { id: "spinach", name: "Spinach (Palak)", icon: "🌿" },
  { id: "groundnut", name: "Groundnut (Moongphali)", icon: "🥜" },
  { id: "rice", name: "Rice (Paddy/Dhan)", icon: "🌾" },
  { id: "maize", name: "Maize (Corn/Makka)", icon: "🌽" },
];

const QUICK_SYMPTOMS = [
  "Brown circular leaf spots",
  "Curled yellow leaves",
  "White powdery patches",
  "Sudden daytime wilting",
  "Yellow leaf veins",
  "Water-soaked lesions",
  "Ragged whorl holes",
  "Reddish-brown rust pustules",
];

export default function FarmAssist() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedCrop, setSelectedCrop] = useState("tomato");
  const [symptoms, setSymptoms] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState("");
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [error, setError] = useState("");

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (PNG, JPG, WebP)");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setImageBase64(reader.result);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const handleDiagnose = async () => {
    if (!selectedCrop && !symptoms && !imageBase64) {
      setError("Please select a crop or specify symptoms / upload a photo.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        crop: selectedCrop,
        symptoms: symptoms.trim(),
        imageBase64: imageBase64 ? imageBase64.slice(0, 500000) : undefined,
      };

      const res = await API.post("/farm/diagnose", payload);
      if (res.data?.success && res.data.diagnosis) {
        setDiagnosis(res.data.diagnosis);
      } else {
        throw new Error(res.data?.message || "Diagnosis failed");
      }
    } catch (err) {
      console.error("Diagnosis request error:", err);
      setError(
        err.response?.data?.message ||
          "Could not analyze crop right now. Showing botanical guide."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDiagnosis(null);
    setImagePreview(null);
    setImageBase64("");
    setSymptoms("");
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-emerald-500/30">
      {/* ── Background Glow ────────────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-[550px] w-[550px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute top-[40%] right-[-100px] h-[600px] w-[600px] rounded-full bg-teal-600/10 blur-[160px]" />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-5 py-8 md:px-8">
        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 border-b border-white/5 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-emerald-400/30 bg-emerald-950/40 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                🌾 Agricultural AI
              </span>
              <span className="text-xs font-semibold text-slate-400">15 Crops Supported</span>
            </div>
            <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
              FarmAssist <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Plant Doctor</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Instant AI disease detection, biological remedies, and agricultural advisory.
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

        {/* ── Main Diagnostic Studio ─────────────────────────── */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Column: Form & Inputs */}
          <div className="space-y-6 lg:col-span-7">
            {/* Step 1: Crop Selection */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Sprout className="h-4 w-4" /> Step 1: Select Affected Crop
                </span>
                <span className="text-xs text-slate-500 font-medium">{CROPS.length} available</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                {CROPS.map((c) => {
                  const selected = selectedCrop === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCrop(c.id)}
                      className={`flex flex-col items-center justify-center rounded-2xl border p-3 text-center transition-all ${
                        selected
                          ? "border-emerald-400 bg-emerald-950/40 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.25)]"
                          : "border-white/5 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      <span className="text-2xl">{c.icon}</span>
                      <span className="mt-1.5 text-xs font-bold leading-tight">{c.name.split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Photo Upload & Symptoms */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <UploadCloud className="h-4 w-4" /> Step 2: Upload Leaf Photo & Symptoms
              </span>

              {/* Upload Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500/30 bg-emerald-950/15 p-6 text-center transition hover:border-emerald-400/60 hover:bg-emerald-950/25"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Uploaded Crop"
                      className="max-h-52 rounded-xl object-contain shadow-lg"
                    />
                    <span className="mt-2 block text-xs font-bold text-emerald-400">
                      Click to change photo
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                      <UploadCloud className="h-7 w-7" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-white">
                      Click or drag photo of infected leaf/fruit
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Supports PNG, JPG, WebP up to 10MB
                    </p>
                  </>
                )}
              </div>

              {/* Symptoms Input */}
              <div className="mt-5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Observed Symptoms / Description
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="e.g. Dark spots on lower leaves with yellow halos, curling upwards..."
                  rows={3}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400 focus:bg-white/[0.08]"
                />

                {/* Quick Chips */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {QUICK_SYMPTOMS.map((chip, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSymptoms((prev) => (prev ? `${prev}, ${chip}` : chip))}
                      className="rounded-lg border border-white/5 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <div className="mt-6 flex gap-3">
                <button
                  disabled={loading}
                  onClick={handleDiagnose}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.35)] transition hover:brightness-110 active:scale-95 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Analyzing with Agronomy AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Run AI Diagnosis
                    </>
                  )}
                </button>

                {(diagnosis || imagePreview) && (
                  <button
                    onClick={handleReset}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Diagnosis Results */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              {diagnosis ? (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-5 rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-6 backdrop-blur-2xl shadow-[0_0_40px_rgba(16,185,129,0.15)]"
                >
                  {/* Status Banner */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        {diagnosis.crop}
                      </span>
                      <h2 className="mt-1 text-xl font-black text-white">
                        {diagnosis.disease}
                      </h2>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          diagnosis.severity === "Critical"
                            ? "border border-rose-500/40 bg-rose-500/20 text-rose-300"
                            : diagnosis.severity === "High"
                            ? "border border-amber-500/40 bg-amber-500/20 text-amber-300"
                            : "border border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {diagnosis.severity} Severity
                      </span>
                      <p className="mt-1 text-xs text-slate-400 font-bold">
                        {diagnosis.confidence}% Estimated Assessment
                      </p>
                    </div>
                  </div>

                  {/* Scientific Reference */}
                  <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300">
                    <span className="font-bold text-emerald-400">Reference:</span>
                    <span>{diagnosis.reference || "ICAR & TNAU Agritech Guidelines (CIBRC Compliant)"}</span>
                  </div>

                  {/* Summary */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300 leading-relaxed">
                    {diagnosis.summary}
                  </div>

                  {/* Organic Remedies */}
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                      <Leaf className="h-4 w-4" /> Organic & Biological Remedy
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200">
                      {diagnosis.organicRemedy}
                    </p>
                  </div>

                  {/* Chemical Treatment */}
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                      <Beaker className="h-4 w-4" /> Chemical Treatment (Approved)
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200">
                      {diagnosis.chemicalTreatment}
                    </p>
                  </div>

                  {/* Prevention */}
                  {diagnosis.prevention && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
                        <CheckCircle2 className="h-4 w-4" /> Preventive Care
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                        {Array.isArray(diagnosis.prevention) ? (
                          diagnosis.prevention.map((p, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-cyan-400">•</span>
                              <span>{p}</span>
                            </li>
                          ))
                        ) : (
                          <li>{diagnosis.prevention}</li>
                        )}
                      </ul>
                    </div>
                  )}

                  {/* Disclaimer */}
                  <div className="flex items-start gap-2 rounded-xl bg-white/5 p-3 text-[11px] text-slate-400">
                    <Info className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>{diagnosis.disclaimer}</span>
                  </div>
                </motion.div>
              ) : (
                <div className="flex h-full min-h-[350px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center backdrop-blur-xl">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10 text-3xl">
                    🌱
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">
                    Diagnostic Report Ready to Generate
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
                    Select your crop and click Run AI Diagnosis to receive tailored disease identification and dosage-accurate remedy steps.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
