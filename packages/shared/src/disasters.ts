import type { CoverageEntry, DisasterCategory } from "./types";

export interface DisasterMeta {
  id: DisasterCategory;
  labelEn: string;
  labelHi: string;
  color: string;
  bgClass: string;
  defaultRadiusKm: number;
  maxImpactRadiusKm: number;
  decayHours: number;
  isForecastable: boolean;
  safetyActionsEn: string[];
  safetyActionsHi: string[];
}

export const DISASTER_META: Record<DisasterCategory, DisasterMeta> = {
  earthquake: {
    id: "earthquake",
    labelEn: "Earthquake",
    labelHi: "भूकंप",
    color: "#ef4444",
    bgClass: "bg-red-500/15 text-red-400 border-red-500/30",
    defaultRadiusKm: 150,
    maxImpactRadiusKm: 500,
    decayHours: 48,
    isForecastable: false,
    safetyActionsEn: [
      "Drop, Cover, and Hold On under sturdy furniture.",
      "Move away from windows, hanging objects, and unreinforced masonry.",
      "Do not use elevators. Expect aftershocks.",
      "If near the coast and shaking lasts >20s, move immediately to high ground."
    ],
    safetyActionsHi: [
      "झुकें, ढकें और मजबूत मेज या फर्नीचर को पकड़े रखें।",
      "खिड़कियों, शीशे और गिर सकने वाली वस्तुओं से दूर रहें।",
      "लिफ्ट का उपयोग न करें। झटकों के बाद आफ्टरशॉक की संभावना रहती है।",
      "तटीय क्षेत्र में हों तो तुरंत ऊंचे स्थान पर जाएं।"
    ]
  },
  flood: {
    id: "flood",
    labelEn: "Flood",
    labelHi: "बाढ़",
    color: "#3b82f6",
    bgClass: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    defaultRadiusKm: 60,
    maxImpactRadiusKm: 200,
    decayHours: 72,
    isForecastable: true,
    safetyActionsEn: [
      "Move to higher ground immediately if advised by local authorities.",
      "Never walk, swim, or drive through moving floodwater.",
      "Turn off main electricity and gas if water approaches your home.",
      "Keep drinking water, medicines, torch, and charged power bank ready."
    ],
    safetyActionsHi: [
      "प्रशासन की सलाह पर तुरंत ऊंचे स्थान पर चले जाएं।",
      "बहते बाढ़ के पानी में पैदल या वाहन से प्रवेश न करें।",
      "घर में पानी आने पर मुख्य बिजली और गैस बंद कर दें।",
      "पीने का पानी, दवाएं, टॉर्च और पावर बैंक तैयार रखें।"
    ]
  },
  flash_flood: {
    id: "flash_flood",
    labelEn: "Flash Flood",
    labelHi: "अचानक बाढ़",
    color: "#2563eb",
    bgClass: "bg-blue-600/15 text-blue-300 border-blue-500/30",
    defaultRadiusKm: 35,
    maxImpactRadiusKm: 100,
    decayHours: 24,
    isForecastable: true,
    safetyActionsEn: [
      "Leave valleys, riverbanks, culverts, and dry stream beds immediately.",
      "Climb to higher terrain even if rain has stopped locally.",
      "Avoid bridges over fast-flowing mountain streams."
    ],
    safetyActionsHi: [
      "नदी किनारे, घाटियों और नालों से तुरंत दूर हटें।",
      "स्थानीय बारिश रुकने पर भी ऊंचे स्थान पर जाएं।",
      "तेज बहाव वाली पहाड़ी नदियों के पुलों से बचें।"
    ]
  },
  urban_flooding: {
    id: "urban_flooding",
    labelEn: "Urban Flooding",
    labelHi: "शहरी जलभराव",
    color: "#0ea5e9",
    bgClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    defaultRadiusKm: 20,
    maxImpactRadiusKm: 60,
    decayHours: 18,
    isForecastable: true,
    safetyActionsEn: [
      "Avoid submerged underpasses, open manholes, and live electric poles.",
      "Delay non-essential travel and monitor municipal traffic advisories.",
      "Move valuables and electrical appliances above floor level."
    ],
    safetyActionsHi: [
      "जलमग्न अंडरपास, खुले मैनहोल और बिजली के खंभों से दूर रहें।",
      "अनावश्यक यात्रा टालें और नगर निगम की सलाह मानें।",
      "बिजली के उपकरण और जरूरी सामान ऊंचाई पर रखें।"
    ]
  },
  cyclone: {
    id: "cyclone",
    labelEn: "Cyclone",
    labelHi: "चक्रवात",
    color: "#a855f7",
    bgClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    defaultRadiusKm: 250,
    maxImpactRadiusKm: 600,
    decayHours: 96,
    isForecastable: true,
    safetyActionsEn: [
      "Follow official IMD & SDMA evacuation directives for coastal zones.",
      "Secure loose roofing, outdoor items, and glass windows.",
      "Stay indoors away from windows; beware of the calm 'eye' of the storm.",
      "Fishermen must remain off the sea until official all-clear."
    ],
    safetyActionsHi: [
      "तटीय क्षेत्रों के लिए IMD और SDMA के निकासी निर्देशों का पालन करें।",
      "छत की ढीली वस्तुएं और खिड़कियां सुरक्षित करें।",
      "घर के अंदर रहें; तूफान की शांत 'आंख' में बाहर न निकलें।",
      "मछुआरे आधिकारिक अनुमति तक समुद्र में न जाएं।"
    ]
  },
  tsunami: {
    id: "tsunami",
    labelEn: "Tsunami",
    labelHi: "सुनामी",
    color: "#dc2626",
    bgClass: "bg-red-600/20 text-red-300 border-red-500/40",
    defaultRadiusKm: 300,
    maxImpactRadiusKm: 800,
    decayHours: 24,
    isForecastable: false,
    safetyActionsEn: [
      "Move inland and to high ground immediately upon warning or receding sea.",
      "Do not return to coastal areas until INCOIS / NDMA issues an official cancellation.",
      "Expect multiple waves arriving minutes to hours apart."
    ],
    safetyActionsHi: [
      "चेतावनी या समुद्र का पानी पीछे हटने पर तुरंत ऊंचे और अंदरूनी क्षेत्र में जाएं।",
      "INCOIS / NDMA के रद्द करने तक तट पर न लौटें।",
      "कई लहरें कुछ मिनटों या घंटों के अंतर पर आ सकती हैं।"
    ]
  },
  forest_fire: {
    id: "forest_fire",
    labelEn: "Forest Fire",
    labelHi: "वनाग्नि",
    color: "#f97316",
    bgClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    defaultRadiusKm: 25,
    maxImpactRadiusKm: 100,
    decayHours: 36,
    isForecastable: true,
    safetyActionsEn: [
      "Avoid forested trails and follow Forest Department closures.",
      "Keep windows shut and use N95 masks if heavy smoke reaches settlements.",
      "Report active fires to emergency helpline 112 or state Forest Control."
    ],
    safetyActionsHi: [
      "जंगल के रास्तों से दूर रहें और वन विभाग के निर्देश मानें।",
      "धुआं आने पर खिड़कियां बंद रखें और N95 मास्क का उपयोग करें।",
      "सक्रिय आग की सूचना 112 या वन नियंत्रण कक्ष को दें।"
    ]
  },
  landslide: {
    id: "landslide",
    labelEn: "Landslide",
    labelHi: "भूस्खलन",
    color: "#d97706",
    bgClass: "bg-amber-600/15 text-amber-400 border-amber-500/30",
    defaultRadiusKm: 20,
    maxImpactRadiusKm: 60,
    decayHours: 48,
    isForecastable: true,
    safetyActionsEn: [
      "Stay alert for tilted trees, ground cracks, or sudden mudflows after heavy rain.",
      "Avoid hillside highways at night during red/orange rainfall alerts.",
      "Move perpendicular to the slide path if debris begins moving."
    ],
    safetyActionsHi: [
      "भारी बारिश के बाद पेड़ों के झुकने, दरारों और मलबा प्रवाह पर नजर रखें।",
      "रेड/ऑरेंज अलर्ट में रात के समय पहाड़ी सड़कों से बचें।",
      "मलबा गिरने पर ढलान से बगल की दिशा में सुरक्षित हटें।"
    ]
  },
  cloudburst: {
    id: "cloudburst",
    labelEn: "Cloudburst",
    labelHi: "बादल फटना",
    color: "#0284c7",
    bgClass: "bg-sky-600/15 text-sky-300 border-sky-500/30",
    defaultRadiusKm: 30,
    maxImpactRadiusKm: 80,
    decayHours: 18,
    isForecastable: false,
    safetyActionsEn: [
      "Move away from mountain streams, nullahs, and steep slopes immediately.",
      "Seek shelter in sturdy buildings on elevated ground."
    ],
    safetyActionsHi: [
      "पहाड़ी नालों, नदी किनारों और खड़ी ढलानों से तुरंत दूर जाएं।",
      "ऊंचे स्थान पर मजबूत भवन में शरण लें।"
    ]
  },
  extreme_rainfall: {
    id: "extreme_rainfall",
    labelEn: "Extreme Rainfall",
    labelHi: "अत्यधिक वर्षा",
    color: "#38bdf8",
    bgClass: "bg-sky-400/15 text-sky-300 border-sky-400/30",
    defaultRadiusKm: 75,
    maxImpactRadiusKm: 200,
    decayHours: 36,
    isForecastable: true,
    safetyActionsEn: [
      "Postpone travel across flood-prone or hilly stretches.",
      "Monitor IMD district alerts and CWC river gauge updates."
    ],
    safetyActionsHi: [
      "बाढ़ संभावित या पहाड़ी मार्गों की यात्रा स्थगित करें।",
      "IMD जिला चेतावनी और CWC नदी जलस्तर पर नजर रखें।"
    ]
  },
  lightning: {
    id: "lightning",
    labelEn: "Lightning",
    labelHi: "आकाशीय बिजली",
    color: "#eab308",
    bgClass: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    defaultRadiusKm: 35,
    maxImpactRadiusKm: 100,
    decayHours: 6,
    isForecastable: true,
    safetyActionsEn: [
      "Go inside a sturdy enclosed building immediately; avoid isolated trees and open fields.",
      "Stay away from corded phones, plumbing, and metallic structures.",
      "Wait 30 minutes after the last thunder before resuming outdoor activity."
    ],
    safetyActionsHi: [
      "तुरंत पक्के बंद भवन के अंदर जाएं; अकेले पेड़ और खुले मैदान से दूर रहें।",
      "बिजली के उपकरण, पाइप और धातु की वस्तुओं से दूरी बनाएं।",
      "आखिरी गड़गड़ाहट के 30 मिनट बाद ही बाहर निकलें।"
    ]
  },
  heatwave: {
    id: "heatwave",
    labelEn: "Heatwave",
    labelHi: "लू (हीटवेव)",
    color: "#f59e0b",
    bgClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    defaultRadiusKm: 150,
    maxImpactRadiusKm: 400,
    decayHours: 48,
    isForecastable: true,
    safetyActionsEn: [
      "Avoid direct sun exposure between 12:00 PM and 3:00 PM IST.",
      "Drink water, ORS, or lemon water regularly even if not thirsty.",
      "Check on elderly people, children, and outdoor workers."
    ],
    safetyActionsHi: [
      "दोपहर 12 से 3 बजे के बीच सीधी धूप से बचें।",
      "प्यास न होने पर भी नियमित पानी, ORS या नींबू पानी पिएं।",
      "बुजुर्गों, बच्चों और बाहर काम करने वालों का ध्यान रखें।"
    ]
  },
  cold_wave: {
    id: "cold_wave",
    labelEn: "Cold Wave",
    labelHi: "शीत लहर",
    color: "#67e8f9",
    bgClass: "bg-cyan-400/15 text-cyan-300 border-cyan-400/30",
    defaultRadiusKm: 150,
    maxImpactRadiusKm: 400,
    decayHours: 48,
    isForecastable: true,
    safetyActionsEn: [
      "Wear layered warm clothing covering head, neck, hands, and feet.",
      "Ensure safe ventilation when using heaters or indoor fires to prevent CO poisoning."
    ],
    safetyActionsHi: [
      "सिर, गर्दन, हाथ और पैर ढककर गर्म कपड़ों की परतें पहनें।",
      "हीटर या अंगीठी के उपयोग में वेंटिलेशन बनाए रखें।"
    ]
  },
  avalanche: {
    id: "avalanche",
    labelEn: "Avalanche",
    labelHi: "हिमस्खलन",
    color: "#bae6fd",
    bgClass: "bg-sky-200/15 text-sky-200 border-sky-200/30",
    defaultRadiusKm: 25,
    maxImpactRadiusKm: 80,
    decayHours: 48,
    isForecastable: true,
    safetyActionsEn: [
      "Follow DGRE avalanche bulletins and avoid steep snow-loaded slopes.",
      "Stay on designated cleared corridors in high-altitude zones."
    ],
    safetyActionsHi: [
      "DGRE हिमस्खलन बुलेटिन का पालन करें और बर्फीली खड़ी ढलानों से बचें।",
      "ऊंचाई वाले क्षेत्रों में केवल निर्धारित सुरक्षित रास्तों का उपयोग करें।"
    ]
  },
  dam_emergency: {
    id: "dam_emergency",
    labelEn: "Dam Emergency",
    labelHi: "बांध आपातकाल",
    color: "#6366f1",
    bgClass: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
    defaultRadiusKm: 50,
    maxImpactRadiusKm: 150,
    decayHours: 36,
    isForecastable: false,
    safetyActionsEn: [
      "Immediately evacuate downstream riverbanks following district administration instructions.",
      "Do not enter riverbeds for fishing or photography during gate discharge alerts."
    ],
    safetyActionsHi: [
      "प्रशासन के निर्देशानुसार बांध के निचले नदी किनारों को तुरंत खाली करें।",
      "गेट खुलने की चेतावनी के दौरान नदी क्षेत्र में न जाएं।"
    ]
  },
  industrial_accident: {
    id: "industrial_accident",
    labelEn: "Industrial Accident",
    labelHi: "औद्योगिक दुर्घटना",
    color: "#ec4899",
    bgClass: "bg-pink-500/15 text-pink-400 border-pink-500/30",
    defaultRadiusKm: 15,
    maxImpactRadiusKm: 50,
    decayHours: 24,
    isForecastable: false,
    safetyActionsEn: [
      "Move upwind and indoors if chemical odour or smoke is reported.",
      "Close doors/windows, turn off AC intake, and cover nose with a damp cloth."
    ],
    safetyActionsHi: [
      "रासायनिक गंध या धुएं की सूचना पर हवा की विपरीत दिशा में सुरक्षित अंदर जाएं।",
      "दरवाजे-खिड़कियां और AC बंद रखें और गीले कपड़े से नाक ढकें।"
    ]
  },
  air_pollution: {
    id: "air_pollution",
    labelEn: "Severe Air Pollution",
    labelHi: "गंभीर वायु प्रदूषण",
    color: "#94a3b8",
    bgClass: "bg-slate-400/15 text-slate-300 border-slate-400/30",
    defaultRadiusKm: 50,
    maxImpactRadiusKm: 150,
    decayHours: 24,
    isForecastable: true,
    safetyActionsEn: [
      "Limit outdoor exercise; wear a well-fitted N95/FFP2 mask when outdoors.",
      "Sensitive groups (asthma, elderly, children) should stay indoors with clean air."
    ],
    safetyActionsHi: [
      "बाहर व्यायाम कम करें और बाहर निकलते समय N95 मास्क पहनें।",
      "दमा रोगी, बुजुर्ग और बच्चे साफ हवा वाले बंद कमरों में रहें।"
    ]
  },
  severe_thunderstorm: {
    id: "severe_thunderstorm",
    labelEn: "Severe Thunderstorm",
    labelHi: "तीव्र आंधी-तूफान",
    color: "#facc15",
    bgClass: "bg-yellow-400/15 text-yellow-300 border-yellow-400/30",
    defaultRadiusKm: 60,
    maxImpactRadiusKm: 180,
    decayHours: 12,
    isForecastable: true,
    safetyActionsEn: [
      "Stay indoors away from windows and avoid parking vehicles under old trees or hoardings.",
      "Unplug sensitive electronics during peak storm activity."
    ],
    safetyActionsHi: [
      "खिड़कियों से दूर अंदर रहें और पुराने पेड़ों या होर्डिंग्स के नीचे वाहन न खड़ा करें।",
      "तेज तूफान के दौरान संवेदनशील इलेक्ट्रॉनिक उपकरणों के प्लग निकाल दें।"
    ]
  },
  coastal_inundation: {
    id: "coastal_inundation",
    labelEn: "Coastal Inundation",
    labelHi: "तटीय जलमग्नता",
    color: "#14b8a6",
    bgClass: "bg-teal-500/15 text-teal-400 border-teal-500/30",
    defaultRadiusKm: 40,
    maxImpactRadiusKm: 120,
    decayHours: 36,
    isForecastable: true,
    safetyActionsEn: [
      "Stay clear of beaches, jetties, and low-lying seawalls during high-wave alerts.",
      "Follow INCOIS swell-surge advisories for coastal operations."
    ],
    safetyActionsHi: [
      "ऊंची लहरों की चेतावनी के दौरान समुद्र तट और घाटों से दूर रहें।",
      "INCOIS की समुद्री सलाह का पालन करें।"
    ]
  },
  other_emergency: {
    id: "other_emergency",
    labelEn: "Official Emergency",
    labelHi: "आधिकारिक आपातकाल",
    color: "#fb7185",
    bgClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    defaultRadiusKm: 50,
    maxImpactRadiusKm: 150,
    decayHours: 24,
    isForecastable: false,
    safetyActionsEn: [
      "Follow instructions from official district administration and NDMA/SDMA channels.",
      "Call 112 for immediate emergency assistance."
    ],
    safetyActionsHi: [
      "जिला प्रशासन और NDMA/SDMA के आधिकारिक निर्देशों का पालन करें।",
      "तत्काल सहायता के लिए 112 पर कॉल करें।"
    ]
  }
};

export const DISASTER_LIST: DisasterMeta[] = Object.values(DISASTER_META);

export const COVERAGE_MATRIX: CoverageEntry[] = [
  { category: "earthquake", status: "live_integrated", primarySources: ["USGS FDSNWS", "GDACS", "NDMA SACHET"], geographicCoverage: "Pan-India + neighbouring seismic belt (6°N–38°N, 68°E–98°E)", updateFrequency: "2–5 min", limitations: "NCS direct API has no open JSON endpoint; USGS may omit micro-quakes (<M2.5) inside India." },
  { category: "flood", status: "partial_feed", primarySources: ["NDMA SACHET CAP", "GDACS", "ReliefWeb", "NASA EONET"], geographicCoverage: "India (alert-driven via SACHET/CWC/SDMAs)", updateFrequency: "5–15 min", limitations: "Real-time CWC river gauge telemetry API requires official clearance." },
  { category: "flash_flood", status: "partial_feed", primarySources: ["NDMA SACHET CAP", "Open-Meteo Rainfall"], geographicCoverage: "India (where CAP issued)", updateFrequency: "5–15 min", limitations: "High-resolution local basin discharge data not openly published." },
  { category: "urban_flooding", status: "weather_proxy", primarySources: ["NDMA SACHET CAP", "Open-Meteo Rainfall"], geographicCoverage: "Major Indian metros + SACHET alerts", updateFrequency: "15–30 min", limitations: "Municipal drainage sensor feeds are not publicly available." },
  { category: "cyclone", status: "live_integrated", primarySources: ["GDACS", "NDMA SACHET CAP", "NASA EONET"], geographicCoverage: "Bay of Bengal, Arabian Sea & Indian coast", updateFrequency: "5–15 min", limitations: "Direct IMD cyclone track JSON requires api.imd.gov.in registration & IP binding." },
  { category: "tsunami", status: "partial_feed", primarySources: ["GDACS", "NDMA SACHET CAP"], geographicCoverage: "Indian Ocean coastline (via SACHET/INCOIS CAP)", updateFrequency: "5 min", limitations: "Direct INCOIS API feed not publicly exposed without partnership." },
  { category: "forest_fire", status: "satellite_delayed", primarySources: ["NASA FIRMS VIIRS South Asia 24h CSV", "NASA EONET"], geographicCoverage: "South Asia / Pan-India", updateFrequency: "30–180 min (satellite pass latency)", limitations: "Satellite thermal anomalies include agricultural stubble/industrial flares; NOT instantaneous." },
  { category: "landslide", status: "partial_feed", primarySources: ["NDMA SACHET CAP", "NASA EONET", "India Disaster News RSS"], geographicCoverage: "Himalayan states, Western Ghats & Northeast (CAP-dependent)", updateFrequency: "15–30 min", limitations: "No open real-time GSI slope sensor API available." },
  { category: "cloudburst", status: "partial_feed", primarySources: ["NDMA SACHET CAP", "Open-Meteo"], geographicCoverage: "India (alert-driven)", updateFrequency: "10–15 min", limitations: "Doppler radar nowcasts require IMD authorization." },
  { category: "extreme_rainfall", status: "live_integrated", primarySources: ["NDMA SACHET CAP", "Open-Meteo Forecast"], geographicCoverage: "Pan-India major cities + CAP alerts", updateFrequency: "15 min", limitations: "Modelled precipitation may differ from local gauge readings." },
  { category: "lightning", status: "partial_feed", primarySources: ["NDMA SACHET CAP"], geographicCoverage: "India (where SDMA/IMD issues CAP lightning warning)", updateFrequency: "5–15 min", limitations: "Real-time strike-level lightning networks are proprietary." },
  { category: "heatwave", status: "live_integrated", primarySources: ["NDMA SACHET CAP", "Open-Meteo Forecast"], geographicCoverage: "Pan-India major cities + CAP alerts", updateFrequency: "30 min", limitations: "Station-level official IMD heatwave declaration requires IMD API." },
  { category: "cold_wave", status: "live_integrated", primarySources: ["NDMA SACHET CAP", "Open-Meteo Forecast"], geographicCoverage: "Pan-India major cities + CAP alerts", updateFrequency: "30 min", limitations: "Modelled minimum temperatures are supplementary to IMD bulletins." },
  { category: "avalanche", status: "partial_feed", primarySources: ["NDMA SACHET CAP"], geographicCoverage: "J&K, Ladakh, HP, Uttarakhand, Sikkim, Arunachal (CAP-dependent)", updateFrequency: "30 min", limitations: "Direct DGRE API unavailable publicly." },
  { category: "dam_emergency", status: "partial_feed", primarySources: ["NDMA SACHET CAP", "India Disaster News RSS"], geographicCoverage: "India (where authorities issue CAP warnings)", updateFrequency: "15–30 min", limitations: "Automated dam-gate discharge feeds are not universally public." },
  { category: "industrial_accident", status: "partial_feed", primarySources: ["India Disaster News RSS", "NDMA SACHET CAP"], geographicCoverage: "India (news/corroboration-based)", updateFrequency: "15–30 min", limitations: "News reports remain unverified until corroborated by official agencies." },
  { category: "air_pollution", status: "live_integrated", primarySources: ["Open-Meteo Air Quality (CAMS)"], geographicCoverage: "Pan-India major cities", updateFrequency: "60 min", limitations: "Modelled CAMS PM2.5/AQI is supplementary; CPCB ground station API requires key." },
  { category: "severe_thunderstorm", status: "live_integrated", primarySources: ["NDMA SACHET CAP", "Open-Meteo Forecast"], geographicCoverage: "Pan-India", updateFrequency: "10–15 min", limitations: "Squall wind gusts require local radar verification." },
  { category: "coastal_inundation", status: "partial_feed", primarySources: ["NDMA SACHET CAP"], geographicCoverage: "Indian coastal districts (CAP-dependent)", updateFrequency: "15 min", limitations: "INCOIS tide-gauge telemetry requires institutional access." },
  { category: "other_emergency", status: "partial_feed", primarySources: ["NDMA SACHET CAP", "ReliefWeb", "India Disaster News RSS"], geographicCoverage: "Pan-India", updateFrequency: "15–30 min", limitations: "Coverage depends on publisher uptime and feed availability." }
];