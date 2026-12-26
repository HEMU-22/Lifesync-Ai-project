import React, { useState, useRef, useEffect, useMemo } from "react";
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
  Search,
  ChevronDown,
  ChevronRight,
  X,
  Camera,
  Image as ImageIcon,
  Volume2,
  Square,
  Globe2,
  ShieldAlert,
} from "lucide-react";
import API from "../services/api";
import { ThinkingOrb } from "thinking-orbs";
import {
  SUPPORTED_LANGUAGES,
  FARM_I18N,
} from "../i18n/farmAssistTranslations";

const CATEGORY_ORDER = [
  "Vegetables",
  "Spices",
  "Cereals",
  "Pulses",
  "Oilseeds",
  "Cash crops",
  "Fruits",
];

const FALLBACK_SYMPTOMS = [
  "Brown circular leaf spots",
  "Yellow halos around spots",
  "White powdery patches",
  "Sudden daytime wilting",
  "Yellow leaf veins",
  "Water-soaked lesions",
];

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

const COMING_SOON_MESSAGE =
  "Disease data for this crop is not available yet. Please consult your local Krishi Vigyan Kendra.";

// Single helper used by dropdown, grid, search, headers, and Run AI Diagnosis button.
// Never defaults any crop to "full"; missing status is treated as "coming_soon".
function getEffectiveStatus(crop) {
  if (!crop || !crop.disease_data_status || !crop.diseaseCount || crop.diseaseCount <= 0) {
    return "coming_soon";
  }
  if (crop.disease_data_status === "full") return "full";
  if (crop.disease_data_status === "limited") return "limited";
  return "coming_soon";
}

/**
 * Re-encodes any uploaded photo through an HTML5 <canvas>:
 * - Always strips EXIF metadata (including GPS coordinates) for privacy.
 * - Compresses & resizes longest side to 1600px (JPEG quality 0.85) if > 10MB or > 1600px.
 */
function processImageStripExifAndCompress(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        const needsResize =
          Math.max(width, height) > MAX_IMAGE_DIMENSION ||
          file.size > MAX_UPLOAD_BYTES;

        if (needsResize && Math.max(width, height) > MAX_IMAGE_DIMENSION) {
          const scale = MAX_IMAGE_DIMENSION / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not available."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        // Re-encoding via canvas strips all EXIF/GPS metadata
        const outputMime =
          needsResize || file.size > 2 * 1024 * 1024
            ? "image/jpeg"
            : file.type === "image/png"
            ? "image/png"
            : "image/jpeg";
        const dataUrl = canvas.toDataURL(outputMime, 0.85);
        resolve({
          dataUrl,
          wasCompressed: needsResize,
          exifStripped: true,
        });
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode image file."));
    };

    img.src = objectUrl;
  });
}

export default function FarmAssist() {
  const navigate = useNavigate();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  // Selected UI / result language
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem("lifesync_farm_lang");
      if (saved && FARM_I18N[saved]) return saved;
    } catch {}
    return "en";
  });

  const t = FARM_I18N[lang] || FARM_I18N.en;

  const handleLanguageChange = (nextLang) => {
    if (!FARM_I18N[nextLang]) return;
    setLang(nextLang);
    try {
      localStorage.setItem("lifesync_farm_lang", nextLang);
    } catch {}
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Data-driven crop registry fetched from GET /api/farm/crops
  const [crops, setCrops] = useState([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsError, setCropsError] = useState("");

  const [selectedCrop, setSelectedCrop] = useState("tomato");
  const [searchQuery, setSearchQuery] = useState("");
  const [openCategories, setOpenCategories] = useState(() => ({
    Vegetables: true,
    Spices: true,
    Cereals: true,
    Pulses: false,
    Oilseeds: true,
    "Cash crops": false,
    Fruits: false,
  }));

  const [symptoms, setSymptoms] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState("");
  const [imageName, setImageName] = useState("");
  const [imageMetaBadges, setImageMetaBadges] = useState({
    exifStripped: false,
    wasCompressed: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [partialNote, setPartialNote] = useState("");
  const [error, setError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Stop TTS on unmount
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Load crop registry from backend single source of truth
  const loadCrops = async () => {
    try {
      setCropsLoading(true);
      setCropsError("");
      const res = await API.get("/farm/crops");
      if (res.data?.success && Array.isArray(res.data.crops)) {
        setCrops(res.data.crops);
        if (
          res.data.crops.length > 0 &&
          !res.data.crops.some((c) => c.id === selectedCrop)
        ) {
          const firstComplete =
            res.data.crops.find((c) => getEffectiveStatus(c) === "full") ||
            res.data.crops[0];
          setSelectedCrop(firstComplete.id);
        }
      } else {
        throw new Error("Invalid crop registry response.");
      }
    } catch (err) {
      console.error("Failed to fetch crop registry:", err);
      setCropsError("Could not load supported crops from the server.");
    } finally {
      setCropsLoading(false);
    }
  };

  useEffect(() => {
    loadCrops();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derived counts calculated strictly from getEffectiveStatus (same as card badges)
  const totalCrops = crops.length;
  const completeCount = useMemo(
    () => crops.filter((c) => getEffectiveStatus(c) === "full").length,
    [crops]
  );
  const limitedCount = useMemo(
    () => crops.filter((c) => getEffectiveStatus(c) === "limited").length,
    [crops]
  );

  // Selected crop record from registry
  const selectedCropObj = useMemo(
    () => crops.find((c) => c.id === selectedCrop) || null,
    [crops, selectedCrop]
  );

  const selectedStatus = selectedCropObj ? getEffectiveStatus(selectedCropObj) : null;
  const isComingSoon = Boolean(selectedCropObj && selectedStatus === "coming_soon");
  const isLimitedCrop = Boolean(selectedCropObj && selectedStatus === "limited");
  const activeSymptomChips = useMemo(() => {
    if (selectedCropObj?.symptomChips && selectedCropObj.symptomChips.length > 0) {
      return selectedCropObj.symptomChips;
    }
    return FALLBACK_SYMPTOMS;
  }, [selectedCropObj]);

  // Multilingual search filter (English, Telugu, Hindi, Tamil, Kannada, Category)
  const filteredCrops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return crops;
    return crops.filter((c) => {
      const haystack = [
        c.id,
        c.name_en,
        c.name_te,
        c.name_hi,
        c.name_ta,
        c.name_kn,
        c.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [crops, searchQuery]);

  // Group filtered crops by category in canonical order
  const groupedCategories = useMemo(() => {
    const groups = new Map();
    CATEGORY_ORDER.forEach((cat) => groups.set(cat, []));

    filteredCrops.forEach((crop) => {
      const cat = crop.category || "Vegetables";
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(crop);
    });

    return Array.from(groups.entries()).filter(([, list]) => list.length > 0);
  }, [filteredCrops]);

  const toggleCategory = (cat) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleSelectCrop = (cropId) => {
    const target = crops.find((c) => c.id === cropId);
    if (!target || getEffectiveStatus(target) === "coming_soon") {
      return;
    }
    setSelectedCrop(cropId);
    setError("");
    setDiagnosis(null);
    setPartialNote("");
  };

  const processSelectedFile = async (file) => {
    if (!file) return;

    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      setError(t.invalidImageType);
      return;
    }

    try {
      setError("");
      const { dataUrl, wasCompressed, exifStripped } =
        await processImageStripExifAndCompress(file);
      setImagePreview(dataUrl);
      setImageBase64(dataUrl);
      setImageName(file.name || "plant_photo.jpg");
      setImageMetaBadges({ exifStripped, wasCompressed });
    } catch (err) {
      console.error("Image processing failed:", err);
      setError(t.invalidImageType);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    // Reset input value so picking the same file twice still fires onChange
    e.target.value = "";
    if (!file) return;
    await processSelectedFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      await processSelectedFile(file);
    }
  };

  const handleDiagnose = async () => {
    if (!selectedCropObj) {
      setError("Please select a crop from the list.");
      return;
    }

    if (isComingSoon) {
      setError(COMING_SOON_MESSAGE);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setPartialNote("");
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }

      const payload = {
        crop: selectedCropObj.id,
        symptoms: symptoms.trim(),
        imageBase64: imageBase64 ? imageBase64.slice(0, 800000) : undefined,
        imageName: imageName || undefined,
      };

      const res = await API.post("/farm/diagnose", payload);
      if (res.data?.success && res.data.diagnosis) {
        setDiagnosis(res.data.diagnosis);
        setPartialNote(res.data.partialNote || "");
      } else {
        throw new Error(res.data?.message || "Diagnosis failed");
      }
    } catch (err) {
      console.error("Diagnosis request error:", err);
      setError(
        err.response?.data?.message ||
          "Could not analyze crop right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDiagnosis(null);
    setPartialNote("");
    setImagePreview(null);
    setImageBase64("");
    setImageName("");
    setImageMetaBadges({ exifStripped: false, wasCompressed: false });
    setSymptoms("");
    setError("");
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Resolve localized result fields from diagnosis.translations[lang].
  // Never silently display raw English when a non-English field is missing.
  const localizedDiagnosis = useMemo(() => {
    if (!diagnosis) return null;
    const tr = lang !== "en" ? diagnosis.translations?.[lang] : null;
    const isNonEn = lang !== "en";

    const missingFields = [];
    const hasName = !isNonEn || Boolean(tr?.name);
    const hasSummary = !isNonEn || Boolean(tr?.summary);
    const hasOrganic = !isNonEn || Boolean(tr?.organicRemedy);
    const hasPrevention =
      !isNonEn || (Array.isArray(tr?.prevention) && tr.prevention.length > 0);

    if (!hasName) missingFields.push("name");
    if (!hasSummary) missingFields.push("summary");
    if (!hasOrganic) missingFields.push("organicRemedy");
    if (!hasPrevention) missingFields.push("prevention");

    const cropName = diagnosis.cropNames?.[lang] || diagnosis.crop || "";
    const diseaseName = isNonEn
      ? tr?.name || null
      : diagnosis.disease;
    const summaryText = isNonEn
      ? tr?.summary || null
      : diagnosis.summary;
    const organicText = isNonEn
      ? tr?.organicRemedy || null
      : diagnosis.organicRemedy;
    const preventionList = isNonEn
      ? Array.isArray(tr?.prevention)
        ? tr.prevention
        : []
      : Array.isArray(diagnosis.prevention)
      ? diagnosis.prevention
      : diagnosis.prevention
      ? [diagnosis.prevention]
      : [];

    return {
      cropName,
      diseaseName,
      summaryText,
      organicText,
      preventionList,
      missingFields,
      hasName,
      hasSummary,
      hasOrganic,
      hasPrevention,
    };
  }, [diagnosis, lang]);

  // Text-to-Speech (Listen) in selected language (te-IN, hi-IN, ta-IN, kn-IN, en-IN)
  const handleToggleListen = () => {
    if (!("speechSynthesis" in window)) {
      setError(t.ttsUnsupported);
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!diagnosis || !localizedDiagnosis) return;

    window.speechSynthesis.cancel();
    const langMeta =
      SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];

    const severityText =
      diagnosis.severity && t.severityLevels[diagnosis.severity]
        ? `${t.severityLevels[diagnosis.severity]} ${t.severityLabel}.`
        : "";

    const speechParts = [
      `${localizedDiagnosis.cropName}. ${localizedDiagnosis.diseaseName || t.missingFieldNotice}.`,
      severityText,
      localizedDiagnosis.summaryText || t.missingFieldNotice,
      `${t.organicHeading}: ${localizedDiagnosis.organicText || t.missingFieldNotice}`,
      `${t.chemicalHeading}. ${t.chemicalSafetyWarning}`,
      localizedDiagnosis.preventionList.length > 0
        ? `${t.preventionHeading}: ${localizedDiagnosis.preventionList.join(". ")}`
        : "",
    ]
      .filter(Boolean)
      .join(" ");

    const utterance = new SpeechSynthesisUtterance(speechParts);
    utterance.lang = langMeta.speechLang;
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const isSearching = searchQuery.trim().length > 0;
  const hasRealConfidence =
    diagnosis &&
    typeof diagnosis.confidence === "number" &&
    Number.isFinite(diagnosis.confidence);
  const showLowConfidenceBanner =
    diagnosis &&
    (Boolean(diagnosis.lowConfidenceWarning) ||
      (hasRealConfidence && diagnosis.confidence < 60));

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#030712] text-slate-100 selection:bg-emerald-500/30">
      {/* ── Background Glow ────────────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-[550px] w-[550px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute top-[40%] right-[-100px] h-[600px] w-[600px] rounded-full bg-teal-600/10 blur-[160px]" />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-5 sm:py-8 md:px-8">
        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 border-b border-white/5 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-400/30 bg-emerald-950/40 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                🌾 Agricultural AI
              </span>
              <span className="text-xs font-semibold text-slate-300">
                {cropsLoading
                  ? "Loading crops..."
                  : `${totalCrops} Crops Supported`}
              </span>
              {!cropsLoading && totalCrops > 0 && (
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  {completeCount} with complete guidance • {limitedCount} limited
                </span>
              )}
            </div>
            <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
              FarmAssist{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                Plant Doctor
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              ICAR / SAU verified crop disease detection, biological remedies, and agricultural advisory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Switcher */}
            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-2.5 py-1.5">
              <Globe2 className="h-4 w-4 text-emerald-400" />
              <select
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value)}
                aria-label="Select display language"
                className="bg-transparent text-xs font-semibold text-white outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                    {l.native} ({l.label})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>

        {/* ── Main Diagnostic Studio ─────────────────────────── */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Column: Form & Inputs */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            {/* Step 1: Crop Selection */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Sprout className="h-4 w-4" /> Step 1: Select Affected Crop
                </span>
                <span className="text-xs font-medium text-slate-300">
                  {cropsLoading
                    ? "Loading..."
                    : `${completeCount} with complete guidance • ${totalCrops} total`}
                </span>
              </div>

              {/* Search + Quick Dropdown (Single Source of Truth) */}
              <div className="mt-4 grid gap-3 sm:grid-cols-12">
                <div className="relative sm:col-span-7">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search in English, తెలుగు, हिंदी, தமிழ், ಕನ್ನಡ..."
                    aria-label="Search crops"
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-9 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400 focus:bg-white/[0.08]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="sm:col-span-5">
                  <select
                    value={selectedCrop}
                    onChange={(e) => handleSelectCrop(e.target.value)}
                    aria-label="Select crop from dropdown"
                    disabled={cropsLoading || crops.length === 0}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-xs sm:text-sm text-white outline-none transition focus:border-emerald-400"
                  >
                    {crops.map((c) => {
                      const st = getEffectiveStatus(c);
                      return (
                        <option
                          key={c.id}
                          value={c.id}
                          disabled={st === "coming_soon"}
                        >
                          {c.name_en} ({c.name_te})
                          {st === "coming_soon"
                            ? " — Coming soon"
                            : st === "limited"
                            ? " — Limited data"
                            : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Loading / Error / Collapsible Category Grid */}
              {cropsLoading ? (
                <div className="mt-5 flex items-center justify-center gap-2 py-8 text-xs text-slate-400">
                  <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
                  <span>Loading verified crop registry...</span>
                </div>
              ) : cropsError ? (
                <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5 text-center">
                  <p className="text-xs text-rose-300">{cropsError}</p>
                  <button
                    type="button"
                    onClick={loadCrops}
                    className="rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    Retry
                  </button>
                </div>
              ) : groupedCategories.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-6 text-center text-xs text-slate-400">
                  No crops matched "{searchQuery}". Try another English, Telugu, Hindi, Tamil, or Kannada name.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {groupedCategories.map(([category, catCrops]) => {
                    const isOpen = isSearching || Boolean(openCategories[category]);
                    const catComplete = catCrops.filter(
                      (c) => getEffectiveStatus(c) === "full"
                    ).length;

                    return (
                      <div
                        key={category}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCategory(category)}
                          className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition hover:bg-white/[0.04]"
                        >
                          <span className="flex items-center gap-2 text-xs font-bold text-slate-100">
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-slate-400" />
                            )}
                            <span>{category}</span>
                          </span>
                          <span className="text-[11px] text-slate-300">
                            {catCrops.length} {catCrops.length === 1 ? "crop" : "crops"}
                            {catComplete > 0
                              ? ` • ${catComplete} with complete guidance`
                              : ""}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="grid grid-cols-2 gap-2 border-t border-white/5 p-3 sm:grid-cols-3 lg:grid-cols-5">
                            {catCrops.map((c) => {
                              const selected = selectedCrop === c.id;
                              const status = getEffectiveStatus(c);
                              const cropComingSoon = status === "coming_soon";
                              const cropLimited = status === "limited";

                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  disabled={cropComingSoon}
                                  aria-disabled={cropComingSoon}
                                  onClick={() => handleSelectCrop(c.id)}
                                  title={
                                    cropComingSoon ? COMING_SOON_MESSAGE : c.name_en
                                  }
                                  className={`relative flex min-w-0 flex-col items-center justify-between rounded-2xl border p-2.5 text-center transition-all ${
                                    cropComingSoon
                                      ? "cursor-not-allowed border-white/10 bg-slate-900/45 text-slate-200"
                                      : selected
                                      ? "border-emerald-400 bg-emerald-950/50 text-white ring-1 ring-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.25)]"
                                      : "border-white/10 bg-slate-900/60 text-slate-100 hover:border-white/25 hover:bg-slate-800/70"
                                  }`}
                                >
                                  <span
                                    className={`text-xl ${
                                      cropComingSoon ? "grayscale opacity-80" : ""
                                    }`}
                                  >
                                    {c.emoji || "🌱"}
                                  </span>
                                  <span className="mt-1 break-words text-[11px] font-bold leading-tight text-slate-100">
                                    {c.name_en.split(" (")[0]}
                                  </span>
                                  <span className="mt-0.5 break-words text-[10px] text-slate-300">
                                    {c.name_te}
                                  </span>

                                  {cropComingSoon && (
                                    <span className="mt-1.5 rounded-full border border-slate-500/80 bg-slate-800 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-100">
                                      Coming soon
                                    </span>
                                  )}
                                  {cropLimited && (
                                    <span className="mt-1.5 rounded-full border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-200">
                                      Limited data
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Status Banner for Selected Crop */}
              {selectedCropObj && isComingSoon && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-slate-600/50 bg-slate-900/80 p-3.5 text-xs text-slate-300">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="font-bold text-slate-200">
                      {selectedCropObj.name_en} ({selectedCropObj.name_te}) — Coming soon
                    </p>
                    <p className="mt-0.5 text-slate-400">{COMING_SOON_MESSAGE}</p>
                  </div>
                </div>
              )}

              {selectedCropObj && isLimitedCrop && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-3.5 text-xs text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <p className="font-bold text-amber-300">
                      {selectedCropObj.name_en} — Limited disease data
                    </p>
                    <p className="mt-0.5 text-amber-200/80">
                      Verified records for this crop are currently limited ({selectedCropObj.diseaseCount} verified disease{selectedCropObj.diseaseCount === 1 ? "" : "s"} from {selectedCropObj.source}). Diagnosis may be less complete.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Photo Upload (Camera + Gallery + Desktop Drag-and-Drop) & Symptoms */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 backdrop-blur-xl">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <UploadCloud className="h-4 w-4" /> Step 2: Upload Leaf Photo & Symptoms
              </span>

              {/* Separate hidden inputs: Camera (capture="environment") vs Gallery (no capture) */}
              <input
                type="file"
                ref={cameraInputRef}
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handleImageUpload}
                className="hidden"
              />
              <input
                type="file"
                ref={galleryInputRef}
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />

              {/* Two large (>= 56px tall, full width on mobile) Camera & Gallery buttons */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-[0.98]"
                >
                  <Camera className="h-5 w-5 shrink-0 text-emerald-300" />
                  <span>📷 {t.takePhoto}</span>
                </button>

                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-3 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/25 active:scale-[0.98]"
                >
                  <ImageIcon className="h-5 w-5 shrink-0 text-cyan-300" />
                  <span>🖼️ {t.chooseGallery}</span>
                </button>
              </div>

              {/* Desktop Drag-and-Drop Zone + Preview */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => galleryInputRef.current?.click()}
                className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
                  isDragging
                    ? "border-emerald-400 bg-emerald-950/40"
                    : "border-emerald-500/30 bg-emerald-950/15 hover:border-emerald-400/60 hover:bg-emerald-950/25"
                }`}
              >
                {imagePreview ? (
                  <div className="relative flex flex-col items-center">
                    <img
                      src={imagePreview}
                      alt="Uploaded Crop"
                      className="max-h-52 rounded-xl object-contain shadow-lg"
                    />
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                      {imageMetaBadges.exifStripped && (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          ✓ {t.exifStrippedBadge}
                        </span>
                      )}
                      {imageMetaBadges.wasCompressed && (
                        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                          ✓ {t.compressedBadge}
                        </span>
                      )}
                    </div>
                    <span className="mt-2 block text-xs font-bold text-emerald-400">
                      {t.clickToChangePhoto}
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                      <UploadCloud className="h-6 w-6" />
                    </div>
                    <p className="mt-2.5 text-xs sm:text-sm font-semibold text-slate-200">
                      {t.dragDropHint}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {t.photoFormatsHint}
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

                {/* Crop-Specific Quick Symptom Chips */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeSymptomChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setSymptoms((prev) => {
                          if (!prev.trim()) return chip;
                          if (prev.toLowerCase().includes(chip.toLowerCase())) return prev;
                          return `${prev}, ${chip}`;
                        })
                      }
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
                  type="button"
                  disabled={
                    loading ||
                    cropsLoading ||
                    !selectedCropObj ||
                    isComingSoon ||
                    (selectedCropObj.diseaseCount || 0) === 0
                  }
                  onClick={handleDiagnose}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.35)] transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {cropsLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Loading Crop Registry...
                    </>
                  ) : loading ? (
                    <>
                      <ThinkingOrb state="weaving" size={20} theme="light" />
                      Analyzing with Agronomy AI...
                    </>
                  ) : isComingSoon ? (
                    <>
                      <Info className="h-4 w-4" />
                      Disease Data Coming Soon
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
                    type="button"
                    onClick={handleReset}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Multilingual Diagnosis Results */}
          <div className="min-w-0 lg:col-span-5">
            <AnimatePresence mode="wait">
              {diagnosis && localizedDiagnosis ? (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4 rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-5 sm:p-6 backdrop-blur-2xl shadow-[0_0_40px_rgba(16,185,129,0.15)]"
                >
                  {/* Card Language Switcher + Listen (TTS) Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex flex-wrap items-center gap-1">
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => handleLanguageChange(l.code)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                            lang === l.code
                              ? "bg-emerald-500 text-slate-950"
                              : "bg-white/5 text-slate-300 hover:bg-white/10"
                          }`}
                        >
                          {l.native}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleListen}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        isSpeaking
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : "border-white/15 bg-white/5 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300"
                      }`}
                    >
                      {isSpeaking ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          <span>{t.stopListeningButton}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>{t.listenButton}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Missing Translation Banner listing exact missing fields */}
                  {localizedDiagnosis.missingFields.length > 0 && (
                    <div className="flex items-start gap-2 rounded-xl border border-sky-400/30 bg-sky-950/30 px-3 py-2 text-[11px] text-sky-200">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                      <div>
                        <p className="font-semibold">{t.missingFieldNotice}</p>
                        <p className="mt-0.5 text-sky-300/90">
                          {t.missingFieldPrefix}:{" "}
                          {localizedDiagnosis.missingFields
                            .map((f) => t.fieldNames?.[f] || f)
                            .join(", ")}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Disease Header + Severity (hidden if missing) + Honest Confidence */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        {localizedDiagnosis.cropName}
                      </span>
                      <h2 className="mt-1 break-words text-lg sm:text-xl font-black text-white">
                        {localizedDiagnosis.diseaseName || t.missingFieldNotice}
                      </h2>
                    </div>
                    <div className="shrink-0 text-right">
                      {diagnosis.severity && t.severityLevels[diagnosis.severity] && (
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            diagnosis.severity === "Critical"
                              ? "border border-rose-500/40 bg-rose-500/20 text-rose-300"
                              : diagnosis.severity === "High"
                              ? "border border-amber-500/40 bg-amber-500/20 text-amber-300"
                              : "border border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                          }`}
                        >
                          {t.severityLevels[diagnosis.severity]} {t.severityLabel}
                        </span>
                      )}
                      <p className="mt-1.5 text-xs font-semibold text-slate-300">
                        {hasRealConfidence
                          ? `${diagnosis.confidence}% ${t.confidenceEstimated}`
                          : t.confidenceNotAvailable}
                      </p>
                    </div>
                  </div>

                  {/* Low Confidence / Expert Consultation Warning */}
                  {showLowConfidenceBanner && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/35 px-3.5 py-2.5 text-xs text-rose-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <div>
                        <p className="font-bold text-rose-300">
                          {t.expertConsultTitle}
                        </p>
                        <p className="mt-0.5 leading-relaxed">
                          {t.lowConfidenceDefault}
                        </p>
                      </div>
                    </div>
                  )}

                  {partialNote && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{t.partialDataNote}</span>
                    </div>
                  )}

                  {/* Clean Source & last_verified line */}
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-slate-200">
                    <span className="font-bold text-emerald-400">
                      {t.sourcePrefix}:
                    </span>
                    <span className="break-words">
                      {diagnosis.sourceName || diagnosis.sources?.[0] || "ICAR / SAU"}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-300">
                      {diagnosis.last_verified
                        ? `${t.verifiedOn} ${diagnosis.last_verified}`
                        : t.verificationPending}
                    </span>
                  </div>

                  {/* Summary */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-200">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {t.summaryHeading}
                    </p>
                    <p>{localizedDiagnosis.summaryText || t.missingFieldNotice}</p>
                  </div>

                  {/* Organic, Biological & Cultural Remedies */}
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                      <Leaf className="h-4 w-4 shrink-0" /> {t.organicHeading}
                    </div>
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-200">
                      {localizedDiagnosis.organicText || t.missingFieldNotice}
                    </p>
                  </div>

                  {/* Chemical Options (verify on product label) + Mandatory Safety Notice */}
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-950/25 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                      <Beaker className="h-4 w-4 shrink-0" /> {t.chemicalHeading}
                    </div>

                    {Array.isArray(diagnosis.chemicalOptions) &&
                    diagnosis.chemicalOptions.length > 0 ? (
                      <ul className="space-y-2.5">
                        {diagnosis.chemicalOptions.map((opt, idx) => {
                          const isReferLabel =
                            !opt.dose || /refer to (product )?label/i.test(opt.dose);
                          const displayProduct =
                            lang === "te"
                              ? opt.product_te || `(${opt.product})`
                              : opt.product;
                          const displayDose = isReferLabel
                            ? t.referToLabelDose
                            : lang === "te"
                            ? opt.dose_te || t.referToLabelDose
                            : lang === "en"
                            ? opt.dose
                            : `(${opt.dose})`;
                          const hasPhi =
                            typeof opt.pre_harvest_interval_days === "number";

                          return (
                            <li
                              key={`${opt.product}-${idx}`}
                              className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs space-y-1.5"
                            >
                              <p className="font-bold text-white break-words">
                                {displayProduct}
                              </p>
                              <p className="text-amber-200">
                                <span className="font-semibold">{t.doseLabel}:</span>{" "}
                                {displayDose}
                              </p>
                              <p className="text-[11px] text-slate-300">
                                <span className="font-semibold">{t.phiLabel}:</span>{" "}
                                {hasPhi
                                  ? `${opt.pre_harvest_interval_days} ${t.phiDaysUnit}`
                                  : t.phiCheckLabel}
                              </p>
                              {lang === "te" &&
                              opt.expert_reviewed_te &&
                              opt.usage_te ? (
                                <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-2 text-[11px] text-slate-200 space-y-1">
                                  <p>
                                    <span className="font-semibold text-emerald-300">
                                      {t.usageLabel}:
                                    </span>{" "}
                                    {opt.usage_te}
                                  </p>
                                  {opt.precautions_te && (
                                    <p>
                                      <span className="font-semibold text-amber-300">
                                        {t.precautionsLabel}:
                                      </span>{" "}
                                      {opt.precautions_te}
                                    </p>
                                  )}
                                  {opt.reviewer_te && (
                                    <p className="text-[10px] text-slate-400">
                                      {t.reviewedByLabel}: {opt.reviewer_te}
                                      {opt.reviewed_date_te
                                        ? ` (${opt.reviewed_date_te})`
                                        : ""}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="text-[11px] text-slate-300">
                                  {t.usageNotExpertReviewed}
                                </p>
                              )}
                              <p className="text-[11px] text-slate-400">
                                {opt.registration_number
                                  ? `${t.registrationLabel}: ${opt.registration_number}${
                                      opt.registration_source
                                        ? ` (${opt.registration_source})`
                                        : ""
                                    }`
                                  : t.checkRegistrationNote}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-xs leading-relaxed text-slate-200">
                        {t.referToLabelDose}
                      </p>
                    )}

                    {/* Fixed Safety Block in selected language on every chemical section */}
                    <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-950/30 p-3 text-[11px] leading-relaxed text-rose-100">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                      <span>{t.chemicalSafetyWarning}</span>
                    </div>
                  </div>

                  {/* Prevention */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" /> {t.preventionHeading}
                    </div>
                    {localizedDiagnosis.preventionList.length > 0 ? (
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
                        {localizedDiagnosis.preventionList.map((p, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-cyan-400">•</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-slate-300">
                        {t.missingFieldNotice}
                      </p>
                    )}
                  </div>

                  {/* Disclaimer */}
                  <div className="flex items-start gap-2 rounded-xl bg-white/5 p-3 text-[11px] text-slate-300">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span>{t.disclaimerDefault}</span>
                  </div>
                </motion.div>
              ) : loading ? (
                <div className="flex h-full min-h-[350px] flex-col items-center justify-center rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-8 text-center backdrop-blur-2xl shadow-[0_0_40px_rgba(16,185,129,0.15)]">
                  <ThinkingOrb state="weaving" size={64} theme="dark" />
                  <h3 className="mt-4 text-lg font-bold text-white">
                    Analyzing Crop Symptoms...
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
                    Agronomy AI is evaluating pathogen patterns, risk severity, and ICAR guidelines.
                  </p>
                </div>
              ) : (
                <div className="flex h-full min-h-[350px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center backdrop-blur-xl">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10 text-3xl">
                    🌱
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">
                    Diagnostic Report Ready to Generate
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
                    Select a crop with verified disease data and click Run AI Diagnosis to receive tailored disease identification and ICAR-verified remedy steps.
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
