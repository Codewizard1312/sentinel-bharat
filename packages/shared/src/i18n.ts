import type { SupportedLocale } from "./types";

export interface LanguageMeta {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  rtl: boolean;
  complete: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: "en", name: "English", nativeName: "English", rtl: false, complete: true },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", rtl: false, complete: true },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", rtl: false, complete: false },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", rtl: false, complete: false },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", rtl: false, complete: false },
  { code: "mr", name: "Marathi", nativeName: "मराठी", rtl: false, complete: false },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", rtl: false, complete: false },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", rtl: false, complete: false },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", rtl: false, complete: false },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", rtl: false, complete: false },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", rtl: false, complete: false },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া", rtl: false, complete: false },
  { code: "ur", name: "Urdu", nativeName: "اردو", rtl: true, complete: false }
];

const EN = {
  brand: "Sentinel Bharat",
  tagline: "Detect Early. Alert Instantly. Protect Lives.",
  unofficialDisclaimer:
    "Independent open-source disaster intelligence platform — NOT an official government warning service. In emergencies, follow NDMA/IMD/SDMA directives and dial 112.",
  navDashboard: "Dashboard",
  navMap: "Live Map",
  navWarnings: "Warnings",
  navNearby: "Nearby",
  navSatellite: "Satellite",
  navWeather: "Weather",
  navAnalytics: "Analytics",
  navEmergency: "Emergency",
  navFamily: "Family Safety",
  navGuides: "Preparedness",
  navLocations: "Saved Places",
  navSources: "Sources",
  navStatus: "Status",
  navAdmin: "Admin",
  activeAlerts: "Active Events",
  officialWarnings: "Official Warnings",
  sourcesOnline: "Sources Online",
  affectedStates: "Affected States",
  testAlarm: "Test Alarm",
  acknowledge: "Acknowledge Alert",
  dial112: "Open Dialler: 112",
  lastUpdated: "Last Updated",
  noDataDisclaimer: "No active events returned does NOT guarantee an area is safe. Verify source health and official bulletins."
};

const HI: typeof EN = {
  brand: "सेंटिनल भारत",
  tagline: "जल्दी पहचानें। तुरंत सचेत करें। जीवन बचाएं।",
  unofficialDisclaimer:
    "यह एक स्वतंत्र ओपन-सोर्स आपदा सूचना मंच है — यह आधिकारिक सरकारी चेतावनी सेवा नहीं है। आपातकाल में NDMA/IMD/SDMA के निर्देशों का पालन करें और 112 पर कॉल करें।",
  navDashboard: "डैशबोर्ड",
  navMap: "लाइव मानचित्र",
  navWarnings: "चेतावनियां",
  navNearby: "नजदीकी खतरे",
  navSatellite: "उपग्रह डेटा",
  navWeather: "मौसम",
  navAnalytics: "विश्लेषण",
  navEmergency: "आपातकालीन",
  navFamily: "परिवार सुरक्षा",
  navGuides: "तैयारी गाइड",
  navLocations: "सहेजे स्थान",
  navSources: "डेटा स्रोत",
  navStatus: "सिस्टम स्थिति",
  navAdmin: "प्रशासन",
  activeAlerts: "सक्रिय घटनाएं",
  officialWarnings: "आधिकारिक चेतावनियां",
  sourcesOnline: "ऑनलाइन स्रोत",
  affectedStates: "प्रभावित राज्य",
  testAlarm: "अलार्म परीक्षण",
  acknowledge: "चेतावनी स्वीकार करें",
  dial112: "डायलर खोलें: 112",
  lastUpdated: "अंतिम अपडेट",
  noDataDisclaimer: "कोई सक्रिय घटना न दिखने का अर्थ यह नहीं है कि क्षेत्र पूरी तरह सुरक्षित है। स्रोत स्थिति और आधिकारिक बुलेटिन जांचें।"
};

export const DICTIONARY: Record<string, typeof EN> = { en: EN, hi: HI };

export function getTranslations(locale: SupportedLocale) {
  return {
    t: DICTIONARY[locale] ?? EN,
    isFallback: !DICTIONARY[locale],
    rtl: SUPPORTED_LANGUAGES.find((l) => l.code === locale)?.rtl ?? false
  };
}