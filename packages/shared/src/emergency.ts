import type { EmergencyContact } from "./types";

export const VERIFIED_EMERGENCY_CONTACTS: EmergencyContact[] = [
  { id: "nat-112", name: "Emergency Response Support System (ERSS)", number: "112", scope: "national", category: "emergency", description: "India's single pan-India emergency number for Police, Fire, Ambulance & Disaster response.", verifiedSource: "Ministry of Home Affairs, Govt. of India" },
  { id: "nat-1078", name: "NDMA Disaster Helpline", number: "1078", scope: "national", category: "disaster", description: "National Disaster Management Authority disaster helpline / control room.", verifiedSource: "NDMA (ndma.gov.in)" },
  { id: "nat-1070", name: "State Emergency Operations Centre (SEOC)", number: "1070", scope: "national", category: "disaster", description: "Toll-free state-level disaster relief control room (routes by state).", verifiedSource: "NDMA / SDMAs" },
  { id: "nat-1077", name: "District Emergency Operations Centre (DEOC)", number: "1077", scope: "national", category: "disaster", description: "District collectorate disaster management control room.", verifiedSource: "NDMA / District Administration" },
  { id: "nat-108", name: "Emergency Ambulance Service", number: "108", scope: "national", category: "ambulance", description: "Medical & trauma emergency ambulance service across participating states.", verifiedSource: "National Health Mission" },
  { id: "nat-100", name: "Police Control Room", number: "100", scope: "national", category: "police", description: "Direct police emergency line (integrated with 112 in most states).", verifiedSource: "Ministry of Home Affairs" },
  { id: "nat-101", name: "Fire & Rescue Services", number: "101", scope: "national", category: "fire", description: "Fire brigade emergency line.", verifiedSource: "Ministry of Home Affairs" },
  { id: "nat-1554", name: "Indian Coast Guard SAR", number: "1554", scope: "national", category: "coast_guard", description: "Maritime distress & search-and-rescue emergency helpline.", verifiedSource: "Indian Coast Guard" },
  { id: "nat-1091", name: "Women Helpline", number: "1091", scope: "national", category: "women", description: "National helpline for women in distress.", verifiedSource: "Ministry of Home Affairs" },
  { id: "nat-1098", name: "Childline India", number: "1098", scope: "national", category: "child", description: "24×7 emergency helpline for children in need of care and protection.", verifiedSource: "Ministry of Women & Child Development" },
  { id: "nat-139", name: "Indian Railways Helpline", number: "139", scope: "national", category: "railway", description: "Railway security, medical and disaster assistance helpline.", verifiedSource: "Indian Railways" },
  { id: "st-as", name: "Assam SDMA Control Room", number: "1070", scope: "state", state: "Assam", category: "disaster", description: "Assam State Disaster Management Authority flood & disaster helpline.", verifiedSource: "ASDMA" },
  { id: "st-od", name: "Odisha OSDMA Control Room", number: "1070", scope: "state", state: "Odisha", category: "disaster", description: "Odisha State Disaster Management Authority cyclone & flood helpline.", verifiedSource: "OSDMA" },
  { id: "st-kl", name: "Kerala KSDMA Control Room", number: "1077", scope: "state", state: "Kerala", category: "disaster", description: "Kerala State & District Disaster Management helpline.", verifiedSource: "KSDMA" },
  { id: "st-uk", name: "Uttarakhand SEOC", number: "1070", scope: "state", state: "Uttarakhand", category: "disaster", description: "Uttarakhand State Emergency Operations Centre for landslide/flood alerts.", verifiedSource: "USDMA" },
  { id: "st-hp", name: "Himachal Pradesh SDMA", number: "1070", scope: "state", state: "Himachal Pradesh", category: "disaster", description: "Himachal Pradesh State Disaster Management Authority helpline.", verifiedSource: "HPSDMA" },
  { id: "st-tn", name: "Tamil Nadu TNSDMA", number: "1070", scope: "state", state: "Tamil Nadu", category: "disaster", description: "Tamil Nadu State Disaster Management Authority cyclone & rain helpline.", verifiedSource: "TNSDMA" },
  { id: "st-mh", name: "Maharashtra Mantralaya Control", number: "1070", scope: "state", state: "Maharashtra", category: "disaster", description: "Maharashtra State Emergency Operations Centre.", verifiedSource: "SDMA Maharashtra" },
  { id: "st-gj", name: "Gujarat GSDMA Control Room", number: "1070", scope: "state", state: "Gujarat", category: "disaster", description: "Gujarat State Disaster Management Authority emergency line.", verifiedSource: "GSDMA" },
  { id: "st-dl", name: "Delhi DDMA Helpline", number: "1077", scope: "state", state: "Delhi", category: "disaster", description: "Delhi Disaster Management Authority district control room.", verifiedSource: "DDMA" }
];

export interface GoBagItem {
  id: string;
  labelEn: string;
  labelHi: string;
  category: "essentials" | "medical" | "documents" | "communication";
}

export const EMERGENCY_CHECKLIST: GoBagItem[] = [
  { id: "water", labelEn: "3 litres of clean drinking water per person (3-day supply)", labelHi: "प्रति व्यक्ति 3 लीटर साफ पीने का पानी (3 दिन की आपूर्ति)", category: "essentials" },
  { id: "food", labelEn: "Non-perishable dry rations & ORS packets", labelHi: "सूखा राशन और ORS के पैकेट", category: "essentials" },
  { id: "torch", labelEn: "Torch / headlamp with spare batteries", labelHi: "अतिरिक्त बैटरी सहित टॉर्च / हेडलैंप", category: "essentials" },
  { id: "whistle", labelEn: "Emergency whistle to signal rescuers", labelHi: "बचाव दल को संकेत देने के लिए सीटी", category: "essentials" },
  { id: "firstaid", labelEn: "First-aid kit, antiseptic, bandages & essential prescriptions", labelHi: "प्राथमिक चिकित्सा किट, एंटीसेप्टिक, पट्टियां और जरूरी दवाएं", category: "medical" },
  { id: "masks", labelEn: "N95 masks (smoke, dust, ash, air pollution)", labelHi: "N95 मास्क (धुआं, धूल, वायु प्रदूषण)", category: "medical" },
  { id: "docs", labelEn: "Waterproof pouch with ID copies (Aadhaar/PAN), insurance & medical info", labelHi: "वाटरप्रूफ पाउच में पहचान पत्र, बीमा और मेडिकल दस्तावेजों की प्रतियां", category: "documents" },
  { id: "cash", labelEn: "Small denomination emergency cash", labelHi: "छोटे नोटों में आपातकालीन नकदी", category: "documents" },
  { id: "powerbank", labelEn: "Fully charged power bank & charging cables", labelHi: "पूरी तरह चार्ज पावर बैंक और केबल", category: "communication" },
  { id: "contacts", labelEn: "Printed list of family & 112 / 1070 / 1077 numbers", labelHi: "परिवार और 112 / 1070 / 1077 नंबरों की प्रिंटेड सूची", category: "communication" }
];