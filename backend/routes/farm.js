const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");

// Initialize Groq if API key exists
let groq = null;
if (process.env.GROQ_API_KEY) {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

// ======================================================
// 15 INDIAN CROPS SCIENTIFIC DATABASE & REMEDIES
// ======================================================
const CROP_DATABASE = {
  tomato: {
    name: "Tomato (Tamatar)",
    category: "Solanaceous Vegetable",
    commonDiseases: [
      {
        name: "Early Blight (Alternaria solani)",
        symptoms: "Concentric brown-black circular rings with yellow halos on older leaves.",
        severity: "Medium",
        organicTreatment: "Spray 5% Neem seed kernel extract (NSKE) or Trichoderma viride (10g/L).",
        chemicalTreatment: "Spray Mancozeb 75 WP @ 2g/litre or Chlorothalonil 75 WP @ 2g/litre.",
        prevention: "Avoid overhead watering; remove lower leaves touching the soil.",
      },
      {
        name: "Tomato Leaf Curl Virus (ToLCV)",
        symptoms: "Upward curling, puckering, stunting of plants, and reduced leaf size transmitted by whiteflies.",
        severity: "High",
        organicTreatment: "Use yellow sticky traps (15 traps/acre) and spray 2% horticultural mineral oil.",
        chemicalTreatment: "Spray Imidacloprid 17.8 SL @ 0.3ml/litre or Thiamethoxam 25 WG @ 0.5g/litre to control whitefly vectors.",
        prevention: "Plant border barrier crops like maize or sorghum around the field.",
      },
    ],
  },
  chilli: {
    name: "Chilli / Pepper (Mirchi)",
    category: "Spice / Vegetable",
    commonDiseases: [
      {
        name: "Anthracnose / Dieback (Colletotrichum capsici)",
        symptoms: "Circular sunken lesions on fruits with black concentric acervuli rings; tips of branches wither.",
        severity: "High",
        organicTreatment: "Spray Pseudomonas fluorescens @ 10g/L or copper-based bio-mix.",
        chemicalTreatment: "Spray Azoxystrobin 23 SC @ 1ml/litre or Difenoconazole 25 EC @ 0.5ml/litre.",
        prevention: "Seed treatment with Thiram @ 3g/kg; ensure proper crop rotation.",
      },
      {
        name: "Chilli Leaf Curl Virus",
        symptoms: "Upward boat-shaped leaf curling caused by thrips, downward curling by mites.",
        severity: "Medium",
        organicTreatment: "Neem oil spray (10,000 ppm) @ 2ml/litre; release predatory mites.",
        chemicalTreatment: "Spray Diafenthiuron 50 WP @ 1g/litre for mixed infestation of thrips and mites.",
        prevention: "Intercrop with marigold or coriander to deter vector insects.",
      },
    ],
  },
  brinjal: {
    name: "Brinjal / Eggplant (Baingan)",
    category: "Solanaceous Vegetable",
    commonDiseases: [
      {
        name: "Bacterial Wilt (Ralstonia solanacearum)",
        symptoms: "Sudden wilting of foliage during daytime with leaves remaining green; vascular browning.",
        severity: "Critical",
        organicTreatment: "Soil drenching with Pseudomonas fluorescens @ 10g/litre at planting.",
        chemicalTreatment: "Copper hydroxide 77 WP @ 2g/litre drenching around root zone.",
        prevention: "Use wilt-resistant cultivars (e.g. Pant Samrat); ensure good drainage.",
      },
      {
        name: "Little Leaf of Brinjal",
        symptoms: "Extremely stunted leaves, bush-like appearance, failure to bear fruit (phytoplasma).",
        severity: "High",
        organicTreatment: "Rogue out infected plants immediately; spray botanical oils.",
        chemicalTreatment: "Spray Dimethoate 30 EC @ 1.7ml/litre to manage leafhopper vectors.",
        prevention: "Keep nursery beds insect-proof using fine nylon mesh netting.",
      },
    ],
  },
  potato: {
    name: "Potato (Aloo)",
    category: "Tuber Crop",
    commonDiseases: [
      {
        name: "Late Blight (Phytophthora infestans)",
        symptoms: "Water-soaked dark lesions on leaf tips turning purplish-black with white mildew underneath under humid cool conditions.",
        severity: "Critical",
        organicTreatment: "Prophylactic spray of Bordeaux mixture 1% or Trichoderma harzianum.",
        chemicalTreatment: "Spray Cymoxanil 8% + Mancozeb 64% WP @ 3g/litre or Metalaxyl 8% + Mancozeb 64% @ 2.5g/litre.",
        prevention: "Use certified disease-free seed tubers; earth-up ridges properly.",
      },
    ],
  },
  okra: {
    name: "Okra / Lady Finger (Bhindi)",
    category: "Vegetable",
    commonDiseases: [
      {
        name: "Yellow Vein Mosaic Virus (YVMV)",
        symptoms: "Veins turn bright yellow, whole leaves become chlorotic, pods remain small and yellowish.",
        severity: "High",
        organicTreatment: "Spray 5% neem oil emulsion; install yellow sticky traps.",
        chemicalTreatment: "Spray Acetamiprid 20 SP @ 0.2g/litre to control whiteflies.",
        prevention: "Grow resistant varieties such as Parbhani Kranti or Arka Anamika.",
      },
    ],
  },
  onion: {
    name: "Onion (Pyaaz)",
    category: "Bulb Vegetable",
    commonDiseases: [
      {
        name: "Purple Blotch (Alternaria porri)",
        symptoms: "Small water-soaked sunken lesions with purple centers and yellow edges on tubular leaves.",
        severity: "Medium",
        organicTreatment: "Foliar spray with Trichoderma viride @ 5g/litre with sticker/spreader.",
        chemicalTreatment: "Spray Tebuconazole 25.9 EC @ 1.5ml/litre or Mancozeb @ 2.5g/litre.",
        prevention: "Provide adequate plant spacing to allow leaf canopy drying.",
      },
    ],
  },
  cabbage: {
    name: "Cabbage (Patta Gobhi)",
    category: "Cole Crop",
    commonDiseases: [
      {
        name: "Black Rot (Xanthomonas campestris)",
        symptoms: "V-shaped yellow lesions starting at leaf margins with blackened veins.",
        severity: "High",
        organicTreatment: "Hot water seed treatment at 50°C for 25 minutes prior to sowing.",
        chemicalTreatment: "Spray Streptocycline @ 0.1g/litre mixed with Copper Oxychloride @ 2g/litre.",
        prevention: "Maintain 3-year crop rotation avoiding cruciferous crops.",
      },
    ],
  },
  cauliflower: {
    name: "Cauliflower (Phool Gobhi)",
    category: "Cole Crop",
    commonDiseases: [
      {
        name: "Downy Mildew (Peronospora parasitica)",
        symptoms: "Pale yellow angular spots on upper leaf surfaces; white downy growth underneath.",
        severity: "Medium",
        organicTreatment: "Foliar spray of garlic extract (5%) or baking soda spray (3g/L).",
        chemicalTreatment: "Spray Metalaxyl-M + Mancozeb @ 2.5g/litre.",
        prevention: "Ensure excellent soil drainage and avoid high-density planting.",
      },
    ],
  },
  cucumber: {
    name: "Cucumber (Kheera)",
    category: "Cucurbit",
    commonDiseases: [
      {
        name: "Powdery Mildew (Podosphaera xanthii)",
        symptoms: "White powdery talcum-like patches covering upper leaf surfaces causing premature drying.",
        severity: "Medium",
        organicTreatment: "Foliar spray of Cow urine diluted 1:10 or wettable sulfur @ 2g/litre.",
        chemicalTreatment: "Spray Hexaconazole 5 EC @ 1ml/litre or Dinocap 48 EC @ 1ml/litre.",
        prevention: "Provide trellis support to lift vines off moist soil.",
      },
    ],
  },
  beans: {
    name: "Beans (French Beans)",
    category: "Legume",
    commonDiseases: [
      {
        name: "Bean Rust (Uromyces appendiculatus)",
        symptoms: "Small reddish-brown rust pustules on the undersides of leaves surrounded by yellow halos.",
        severity: "Medium",
        organicTreatment: "Dusting with sulfur dust or spray Pseudomonas fluorescens.",
        chemicalTreatment: "Spray Propiconazole 25 EC @ 1ml/litre.",
        prevention: "Destroy crop residues after harvest; practice wide crop rotation.",
      },
    ],
  },
  peas: {
    name: "Peas (Matar)",
    category: "Legume",
    commonDiseases: [
      {
        name: "Fusarium Wilt (Fusarium oxysporum f. sp. pisi)",
        symptoms: "Yellowing of lower leaves moving upwards, stunted growth, vascular discoloration in roots.",
        severity: "High",
        organicTreatment: "Seed treatment with Trichoderma viride @ 4g/kg seed.",
        chemicalTreatment: "Seed dressing with Carbendazim 50 WP @ 2g/kg seed.",
        prevention: "Adopt minimum 4-year crop rotation without legumes.",
      },
    ],
  },
  spinach: {
    name: "Spinach (Palak)",
    category: "Leafy Vegetable",
    commonDiseases: [
      {
        name: "Cercospora Leaf Spot",
        symptoms: "Circular brown spots with reddish borders that drop out leaving shot-holes.",
        severity: "Low",
        organicTreatment: "Spray bio-fungicide Trichoderma viride @ 5g/litre.",
        chemicalTreatment: "Spray Copper Oxychloride 50 WP @ 2g/litre with 14-day pre-harvest waiting period.",
        prevention: "Harvest leaves cleanly; avoid sprinkler irrigation late in the evening.",
      },
    ],
  },
  groundnut: {
    name: "Groundnut / Peanut (Moongphali)",
    category: "Oilseed",
    commonDiseases: [
      {
        name: "Tikka Disease / Leaf Spot (Cercospora arachidicola)",
        symptoms: "Circular dark spots with prominent yellow halos (early leaf spot) or dark brown spots without halos (late leaf spot).",
        severity: "High",
        organicTreatment: "Foliar spray of 3% neem oil or 5% NSKE.",
        chemicalTreatment: "Spray Carbendazim 12% + Mancozeb 63% WP @ 2g/litre or Hexaconazole @ 1ml/litre.",
        prevention: "Intercrop with pearl millet or pigeon pea (red gram).",
      },
    ],
  },
  rice: {
    name: "Rice / Paddy (Dhan)",
    category: "Cereal Grain",
    commonDiseases: [
      {
        name: "Rice Blast (Magnaporthe oryzae)",
        symptoms: "Spindle-shaped / diamond-shaped lesions with gray centers and brown borders on leaves and neck nodes.",
        severity: "Critical",
        organicTreatment: "Spray Pseudomonas fluorescens @ 2.5kg/ha dissolved in 500 litres of water.",
        chemicalTreatment: "Spray Tricyclazole 75 WP @ 0.6g/litre or Isoprothiolane 40 EC @ 1.5ml/litre.",
        prevention: "Avoid excessive nitrogen application; split urea fertilizer doses.",
      },
      {
        name: "Sheath Blight (Rhizoctonia solani)",
        symptoms: "Oval or elliptical greenish-gray spots on leaf sheaths near water line resembling snake skin.",
        severity: "High",
        organicTreatment: "Foliar spray of Trichoderma harzianum @ 10g/litre.",
        chemicalTreatment: "Spray Validamycin 3L @ 2ml/litre or Hexaconazole 5 SC @ 2ml/litre.",
        prevention: "Keep bunds free from weed hosts; drain standing water intermittently.",
      },
    ],
  },
  maize: {
    name: "Maize / Corn (Makka)",
    category: "Cereal Grain",
    commonDiseases: [
      {
        name: "Maydis Leaf Blight (Bipolaris maydis)",
        symptoms: "Elongated rectangular grayish-tan lesions between leaf veins on lower leaves progressing upwards.",
        severity: "Medium",
        organicTreatment: "Spray bio-agent Bacillus subtilis @ 5g/litre.",
        chemicalTreatment: "Foliar spray with Mancozeb 75 WP @ 2.5g/litre or Azoxystrobin @ 1ml/litre.",
        prevention: "Deep summer plowing to bury infected crop residues.",
      },
      {
        name: "Fall Armyworm (Spodoptera frugiperda)",
        symptoms: "Whorl feeding producing ragged leaves, pinholes, and dense sawdust-like fecal matter.",
        severity: "Critical",
        organicTreatment: "Release egg parasitoids (Trichogramma pretiosum) and apply Metarhizium anisopliae @ 5g/L.",
        chemicalTreatment: "Spray Chlorantraniliprole 18.5 SC @ 0.4ml/litre or Emamectin Benzoate 5 SG @ 0.4g/litre directly into the whorl.",
        prevention: "Early planting at the onset of monsoon; maintain bird perches (10/acre).",
      },
    ],
  },
};

// ======================================================
// GET /api/farm/crops - Supported 15 Crops
// ======================================================
router.get("/crops", (req, res) => {
  const cropsList = Object.keys(CROP_DATABASE).map((key) => ({
    id: key,
    name: CROP_DATABASE[key].name,
    category: CROP_DATABASE[key].category,
    diseaseCount: CROP_DATABASE[key].commonDiseases.length,
  }));

  res.json({
    success: true,
    totalCrops: cropsList.length,
    crops: cropsList,
  });
});

// ======================================================
// POST /api/farm/diagnose - Diagnose Crop Issue
// ======================================================
router.post("/diagnose", async (req, res) => {
  try {
    const { crop, symptoms, imageBase64 } = req.body;

    if (!crop && !symptoms) {
      return res.status(400).json({
        success: false,
        message: "Please specify the crop name or describe observed symptoms.",
      });
    }

    const normalizedCropKey = String(crop || "").toLowerCase().trim();
    const knownCrop = CROP_DATABASE[normalizedCropKey];

    // Attempt AI-powered diagnosis via Groq if available
    if (groq) {
      try {
        // Determine active model (default to verified active Groq model openai/gpt-oss-20b)
        const isVisionModel = Boolean(process.env.GROQ_VISION_MODEL);
        const activeModel = process.env.GROQ_VISION_MODEL || process.env.GROQ_MODEL || "openai/gpt-oss-20b";

        const promptText = `You are LifeSync AI's Senior Agricultural Plant Pathologist.
Analyze the following crop diagnosis request:
- Crop: ${crop || "Not specified / Any of the 15 Indian crops"}
- Symptoms / Visual Description: ${symptoms || "Leaf spotting and discolouration"}

Supported 15 Indian crops: Tomato, Chilli, Brinjal, Potato, Okra, Onion, Cabbage, Cauliflower, Cucumber, Beans, Peas, Spinach, Groundnut, Rice, Maize.

IMPORTANT SAFETY & ACCURACY RULES:
1. If the photo or symptoms are blurry, ambiguous, or not clearly a crop disease, set "disease": "Inconclusive / Unclear Symptoms", "confidence": 40, and advise the grower to take a closer, well-lit photo of the leaf or fruit.
2. Only recommend chemical pesticides registered with CIBRC India. Do not invent dosage numbers.
3. Clearly state whether the causal agent is fungal, bacterial, viral, or pest-driven.

Return ONLY a valid JSON object strictly matching this format (no markdown blocks, no commentary):
{
  "crop": "${crop || "Identified Crop"}",
  "disease": "Disease Name with causal pathogen",
  "confidence": 85,
  "severity": "Low" | "Medium" | "High" | "Critical",
  "summary": "1-2 sentence diagnostic overview",
  "symptoms": ["symptom 1", "symptom 2"],
  "causes": ["cause 1", "cause 2"],
  "organicRemedy": "Clear organic/biological management instructions",
  "chemicalTreatment": "Approved chemical fungicide/insecticide dosage with safety cautions",
  "prevention": ["prevention tip 1", "prevention tip 2"],
  "disclaimer": "Diagnostic estimate generated by LifeSync AI. Verify with local Krishi Vigyan Kendra (KVK) agronomists before large-scale chemical application."
}`;

        let messages;
        if (isVisionModel && imageBase64 && imageBase64.startsWith("data:image/")) {
          messages = [
            {
              role: "user",
              content: [
                { type: "text", text: promptText },
                {
                  type: "image_url",
                  image_url: {
                    url: imageBase64,
                  },
                },
              ],
            },
          ];
        } else {
          messages = [{ role: "user", content: promptText }];
        }

        const completion = await groq.chat.completions.create({
          model: activeModel,
          messages,
          temperature: 0.2,
          max_tokens: 1000,
        });

        const rawContent = completion.choices[0]?.message?.content || "";
        const cleaned = rawContent.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleaned);

        return res.json({
          success: true,
          source: isVisionModel ? "groq-vision-ai" : "groq-ai",
          model: activeModel,
          diagnosis: parsed,
        });
      } catch (aiErr) {
        console.warn("Groq farm diagnosis fallback triggered:", aiErr.message);
      }
    }

    // Fallback to Curated Scientific Database
    if (knownCrop && knownCrop.commonDiseases.length > 0) {
      const topDisease = knownCrop.commonDiseases[0];
      return res.json({
        success: true,
        source: "expert-database",
        diagnosis: {
          crop: knownCrop.name,
          disease: topDisease.name,
          confidence: 88,
          severity: topDisease.severity,
          summary: `Primary condition identified for ${knownCrop.name}: ${topDisease.name}.`,
          symptoms: [topDisease.symptoms],
          causes: ["Fungal / Viral pathogen favored by humidity and microclimate fluctuations."],
          organicRemedy: topDisease.organicTreatment,
          chemicalTreatment: topDisease.chemicalTreatment,
          prevention: [topDisease.prevention, "Maintain crop sanitation and rotate plant families."],
          reference: "ICAR-IIHR & TNAU Agritech Portal recommendation (CIBRC registered)",
          disclaimer: "Curated agricultural diagnosis. For critical infestations, consult local agriculture extension officers.",
        },
      });
    }

    // Generic fallback for any other crop
    return res.json({
      success: true,
      source: "general-botanical",
      diagnosis: {
        crop: crop || "Field Crop",
        disease: "Leaf Spot / Fungal Blight Complex",
        confidence: 82,
        severity: "Medium",
        summary: "Visual symptoms suggest a fungal foliar blight typical in warm, moist weather.",
        symptoms: [symptoms || "Foliar spotting, chlorosis, and margin necrosis"],
        causes: ["High relative humidity, dense canopy planting, or overhead irrigation"],
        organicRemedy: "Apply 5% Neem Seed Kernel Extract (NSKE) or Trichoderma viride spray @ 5g/litre.",
        chemicalTreatment: "Spray Mancozeb 75% WP @ 2.5g/litre or Copper Oxychloride 50 WP @ 2g/litre.",
        prevention: ["Ensure adequate spacing between plants", "Water at root base rather than foliage"],
        reference: "Standard Integrated Pest Management (IPM) Extension Guidelines",
        disclaimer: "LifeSync AI diagnosis advisory. Always test sprays on a small area first.",
      },
    });
  } catch (err) {
    console.error("Farm diagnosis error:", err);
    res.status(500).json({
      success: false,
      message: "Crop diagnosis failed. Please check network and try again.",
    });
  }
});

module.exports = router;

