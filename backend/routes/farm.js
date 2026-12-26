const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const CROPS_REGISTRY = require("../data/crops.json");
const CROP_DISEASES_JSON = require("../data/crop_diseases.json");

// Initialize Groq if API key exists
let groq = null;
if (process.env.GROQ_API_KEY) {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

// Fast lookup map from single-source-of-truth registry
const CROP_REGISTRY_MAP = Object.fromEntries(
  CROPS_REGISTRY.map((crop) => [crop.id, crop])
);

// ======================================================
// VERIFIED INDIAN CROPS DISEASE DATABASE (ICAR / SAU / KVK)
// Only crops with verified disease records appear here.
// Crops with 0 verified diseases compute to "coming_soon".
// ======================================================
const CROP_DATABASE = {
  tomato: {
    commonDiseases: [
      {
        name: "Early Blight (Alternaria solani)",
        symptoms: "Concentric brown-black circular rings with yellow halos on older leaves.",
        severity: "Medium",
        organicTreatment: "Spray 5% Neem seed kernel extract (NSKE) or Trichoderma viride (10g/L).",
        culturalTreatment: "Stake plants for canopy airflow, mulch soil beds, and rotate away from solanaceous crops for 2-3 seasons.",
        chemicalTreatment: "Spray Mancozeb 75 WP @ 2g/litre or Chlorothalonil 75 WP @ 2g/litre (refer to label for pre-harvest interval).",
        expertConsultRequired: true,
        prevention: "Avoid overhead watering; remove lower leaves touching the soil.",
      },
      {
        name: "Tomato Leaf Curl Virus (ToLCV)",
        symptoms: "Upward curling, puckering, stunting of plants, and reduced leaf size transmitted by whiteflies.",
        severity: "High",
        organicTreatment: "Use yellow sticky traps (15 traps/acre) and spray 2% horticultural mineral oil.",
        culturalTreatment: "Raise seedlings under 40-mesh insect-proof net and rogue infected plants immediately.",
        chemicalTreatment: "Spray Imidacloprid 17.8 SL @ 0.3ml/litre or Thiamethoxam 25 WG @ 0.5g/litre to control whitefly vectors.",
        expertConsultRequired: true,
        prevention: "Plant border barrier crops like maize or sorghum around the field.",
      },
    ],
  },
  chilli: {
    commonDiseases: [
      {
        name: "Anthracnose / Dieback (Colletotrichum capsici)",
        symptoms: "Circular sunken lesions on fruits with black concentric acervuli rings; tips of branches wither.",
        severity: "High",
        organicTreatment: "Spray Pseudomonas fluorescens @ 10g/L or copper-based bio-mix.",
        culturalTreatment: "Use disease-free seeds, collect and destroy infected fruits, and practice 3-year crop rotation.",
        chemicalTreatment: "Spray Azoxystrobin 23 SC @ 1ml/litre or Difenoconazole 25 EC @ 0.5ml/litre.",
        expertConsultRequired: true,
        prevention: "Seed treatment with Thiram @ 3g/kg; ensure proper crop rotation.",
      },
      {
        name: "Chilli Leaf Curl Virus",
        symptoms: "Upward boat-shaped leaf curling caused by thrips, downward curling by mites.",
        severity: "Medium",
        organicTreatment: "Neem oil spray (10,000 ppm) @ 2ml/litre; release predatory mites.",
        culturalTreatment: "Maintain weed-free field bunds and intercrop with 2 rows of maize or marigold border.",
        chemicalTreatment: "Spray Diafenthiuron 50 WP @ 1g/litre for mixed infestation of thrips and mites.",
        expertConsultRequired: true,
        prevention: "Intercrop with marigold or coriander to deter vector insects.",
      },
    ],
  },
  brinjal: {
    commonDiseases: [
      {
        name: "Bacterial Wilt (Ralstonia solanacearum)",
        symptoms: "Sudden wilting of foliage during daytime with leaves remaining green; vascular browning.",
        severity: "Critical",
        organicTreatment: "Soil drenching with Pseudomonas fluorescens @ 10g/litre at planting.",
        culturalTreatment: "Grow wilt-resistant cultivars (e.g. Arka Nidhi, Pant Samrat) and rotate with non-solanaceous crops like cowpea or maize.",
        chemicalTreatment: "Copper hydroxide 77 WP @ 2g/litre drenching around root zone (refer to label).",
        expertConsultRequired: true,
        prevention: "Use wilt-resistant cultivars; ensure good field drainage.",
      },
      {
        name: "Little Leaf of Brinjal",
        symptoms: "Extremely stunted leaves, bush-like appearance, failure to bear fruit (phytoplasma).",
        severity: "High",
        organicTreatment: "Rogue out infected plants immediately; spray botanical neem oil (2%).",
        culturalTreatment: "Protect nursery with fine nylon netting and eliminate Datura/solanaceous weed hosts.",
        chemicalTreatment: "Spray Dimethoate 30 EC @ 1.7ml/litre to manage leafhopper vectors.",
        expertConsultRequired: true,
        prevention: "Keep nursery beds insect-proof using fine nylon mesh netting.",
      },
    ],
  },
  potato: {
    commonDiseases: [
      {
        name: "Late Blight (Phytophthora infestans)",
        symptoms: "Water-soaked dark lesions on leaf tips turning purplish-black with white mildew underneath under humid cool conditions.",
        severity: "Critical",
        organicTreatment: "Prophylactic spray of Bordeaux mixture 1% or Trichoderma harzianum.",
        culturalTreatment: "Plant certified blight-free tubers (e.g. Kufri Jyoti), earth-up ridges high, and destroy volunteer potato plants.",
        chemicalTreatment: "Spray Cymoxanil 8% + Mancozeb 64% WP @ 3g/litre or Metalaxyl 8% + Mancozeb 64% @ 2.5g/litre.",
        expertConsultRequired: true,
        prevention: "Use certified disease-free seed tubers; earth-up ridges properly.",
      },
      {
        name: "Early Blight (Alternaria solani)",
        symptoms: "Small brown-black concentric target-board spots on older lower leaves leading to premature defoliation.",
        severity: "Medium",
        organicTreatment: "Spray Trichoderma viride @ 5g/litre or 5% NSKE at initial symptom onset.",
        culturalTreatment: "Maintain balanced NPK nutrition, avoid moisture stress, and remove infected haulms after harvest.",
        chemicalTreatment: "Spray Mancozeb 75 WP @ 2.5g/litre or Chlorothalonil 75 WP @ 2g/litre at 10-day intervals.",
        expertConsultRequired: true,
        prevention: "Maintain balanced nitrogen fertilization and destroy infected haulms after harvest.",
      },
    ],
  },
  okra: {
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
    commonDiseases: [
      {
        name: "Tikka Disease / Leaf Spot (Cercospora arachidicola)",
        symptoms: "Circular dark spots with prominent yellow halos (early leaf spot) or dark brown spots without halos (late leaf spot).",
        severity: "High",
        organicTreatment: "Foliar spray of 3% neem oil or 5% NSKE.",
        culturalTreatment: "Intercrop with pearl millet or pigeon pea, bury crop debris after harvest, and sow early.",
        chemicalTreatment: "Spray Carbendazim 12% + Mancozeb 63% WP @ 2g/litre or Hexaconazole @ 1ml/litre.",
        expertConsultRequired: true,
        prevention: "Intercrop with pearl millet or pigeon pea (red gram).",
      },
      {
        name: "Stem Rot (Sclerotium rolfsii)",
        symptoms: "White mycelial fan-like fungal growth and mustard-seed-like sclerotia at the collar region causing sudden wilting.",
        severity: "High",
        organicTreatment: "Seed treatment with Trichoderma viride @ 4g/kg seed and soil application with FYM.",
        culturalTreatment: "Deep summer ploughing to bury sclerotia and rotate with cereal crops (sorghum/maize).",
        chemicalTreatment: "Soil drenching with Tebuconazole 25.9 EC @ 1.5ml/litre around the root zone.",
        expertConsultRequired: true,
        prevention: "Deep summer ploughing and crop rotation with cereals like sorghum or maize.",
      },
    ],
  },
  rice: {
    commonDiseases: [
      {
        name: "Rice Blast (Magnaporthe oryzae)",
        symptoms: "Spindle-shaped / diamond-shaped lesions with gray centers and brown borders on leaves and neck nodes.",
        severity: "Critical",
        organicTreatment: "Spray Pseudomonas fluorescens @ 2.5kg/ha dissolved in 500 litres of water.",
        culturalTreatment: "Avoid excessive nitrogen, apply urea in split doses, and maintain recommended spacing.",
        chemicalTreatment: "Spray Tricyclazole 75 WP @ 0.6g/litre or Isoprothiolane 40 EC @ 1.5ml/litre.",
        expertConsultRequired: true,
        prevention: "Avoid excessive nitrogen application; split urea fertilizer doses.",
      },
      {
        name: "Sheath Blight (Rhizoctonia solani)",
        symptoms: "Oval or elliptical greenish-gray spots on leaf sheaths near water line resembling snake skin.",
        severity: "High",
        organicTreatment: "Foliar spray of Trichoderma harzianum @ 10g/litre.",
        culturalTreatment: "Keep field bunds weed-free, avoid dense planting, and drain standing water intermittently.",
        chemicalTreatment: "Spray Validamycin 3L @ 2ml/litre or Hexaconazole 5 SC @ 2ml/litre.",
        expertConsultRequired: true,
        prevention: "Keep bunds free from weed hosts; drain standing water intermittently.",
      },
    ],
  },
  maize: {
    commonDiseases: [
      {
        name: "Maydis Leaf Blight (Bipolaris maydis)",
        symptoms: "Elongated rectangular grayish-tan lesions between leaf veins on lower leaves progressing upwards.",
        severity: "Medium",
        organicTreatment: "Spray bio-agent Bacillus subtilis @ 5g/litre.",
        culturalTreatment: "Deep summer ploughing to bury infected stubbles and grow resistant hybrids.",
        chemicalTreatment: "Foliar spray with Mancozeb 75 WP @ 2.5g/litre or Azoxystrobin @ 1ml/litre.",
        expertConsultRequired: true,
        prevention: "Deep summer plowing to bury infected crop residues.",
      },
      {
        name: "Fall Armyworm (Spodoptera frugiperda)",
        symptoms: "Whorl feeding producing ragged leaves, pinholes, and dense sawdust-like fecal matter.",
        severity: "Critical",
        organicTreatment: "Release egg parasitoids (Trichogramma pretiosum) and apply Metarhizium anisopliae @ 5g/L.",
        culturalTreatment: "Sow early with monsoon onset, install bird perches (10/acre), and intercrop with legumes.",
        chemicalTreatment: "Spray Chlorantraniliprole 18.5 SC @ 0.4ml/litre or Emamectin Benzoate 5 SG @ 0.4g/litre directly into the whorl.",
        expertConsultRequired: true,
        prevention: "Early planting at the onset of monsoon; maintain bird perches (10/acre).",
      },
    ],
  },
  cotton: {
    commonDiseases: [
      {
        name: "Bacterial Blight / Angular Leaf Spot (Xanthomonas citri pv. malvacearum)",
        symptoms: "Water-soaked angular dark brown spots bounded by leaf veins; blackening of stems (black arm) and boll rot.",
        severity: "High",
        organicTreatment: "Seed treatment with Pseudomonas fluorescens @ 10g/kg seed.",
        culturalTreatment: "Use acid-delinted certified seeds, remove volunteer cotton plants, and rotate with non-host crops.",
        chemicalTreatment: "Spray Copper Oxychloride 50 WP @ 2.5g/litre + Streptocycline @ 0.1g/litre.",
        expertConsultRequired: true,
        prevention: "Use acid-delinted certified seeds and destroy cotton stalks after final picking.",
      },
      {
        name: "Pink Bollworm (Pectinophora gossypiella)",
        symptoms: "Rosette flowers, entry holes in green bolls, stained lint, and damaged seeds.",
        severity: "Critical",
        organicTreatment: "Install pheromone traps (5 traps/acre) for monitoring and spray 5% NSKE at square formation.",
        culturalTreatment: "Terminate crop timely (no ratooning), allow cattle grazing after last picking, and deep summer plough.",
        chemicalTreatment: "Spray Profenofos 50 EC @ 2ml/litre or Thiodicarb 75 WP @ 1.5g/litre based on ETL.",
        expertConsultRequired: true,
        prevention: "Timely crop termination (no ratooning) and deep summer ploughing.",
      },
    ],
  },
  ginger: {
    commonDiseases: [
      {
        name: "Soft Rot / Rhizome Rot (Pythium aphanidermatum)",
        symptoms: "Yellowing of leaf tips spreading down the blade; water-soaked, soft, foul-smelling collar and rhizomes.",
        severity: "Critical",
        organicTreatment: "Rhizome treatment with Trichoderma harzianum @ 10g/litre and soil enrichment with neem cake.",
        chemicalTreatment: "Drench beds with Metalaxyl-M + Mancozeb @ 2g/litre or Copper Oxychloride 50 WP @ 3g/litre.",
        prevention: "Ensure raised beds with thorough drainage; select disease-free seed rhizomes.",
      },
    ],
  },
  coriander: {
    commonDiseases: [
      {
        name: "Powdery Mildew (Erysiphe polygoni)",
        symptoms: "White powdery fungal coating on leaves, stems, and umbels causing stunted seed set.",
        severity: "Medium",
        organicTreatment: "Spray wettable sulphur 80 WP @ 2g/litre at initial appearance.",
        chemicalTreatment: "Spray Hexaconazole 5 EC @ 1ml/litre or Dinocap 48 EC @ 1ml/litre.",
        prevention: "Avoid late sowing and dense broadcasting; maintain field ventilation.",
      },
    ],
  },
  sugarcane: {
    commonDiseases: [
      {
        name: "Red Rot (Colletotrichum falcatum)",
        symptoms: "Yellowing and drying of 3rd and 4th leaves; split stalks show red internal tissue interrupted by white transverse bands with alcoholic odor.",
        severity: "Critical",
        organicTreatment: "Sett treatment with Trichoderma viride; rogue and burn affected clumps immediately.",
        culturalTreatment: "Avoid ratooning infected fields, ensure proper drainage, and use disease-free nursery setts.",
        chemicalTreatment: "Sett dip in Carbendazim 50 WP @ 1g/litre for 15 minutes before planting.",
        expertConsultRequired: true,
        prevention: "Plant resistant varieties recommended by ICAR-SBI and avoid ratooning infected fields.",
      },
      {
        name: "Sugarcane Smut (Sporisorium scitamineum)",
        symptoms: "Long black whip-like shoot emerging from the central spindle covered with silvery membrane.",
        severity: "High",
        organicTreatment: "Cover smut whips gently with a gunny bag, remove, and destroy by burning.",
        culturalTreatment: "Use healthy setts from disease-free seed plots and avoid taking ratoon from smut-affected fields.",
        chemicalTreatment: "Hot water treatment of setts at 50°C for 2 hours or sett dip in Propiconazole 25 EC @ 1ml/litre.",
        expertConsultRequired: true,
        prevention: "Use disease-free nursery setts and avoid taking ratoon from smut-infected crops.",
      },
    ],
  },
  wheat: {
    commonDiseases: [
      {
        name: "Yellow / Stripe Rust (Puccinia striiformis)",
        symptoms: "Bright yellow-orange pustules arranged in narrow longitudinal stripes along leaf veins; yellow powder rubs off on fingers.",
        severity: "Critical",
        organicTreatment: "Grow rust-resistant ICAR varieties (e.g. HD 3226, DBW 187) and monitor field borders early.",
        culturalTreatment: "Follow timely sowing windows, avoid excess nitrogen, and diversify varietal mosaic across fields.",
        chemicalTreatment: "Spray Propiconazole 25 EC @ 1ml/litre or Tebuconazole 25.9 EC @ 1ml/litre at first appearance.",
        expertConsultRequired: true,
        prevention: "Avoid excess nitrogen and follow timely sowing windows.",
      },
      {
        name: "Loose Smut (Ustilago tritici)",
        symptoms: "Entire earhead converts into a mass of black powdery spores leaving only the bare central rachis.",
        severity: "High",
        organicTreatment: "Solar heat seed treatment (soak seeds in water for 4 hours and dry in hot summer sun).",
        culturalTreatment: "Use certified smut-free seed and rogue out smutted earheads before spore dispersal.",
        chemicalTreatment: "Seed treatment with Carboxin 75 WP @ 2g/kg seed or Tebuconazole 2 DS @ 1g/kg seed.",
        expertConsultRequired: true,
        prevention: "Use certified smut-free seed and rogue out smutted ears before spore dispersal.",
      },
    ],
  },
  turmeric: {
    commonDiseases: [
      {
        name: "Leaf Blotch (Taphrina maculans)",
        symptoms: "Small oval reddish-brown blotches appearing in rows along both surfaces of leaves, turning foliage scorched.",
        severity: "Medium",
        organicTreatment: "Spray 1% Bordeaux mixture or Pseudomonas fluorescens @ 10g/litre.",
        chemicalTreatment: "Spray Mancozeb 75 WP @ 2.5g/litre or Propiconazole 25 EC @ 1ml/litre at 15-day intervals.",
        prevention: "Select healthy rhizomes and ensure good field drainage.",
      },
    ],
  },
  banana: {
    commonDiseases: [
      {
        name: "Panama Wilt (Fusarium oxysporum f. sp. cubense)",
        symptoms: "Yellowing of older leaf margins progressing inward; petiole buckling around pseudostem and reddish-brown vascular discoloration.",
        severity: "Critical",
        organicTreatment: "Apply Trichoderma viride enriched FYM and Pseudomonas fluorescens around suckers.",
        chemicalTreatment: "Corm injection or soil drenching with Carbendazim 50 WP @ 2g/litre around affected mats.",
        prevention: "Use tissue-culture disease-free plantlets and avoid flood irrigation from infected plots.",
      },
      {
        name: "Sigatoka Leaf Spot (Mycosphaerella musicola)",
        symptoms: "Pale yellow streaks parallel to leaf veins expanding into necrotic brown spots with yellow halos.",
        severity: "High",
        organicTreatment: "Remove and burn severely infected lower leaves; spray 1% Bordeaux mixture.",
        chemicalTreatment: "Spray Propiconazole 25 EC @ 1ml/litre or Azoxystrobin 23 SC @ 1ml/litre with wetting agent.",
        prevention: "Maintain recommended spacing and proper drainage to reduce canopy humidity.",
      },
    ],
  },
  mango: {
    commonDiseases: [
      {
        name: "Powdery Mildew (Oidium mangiferae)",
        symptoms: "White powdery fungal growth covering panicles, flowers, and young developing fruits leading to heavy flower/fruit drop.",
        severity: "High",
        organicTreatment: "Spray wettable sulphur 80 WP @ 2g/litre during panicle emergence.",
        chemicalTreatment: "Spray Hexaconazole 5 EC @ 1ml/litre or Triadimefon 25 WP @ 1g/litre (avoid spraying during peak bee activity).",
        prevention: "Prune dense canopy branches after harvest to improve sunlight and airflow.",
      },
      {
        name: "Anthracnose (Colletotrichum gloeosporioides)",
        symptoms: "Dark brown-black irregular spots on young leaves, blossom blight, and sunken black lesions on ripening fruits.",
        severity: "High",
        organicTreatment: "Prune dead twigs and spray Pseudomonas fluorescens or 1% Bordeaux mixture.",
        chemicalTreatment: "Spray Carbendazim 50 WP @ 1g/litre or Azoxystrobin 23 SC @ 1ml/litre at pre-bloom and pea-size fruit stage.",
        prevention: "Collect and burn fallen leaves/twigs; avoid overhead irrigation.",
      },
    ],
  },
  papaya: {
    commonDiseases: [
      {
        name: "Papaya Ringspot Virus (PRSV)",
        symptoms: "Mottling and shoestring distortion of leaves, oily streaks on petioles, and distinct concentric dark green rings on fruits.",
        severity: "Critical",
        organicTreatment: "Rogue infected plants early; spray 2% neem oil to deter aphid vectors.",
        chemicalTreatment: "Spray Imidacloprid 17.8 SL @ 0.3ml/litre or Dimethoate 30 EC @ 1.5ml/litre to manage aphids.",
        prevention: "Raise nursery under insect-proof net and grow barrier crops (maize/sorghum) around the orchard.",
      },
    ],
  },
  red_gram: {
    commonDiseases: [
      {
        name: "Fusarium Wilt (Fusarium udum)",
        symptoms: "Gradual yellowing and drooping of leaves on one side of the plant; blackening of internal xylem tissue in split stems.",
        severity: "High",
        organicTreatment: "Seed treatment with Trichoderma viride @ 4g/kg seed + soil application with FYM.",
        chemicalTreatment: "Seed dressing with Carbendazim 50 WP @ 2g/kg seed before sowing.",
        prevention: "Intercrop with sorghum (jowar) and grow wilt-resistant cultivars (e.g. Asha / ICPL 87119).",
      },
    ],
  },
  chickpea: {
    commonDiseases: [
      {
        name: "Fusarium Wilt (Fusarium oxysporum f. sp. ciceris)",
        symptoms: "Drooping of petioles and rachis with dull green leaves; black internal root discoloration without external rotting.",
        severity: "High",
        organicTreatment: "Seed treatment with Trichoderma harzianum @ 4g/kg seed.",
        chemicalTreatment: "Seed treatment with Carboxin 37.5% + Thiram 37.5% @ 2g/kg seed.",
        prevention: "Deep summer ploughing, delayed sowing in wilt-prone soils, and resistant varieties (e.g. JG 11).",
      },
    ],
  },
  mustard: {
    commonDiseases: [
      {
        name: "Alternaria Blight (Alternaria brassicae)",
        symptoms: "Concentric brown to black circular spots on lower leaves spreading to stems and siliquae (pods).",
        severity: "High",
        organicTreatment: "Spray garlic bulb extract (2%) or Trichoderma viride @ 5g/litre.",
        chemicalTreatment: "Spray Mancozeb 75 WP @ 2g/litre or Iprodione 50 WP @ 2g/litre at 15-day intervals.",
        prevention: "Timely sowing (October) and clean destruction of previous mustard crop debris.",
      },
    ],
  },
  soybean: {
    commonDiseases: [
      {
        name: "Soybean Rust (Phakopsora pachyrhizi)",
        symptoms: "Tan to reddish-brown pinpoint lesions with volcano-like pustules on lower leaf surfaces causing early defoliation.",
        severity: "High",
        organicTreatment: "Monitor lower canopy during humid pod-fill stage; remove alternate legume weed hosts.",
        chemicalTreatment: "Spray Hexaconazole 5 EC @ 1ml/litre or Propiconazole 25 EC @ 1ml/litre at symptom initiation.",
        prevention: "Avoid dense sowing and adopt recommended ICAR-IISR Indore varieties.",
      },
    ],
  },
};

// ======================================================
// COMPUTED STATUS VERIFICATION ENGINE
// COMING SOON ("coming_soon"): 0 verified disease records.
// LIMITED DATA ("limited"): >= 1 record, but >= 1 check failed
//   (dose/"refer to label", source, last_verified, organic option, prevention steps).
// FULL ("full"): >= 1 record and every record passes all 5 checks.
// ======================================================
const DOSE_OR_LABEL_RE =
  /(@\s*\d|\d+(\.\d+)?\s*(g|ml|kg|l|%|ppm)\b|refer to (product )?label)/i;

// Normalize a disease record from either crop_diseases.json or inline CROP_DATABASE
function normalizeDiseaseRecord(cropId, record, idx) {
  const slug = String(record.name || `disease_${idx}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  const disease_id = record.disease_id || `${cropId}_${slug}`;

  const chemicalText = Array.isArray(record.chemical)
    ? record.chemical
        .map((c) => `${c.product}: ${c.dose}`)
        .join("; ")
    : String(record.chemicalTreatment || "");

  const organicText =
    record.organic || record.organicTreatment || "";
  const culturalText =
    record.cultural || record.culturalTreatment || "";
  const biologicalText = record.biological || "";

  const preventionArr = Array.isArray(record.prevention)
    ? record.prevention
    : record.prevention
    ? [String(record.prevention)]
    : [];

  const sourcesArr = Array.isArray(record.sources)
    ? record.sources
    : record.source
    ? [String(record.source)]
    : [];

  const normalizedChemical = Array.isArray(record.chemical)
    ? record.chemical.map((c) => ({
        product: c.product,
        product_te: c.product_te || null,
        dose: c.dose || "Refer to product label / consult KVK",
        dose_te: c.dose_te || null,
        pre_harvest_interval_days:
          typeof c.pre_harvest_interval_days === "number"
            ? c.pre_harvest_interval_days
            : null,
        registration_number: c.registration_number || null,
        registration_source: c.registration_source || null,
        usage_te: c.usage_te || null,
        precautions_te: c.precautions_te || null,
        expert_reviewed_te: Boolean(c.expert_reviewed_te),
        reviewer_te: c.reviewer_te || null,
        reviewed_date_te: c.reviewed_date_te || null,
      }))
    : chemicalText
    ? [
        {
          product: chemicalText,
          product_te: null,
          dose: "Refer to product label / consult KVK",
          dose_te: null,
          pre_harvest_interval_days: null,
          registration_number: null,
          registration_source: null,
          usage_te: null,
          precautions_te: null,
          expert_reviewed_te: false,
          reviewer_te: null,
          reviewed_date_te: null,
        },
      ]
    : [];

  return {
    disease_id,
    name: record.name,
    pathogen: record.pathogen || "",
    symptoms: record.symptoms || "",
    symptom_chips: Array.isArray(record.symptom_chips) ? record.symptom_chips : [],
    severity: record.severity || "Medium",
    severity_guide: record.severity_guide || "",
    cultural: culturalText,
    organic: organicText,
    biological: biologicalText,
    chemical: normalizedChemical,
    organicTreatment: organicText,
    culturalTreatment: culturalText,
    chemicalTreatment: chemicalText,
    prevention: preventionArr,
    translations: record.translations || null,
    expert_verification_required: Boolean(
      record.expert_verification_required ?? record.expertConsultRequired ?? true
    ),
    sources: sourcesArr,
    last_verified: record.last_verified || null,
  };
}

// Merge structured crop_diseases.json records into CROP_DATABASE
Object.entries(CROP_DISEASES_JSON).forEach(([cropId, records]) => {
  if (Array.isArray(records)) {
    CROP_DATABASE[cropId] = {
      commonDiseases: records.map((r, i) => normalizeDiseaseRecord(cropId, r, i)),
    };
  }
});

// Normalize all remaining inline CROP_DATABASE entries so every disease has a deterministic disease_id
Object.entries(CROP_DATABASE).forEach(([cropId, entry]) => {
  if (entry && Array.isArray(entry.commonDiseases)) {
    entry.commonDiseases = entry.commonDiseases.map((r, i) =>
      normalizeDiseaseRecord(cropId, r, i)
    );
  }
});

// Build crop-specific symptom chips from actual verified disease records
function getCropSymptomChips(cropId) {
  const diseases = CROP_DATABASE[cropId]?.commonDiseases || [];
  const chips = [];
  for (const d of diseases) {
    if (Array.isArray(d.symptom_chips) && d.symptom_chips.length > 0) {
      for (const c of d.symptom_chips) {
        if (!chips.includes(c)) chips.push(c);
      }
    } else if (d.symptoms) {
      const shortPhrase = String(d.symptoms).split(/[.;]/)[0].trim();
      if (shortPhrase && !chips.includes(shortPhrase)) {
        chips.push(shortPhrase.length > 72 ? `${shortPhrase.slice(0, 69)}...` : shortPhrase);
      }
    }
  }
  return chips.slice(0, 8);
}

// Validate uploaded image data URI (must decode to valid PNG, JPEG, or WebP magic bytes)
const NON_PLANT_FILENAME_RE =
  /(screenshot|screen[\s_-]?shot|invoice|receipt|resume|selfie|portrait|passport|aadhaar|id[\s_-]?card|meme|logo|wallpaper|chart|graph|code|terminal|desktop|car|bike|dog|cat|person|human|document|bill)/i;

function validatePlantImageInput(imageBase64, imageName, symptoms) {
  if (imageName && NON_PLANT_FILENAME_RE.test(String(imageName))) {
    return {
      valid: false,
      message:
        "Non-plant image detected. Please upload a clear photo of an affected crop leaf, stem, or pod.",
    };
  }

  if (symptoms && /\b(selfie|screenshot|car|laptop|document|invoice|cat|dog|person|face|building)\b/i.test(String(symptoms))) {
    return {
      valid: false,
      message:
        "Non-plant subject described. Please upload a clear photo and symptoms of an affected crop.",
    };
  }

  if (imageBase64) {
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(
      String(imageBase64).trim()
    );
    if (!match) {
      return {
        valid: false,
        message:
          "Invalid image format. Please upload a valid PNG, JPG, or WebP plant photo.",
      };
    }

    const buf = Buffer.from(match[2].replace(/\s/g, ""), "base64");
    if (buf.length < 16) {
      return {
        valid: false,
        message: "Uploaded image is empty or corrupted. Please upload a clear plant photo.",
      };
    }

    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isWebp =
      buf.slice(0, 4).toString("ascii") === "RIFF" &&
      buf.slice(8, 12).toString("ascii") === "WEBP";

    if (!isPng && !isJpg && !isWebp) {
      return {
        valid: false,
        message:
          "Uploaded file is not a valid image. Please upload a PNG, JPG, or WebP photo of a crop leaf.",
      };
    }
  }

  return { valid: true };
}

const NUMERIC_DOSE_RE = /(@\s*\d|\d+(\.\d+)?\s*(g|ml|kg|l|%|ppm)\b)/i;
const REFER_LABEL_RE = /refer to (product )?label/i;

function evaluateCropCompleteness(crop, dbEntry) {
  const diseases = Array.isArray(dbEntry?.commonDiseases)
    ? dbEntry.commonDiseases
    : [];

  const hasVerifiedDisease = diseases.length >= 1;

  // Check 1: Every record has a verified numeric dose OR "refer to label" WITH expert flag
  const hasDoseOrLabelWithExpert =
    hasVerifiedDisease &&
    diseases.every((d) => {
      if (Array.isArray(d.chemical) && d.chemical.length > 0) {
        return d.chemical.every((c) => {
          const doseStr = String(c.dose || "");
          if (NUMERIC_DOSE_RE.test(doseStr)) return true;
          if (REFER_LABEL_RE.test(doseStr)) return d.expert_verification_required === true;
          return false;
        });
      }
      const chemStr = String(d.chemicalTreatment || "");
      if (NUMERIC_DOSE_RE.test(chemStr)) return true;
      if (REFER_LABEL_RE.test(chemStr)) return d.expert_verification_required === true;
      return false;
    });

  // Check 2: Every disease record has at least one verified source
  const hasRecordSource =
    hasVerifiedDisease &&
    diseases.every(
      (d) =>
        Array.isArray(d.sources) &&
        d.sources.length > 0 &&
        d.sources.every((s) => typeof s === "string" && s.trim().length > 0)
    );

  // Check 3: Every disease record has a valid YYYY-MM-DD last_verified date
  const hasRecordLastVerified =
    hasVerifiedDisease &&
    diseases.every(
      (d) => d.last_verified && /^\d{4}-\d{2}-\d{2}$/.test(String(d.last_verified))
    );

  // Check 4: Every disease record has BOTH organic and cultural management options
  const hasOrganicAndCultural =
    hasVerifiedDisease &&
    diseases.every(
      (d) =>
        typeof d.organicTreatment === "string" &&
        d.organicTreatment.trim().length > 0 &&
        typeof d.culturalTreatment === "string" &&
        d.culturalTreatment.trim().length > 0
    );

  // Check 5: Every disease record has prevention steps
  const hasPreventionSteps =
    hasVerifiedDisease &&
    diseases.every(
      (d) =>
        (typeof d.prevention === "string" && d.prevention.trim().length > 0) ||
        (Array.isArray(d.prevention) && d.prevention.length > 0)
    );

  // Check 6: Every disease record has complete Telugu fields AND expert-reviewed Telugu chemical guidance
  const hasCompleteTeluguFields =
    hasVerifiedDisease &&
    diseases.every((d) => {
      const te = d.translations?.te;
      const hasTeText = Boolean(
        te &&
          typeof te.name === "string" &&
          te.name.trim().length > 0 &&
          typeof te.summary === "string" &&
          te.summary.trim().length > 0 &&
          typeof te.organicRemedy === "string" &&
          te.organicRemedy.trim().length > 0 &&
          Array.isArray(te.prevention) &&
          te.prevention.length > 0
      );
      if (!hasTeText) return false;
      if (Array.isArray(d.chemical) && d.chemical.length > 0) {
        return d.chemical.every(
          (c) =>
            Boolean(c.product_te) &&
            Boolean(c.usage_te) &&
            Boolean(c.precautions_te) &&
            c.expert_reviewed_te === true
        );
      }
      return true;
    });

  const checks = {
    doseOrLabelWithExpert: hasDoseOrLabelWithExpert,
    source: hasRecordSource,
    lastVerified: hasRecordLastVerified,
    organicAndCultural: hasOrganicAndCultural,
    preventionSteps: hasPreventionSteps,
    teluguFields: hasCompleteTeluguFields,
  };

  const failedChecks = [];
  if (!hasVerifiedDisease) {
    failedChecks.push("no_verified_records");
  } else {
    if (!checks.doseOrLabelWithExpert) failedChecks.push("dose_or_label_expert");
    if (!checks.source) failedChecks.push("source");
    if (!checks.lastVerified) failedChecks.push("last_verified");
    if (!checks.organicAndCultural) failedChecks.push("organic_and_cultural");
    if (!checks.preventionSteps) failedChecks.push("prevention_steps");
    if (!checks.teluguFields) failedChecks.push("telugu_fields");
  }

  let status;
  if (!hasVerifiedDisease) {
    status = "coming_soon";
  } else if (failedChecks.length === 0) {
    status = "full";
  } else {
    status = "limited";
  }

  return {
    diseaseCount: diseases.length,
    disease_data_status: status,
    checks,
    failedChecks,
  };
}

// ======================================================
// GET /api/farm/crops - Data-driven crop registry with computed statuses
// ======================================================
router.get("/crops", (req, res) => {
  const cropsList = CROPS_REGISTRY.map((crop) => {
    const evaluation = evaluateCropCompleteness(crop, CROP_DATABASE[crop.id]);
    return {
      ...crop,
      name: crop.name_en,
      diseaseCount: evaluation.diseaseCount,
      disease_data_status: evaluation.disease_data_status,
      checks: evaluation.checks,
      failedChecks: evaluation.failedChecks,
      symptomChips: getCropSymptomChips(crop.id),
    };
  });

  const completeCount = cropsList.filter(
    (c) => c.disease_data_status === "full"
  ).length;
  const limitedCount = cropsList.filter(
    (c) => c.disease_data_status === "limited"
  ).length;
  const comingSoonCount = cropsList.filter(
    (c) => c.disease_data_status === "coming_soon"
  ).length;

  res.json({
    success: true,
    totalCrops: cropsList.length,
    completeCount,
    availableCount: completeCount,
    limitedCount,
    partialCount: limitedCount,
    comingSoonCount,
    diagnosableCount: completeCount + limitedCount,
    crops: cropsList,
  });
});

// ======================================================
// POST /api/farm/diagnose - Diagnose Crop Issue
// Strictly returns ONLY a disease_id that exists in the verified database,
// or "Not in database: consult an expert." Rejects non-plant images.
// ======================================================
function matchDiseaseByKeywords(diseases, symptomsText) {
  const q = String(symptomsText || "").toLowerCase().trim();
  if (!q) return { record: diseases[0], confidence: null };

  let best = null;
  let bestScore = 0;

  for (const d of diseases) {
    const corpus = `${d.name} ${d.symptoms} ${(d.symptom_chips || []).join(" ")}`.toLowerCase();
    const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    let score = 0;
    for (const t of tokens) {
      if (corpus.includes(t)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }

  if (!best || bestScore === 0) {
    return { record: null, confidence: null };
  }

  // Curated keyword match never fabricates an image confidence percentage
  return { record: best, confidence: null };
}

function formatDiagnosisFromRecord(registryEntry, record, confidence, aiSummary, isLimited) {
  // Only accept a real numeric confidence from an actual vision model; otherwise null
  const safeConfidence =
    typeof confidence === "number" && Number.isFinite(confidence)
      ? Math.max(0, Math.min(99, Math.round(confidence)))
      : null;

  const expertConsultNeeded =
    safeConfidence === null || safeConfidence < 60 || Boolean(record.expert_verification_required);

  const primarySource =
    record.sources && record.sources.length > 0
      ? record.sources[0]
      : registryEntry.source;
  const lastVerified = record.last_verified || registryEntry.last_verified || null;

  return {
    disease_id: record.disease_id,
    crop: registryEntry.name_en,
    cropNames: {
      en: registryEntry.name_en,
      te: registryEntry.name_te,
      hi: registryEntry.name_hi,
      ta: registryEntry.name_ta,
      kn: registryEntry.name_kn,
    },
    disease: record.name,
    pathogen: record.pathogen || "",
    confidence: safeConfidence,
    severity: record.severity,
    severity_guide: record.severity_guide || "",
    summary:
      aiSummary ||
      `Matched verified record for ${registryEntry.name_en}: ${record.name}.`,
    symptoms: [record.symptoms],
    organicRemedy: [
      record.organic ? `Organic: ${record.organic}` : "",
      record.biological ? `Biological: ${record.biological}` : "",
      record.cultural ? `Cultural: ${record.cultural}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
    cultural: record.cultural || "",
    organic: record.organic || "",
    biological: record.biological || "",
    chemicalOptions: record.chemical || [],
    chemicalTreatment: record.chemicalTreatment,
    prevention: record.prevention,
    translations: record.translations || null,
    sourceName: primarySource,
    reference: lastVerified
      ? `Source: ${primarySource}, verified ${lastVerified}`
      : `Source: ${primarySource}`,
    sources: record.sources && record.sources.length > 0 ? record.sources : [registryEntry.source],
    last_verified: lastVerified,
    expert_verification_required: expertConsultNeeded,
    lowConfidenceWarning:
      safeConfidence !== null && safeConfidence < 60
        ? "Confidence is below 60%. Please consult your local Krishi Vigyan Kendra (KVK) or agricultural extension officer before applying treatments."
        : null,
    disclaimer: isLimited
      ? "Limited verified disease data available for this crop. Verify with your local Krishi Vigyan Kendra (KVK) before applying chemicals."
      : "Verified against ICAR / State Agricultural University guidelines. Always follow product label instructions and consult your local Krishi Vigyan Kendra (KVK) when unsure.",
  };
}

router.post("/diagnose", async (req, res) => {
  try {
    const { crop, symptoms, imageBase64, imageName } = req.body;

    if (!crop || !String(crop).trim()) {
      return res.status(400).json({
        success: false,
        message: "Please select a crop from the supported list.",
      });
    }

    const normalizedCropKey = String(crop).toLowerCase().trim();
    const registryEntry = CROP_REGISTRY_MAP[normalizedCropKey];

    // 1. Reject unknown crop IDs not in crops.json
    if (!registryEntry) {
      return res.status(400).json({
        success: false,
        message: `Unknown crop "${crop}". Please select a valid crop from the supported registry.`,
      });
    }

    const knownCrop = CROP_DATABASE[normalizedCropKey];
    const evaluation = evaluateCropCompleteness(registryEntry, knownCrop);

    // 2. Never generate a diagnosis for a crop with no verified disease records
    if (evaluation.disease_data_status === "coming_soon" || evaluation.diseaseCount === 0) {
      return res.status(400).json({
        success: false,
        code: "DISEASE_DATA_UNAVAILABLE",
        message:
          "Disease data for this crop is not available yet. Please consult your local Krishi Vigyan Kendra.",
      });
    }

    // 3. Reject non-plant or invalid/corrupted images
    const imgCheck = validatePlantImageInput(imageBase64, imageName, symptoms);
    if (!imgCheck.valid) {
      return res.status(400).json({
        success: false,
        code: "NON_PLANT_IMAGE",
        message: imgCheck.message,
      });
    }

    const isLimited = evaluation.disease_data_status === "limited";
    const partialNote = isLimited
      ? "Limited verified disease records are currently available for this crop; diagnosis may be less complete."
      : null;

    const diseases = knownCrop.commonDiseases;
    const diseaseById = Object.fromEntries(diseases.map((d) => [d.disease_id, d]));

    // Attempt AI-powered selection strictly constrained to database disease_ids
    if (groq) {
      try {
        const isVisionModel = Boolean(process.env.GROQ_VISION_MODEL);
        const activeModel =
          process.env.GROQ_VISION_MODEL ||
          process.env.GROQ_MODEL ||
          "openai/gpt-oss-20b";

        const verifiedDiseasesContext = diseases
          .map(
            (d) =>
              `- disease_id: "${d.disease_id}" | name: "${d.name}" | symptoms: "${d.symptoms}"`
          )
          .join("\n");

        const promptText = `You are LifeSync AI's Senior Agricultural Plant Pathologist.
Crop: ${registryEntry.name_en} (${registryEntry.id})
User Observed Symptoms: ${symptoms || "(No text symptoms entered; leaf photo uploaded)"}

Allowed verified disease records in our database (you MUST pick ONLY one of these disease_ids, or null if none match):
${verifiedDiseasesContext}

STRICT RULES:
1. If an image is provided and it is NOT a plant/crop/leaf/stem/pod, return {"isPlantImage": false, "disease_id": null, "confidence": 0, "summary": "Not a plant image"}.
2. You MUST return a "disease_id" that EXACTLY matches one of the allowed disease_ids above, OR return null if the symptoms do not match any record.
3. If no text symptoms were provided and no vision model is active, select the most common foliar disease_id for ${registryEntry.name_en} with confidence 50 (below 60% so expert consultation is flagged).
4. Return ONLY valid JSON (no markdown fences):
{
  "isPlantImage": true,
  "disease_id": "<exact disease_id from list or null>",
  "confidence": 55,
  "summary": "1-2 sentence diagnostic rationale grounded in the selected database record"
}`;

        let messages;
        if (isVisionModel && imageBase64 && imageBase64.startsWith("data:image/")) {
          messages = [
            {
              role: "user",
              content: [
                { type: "text", text: promptText },
                { type: "image_url", image_url: { url: imageBase64 } },
              ],
            },
          ];
        } else {
          messages = [{ role: "user", content: promptText }];
        }

        const completion = await groq.chat.completions.create({
          model: activeModel,
          messages,
          temperature: 0.1,
          max_tokens: 400,
        });

        const rawContent = completion.choices[0]?.message?.content || "";
        const cleaned = rawContent.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleaned);

        if (parsed.isPlantImage === false) {
          return res.status(400).json({
            success: false,
            code: "NON_PLANT_IMAGE",
            message:
              "Non-plant image detected. Please upload a clear photo of an affected crop leaf, stem, or pod.",
          });
        }

        const matchedRecord = parsed.disease_id ? diseaseById[parsed.disease_id] : null;
        if (!matchedRecord) {
          return res.json({
            success: true,
            matched: false,
            disease_id: null,
            source: isVisionModel ? "groq-vision-ai" : "groq-ai",
            model: activeModel,
            dataStatus: evaluation.disease_data_status,
            partialNote,
            diagnosis: {
              disease_id: null,
              crop: registryEntry.name_en,
              disease: "Not in database: consult an expert.",
              confidence: 0,
              severity: "Unknown",
              summary:
                "The described symptoms did not match any verified disease record for this crop in our database. Please consult your local Krishi Vigyan Kendra (KVK).",
              organicRemedy: "Do not apply unverified treatments. Share a clear leaf sample with your local KVK agronomist.",
              chemicalTreatment: "Refer to product label / consult KVK.",
              prevention: ["Isolate affected plants if possible and consult local agricultural extension services."],
              reference: registryEntry.source,
              expert_verification_required: true,
              lowConfidenceWarning:
                "No matching verified disease record found. Please consult your local Krishi Vigyan Kendra (KVK).",
              disclaimer: "LifeSync AI only returns diagnoses backed by verified database records.",
            },
          });
        }

        // Only emit a numeric confidence when a real vision model analyzed the uploaded image
        const modelImageConfidence =
          isVisionModel &&
          Boolean(imageBase64) &&
          typeof parsed.confidence === "number" &&
          Number.isFinite(parsed.confidence)
            ? parsed.confidence
            : null;

        return res.json({
          success: true,
          matched: true,
          disease_id: matchedRecord.disease_id,
          source: isVisionModel ? "groq-vision-ai" : "groq-ai",
          model: activeModel,
          dataStatus: evaluation.disease_data_status,
          partialNote,
          diagnosis: formatDiagnosisFromRecord(
            registryEntry,
            matchedRecord,
            modelImageConfidence,
            parsed.summary,
            isLimited
          ),
        });
      } catch (aiErr) {
        console.warn("Groq farm diagnosis fallback triggered:", aiErr.message);
      }
    }

    // Verified Curated Database Fallback (strict DB matching only, confidence is null)
    const { record: matchedRecord } = matchDiseaseByKeywords(diseases, symptoms);
    if (!matchedRecord) {
      return res.json({
        success: true,
        matched: false,
        disease_id: null,
        source: "expert-database",
        dataStatus: evaluation.disease_data_status,
        partialNote,
        diagnosis: {
          disease_id: null,
          crop: registryEntry.name_en,
          disease: "Not in database: consult an expert.",
          confidence: null,
          severity: "Unknown",
          summary:
            "The described symptoms did not match any verified disease record for this crop in our database. Please consult your local Krishi Vigyan Kendra (KVK).",
          organicRemedy: "Do not apply unverified treatments. Share a clear leaf sample with your local KVK agronomist.",
          chemicalOptions: [],
          chemicalTreatment: "Refer to product label / consult KVK",
          prevention: ["Consult your local Krishi Vigyan Kendra (KVK) with a fresh plant sample."],
          sourceName: registryEntry.source,
          reference: `Source: ${registryEntry.source}`,
          last_verified: registryEntry.last_verified || null,
          expert_verification_required: true,
          lowConfidenceWarning:
            "No matching verified disease record found. Please consult your local Krishi Vigyan Kendra (KVK).",
          disclaimer: "LifeSync AI only returns diagnoses backed by verified database records.",
        },
      });
    }

    return res.json({
      success: true,
      matched: true,
      disease_id: matchedRecord.disease_id,
      source: "expert-database",
      dataStatus: evaluation.disease_data_status,
      partialNote,
      diagnosis: formatDiagnosisFromRecord(
        registryEntry,
        matchedRecord,
        null,
        null,
        isLimited
      ),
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
module.exports.evaluateCropCompleteness = evaluateCropCompleteness;
module.exports.CROP_DATABASE = CROP_DATABASE;
