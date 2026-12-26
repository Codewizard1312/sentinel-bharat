export interface IndianStateInfo {
  code: string;
  name: string;
  capital: string;
  type: "state" | "ut";
  lat: number;
  lng: number;
  coastal: boolean;
  himalayan: boolean;
  aliases: string[];
  majorCities: string[];
}

export const INDIA_BOUNDS = {
  minLat: 6.0,
  maxLat: 37.8,
  minLng: 67.5,
  maxLng: 98.0,
  center: { lat: 22.5937, lng: 78.9629 }
} as const;

export const INDIA_STATES: IndianStateInfo[] = [
  { code: "AP", name: "Andhra Pradesh", capital: "Amaravati", type: "state", lat: 15.9129, lng: 79.74, coastal: true, himalayan: false, aliases: ["andhra", "visakhapatnam", "vizag", "vijayawada", "tirupati", "kakinada"], majorCities: ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati"] },
  { code: "AR", name: "Arunachal Pradesh", capital: "Itanagar", type: "state", lat: 28.218, lng: 94.7278, coastal: false, himalayan: true, aliases: ["arunachal", "itanagar", "tawang"], majorCities: ["Itanagar", "Tawang", "Pasighat"] },
  { code: "AS", name: "Assam", capital: "Dispur", type: "state", lat: 26.2006, lng: 92.9376, coastal: false, himalayan: false, aliases: ["assam", "guwahati", "silchar", "dibrugarh", "kaziranga", "brahmaputra"], majorCities: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat"] },
  { code: "BR", name: "Bihar", capital: "Patna", type: "state", lat: 25.0961, lng: 85.3131, coastal: false, himalayan: false, aliases: ["bihar", "patna", "gaya", "muzaffarpur", "darbhanga", "bhagalpur", "kosi"], majorCities: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur"] },
  { code: "CG", name: "Chhattisgarh", capital: "Raipur", type: "state", lat: 21.2787, lng: 81.8661, coastal: false, himalayan: false, aliases: ["chhattisgarh", "raipur", "bilaspur", "bastar"], majorCities: ["Raipur", "Bilaspur", "Durg"] },
  { code: "GA", name: "Goa", capital: "Panaji", type: "state", lat: 15.2993, lng: 74.124, coastal: true, himalayan: false, aliases: ["goa", "panaji", "margao"], majorCities: ["Panaji", "Margao", "Vasco da Gama"] },
  { code: "GJ", name: "Gujarat", capital: "Gandhinagar", type: "state", lat: 22.2587, lng: 71.1924, coastal: true, himalayan: false, aliases: ["gujarat", "ahmedabad", "surat", "vadodara", "rajkot", "kutch", "bhuj", "dwarka", "porbandar"], majorCities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhuj"] },
  { code: "HR", name: "Haryana", capital: "Chandigarh", type: "state", lat: 29.0588, lng: 76.0856, coastal: false, himalayan: false, aliases: ["haryana", "gurugram", "gurgaon", "faridabad", "rohtak", "panipat", "ambala"], majorCities: ["Gurugram", "Faridabad", "Hisar", "Ambala"] },
  { code: "HP", name: "Himachal Pradesh", capital: "Shimla", type: "state", lat: 31.1048, lng: 77.1734, coastal: false, himalayan: true, aliases: ["himachal", "shimla", "manali", "kullu", "dharamshala", "mandi", "kinnaur", "spiti"], majorCities: ["Shimla", "Mandi", "Dharamshala", "Kullu"] },
  { code: "JH", name: "Jharkhand", capital: "Ranchi", type: "state", lat: 23.6102, lng: 85.2799, coastal: false, himalayan: false, aliases: ["jharkhand", "ranchi", "jamshedpur", "dhanbad"], majorCities: ["Ranchi", "Jamshedpur", "Dhanbad"] },
  { code: "KA", name: "Karnataka", capital: "Bengaluru", type: "state", lat: 15.3173, lng: 75.7139, coastal: true, himalayan: false, aliases: ["karnataka", "bengaluru", "bangalore", "mysuru", "mangaluru", "kodagu", "coorg", "udupi"], majorCities: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"] },
  { code: "KL", name: "Kerala", capital: "Thiruvananthapuram", type: "state", lat: 10.8505, lng: 76.2711, coastal: true, himalayan: false, aliases: ["kerala", "kochi", "cochin", "thiruvananthapuram", "trivandrum", "wayanad", "idukki", "kozhikode", "thrissur"], majorCities: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Wayanad"] },
  { code: "MP", name: "Madhya Pradesh", capital: "Bhopal", type: "state", lat: 22.9734, lng: 78.6569, coastal: false, himalayan: false, aliases: ["madhya pradesh", "bhopal", "indore", "jabalpur", "gwalior", "ujjain"], majorCities: ["Bhopal", "Indore", "Jabalpur", "Gwalior"] },
  { code: "MH", name: "Maharashtra", capital: "Mumbai", type: "state", lat: 19.7515, lng: 75.7139, coastal: true, himalayan: false, aliases: ["maharashtra", "mumbai", "pune", "nagpur", "thane", "raigad", "ratnagiri", "nashik", "kolhapur", "chiplun"], majorCities: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"] },
  { code: "MN", name: "Manipur", capital: "Imphal", type: "state", lat: 24.6637, lng: 93.9063, coastal: false, himalayan: false, aliases: ["manipur", "imphal"], majorCities: ["Imphal"] },
  { code: "ML", name: "Meghalaya", capital: "Shillong", type: "state", lat: 25.467, lng: 91.3662, coastal: false, himalayan: false, aliases: ["meghalaya", "shillong", "cherrapunji", "mawsynram"], majorCities: ["Shillong", "Tura"] },
  { code: "MZ", name: "Mizoram", capital: "Aizawl", type: "state", lat: 23.1645, lng: 92.9376, coastal: false, himalayan: false, aliases: ["mizoram", "aizawl"], majorCities: ["Aizawl"] },
  { code: "NL", name: "Nagaland", capital: "Kohima", type: "state", lat: 26.1584, lng: 94.5624, coastal: false, himalayan: false, aliases: ["nagaland", "kohima", "dimapur"], majorCities: ["Kohima", "Dimapur"] },
  { code: "OD", name: "Odisha", capital: "Bhubaneswar", type: "state", lat: 20.9517, lng: 85.0985, coastal: true, himalayan: false, aliases: ["odisha", "orissa", "bhubaneswar", "puri", "cuttack", "balasore", "paradip", "ganjam"], majorCities: ["Bhubaneswar", "Cuttack", "Puri", "Balasore"] },
  { code: "PB", name: "Punjab", capital: "Chandigarh", type: "state", lat: 31.1471, lng: 75.3412, coastal: false, himalayan: false, aliases: ["punjab", "amritsar", "ludhiana", "jalandhar", "patiala"], majorCities: ["Amritsar", "Ludhiana", "Jalandhar"] },
  { code: "RJ", name: "Rajasthan", capital: "Jaipur", type: "state", lat: 27.0238, lng: 74.2179, coastal: false, himalayan: false, aliases: ["rajasthan", "jaipur", "jodhpur", "udaipur", "jaisalmer", "bikaner", "barmer", "kota"], majorCities: ["Jaipur", "Jodhpur", "Udaipur", "Jaisalmer"] },
  { code: "SK", name: "Sikkim", capital: "Gangtok", type: "state", lat: 27.533, lng: 88.5122, coastal: false, himalayan: true, aliases: ["sikkim", "gangtok", "teesta", "mangan"], majorCities: ["Gangtok", "Namchi"] },
  { code: "TN", name: "Tamil Nadu", capital: "Chennai", type: "state", lat: 11.1271, lng: 78.6569, coastal: true, himalayan: false, aliases: ["tamil nadu", "chennai", "coimbatore", "madurai", "cuddalore", "nagapattinam", "thoothukudi", "nilgiris"], majorCities: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli"] },
  { code: "TS", name: "Telangana", capital: "Hyderabad", type: "state", lat: 18.1124, lng: 79.0193, coastal: false, himalayan: false, aliases: ["telangana", "hyderabad", "warangal", "khammam", "nizamabad"], majorCities: ["Hyderabad", "Warangal", "Khammam"] },
  { code: "TR", name: "Tripura", capital: "Agartala", type: "state", lat: 23.9408, lng: 91.9882, coastal: false, himalayan: false, aliases: ["tripura", "agartala"], majorCities: ["Agartala"] },
  { code: "UP", name: "Uttar Pradesh", capital: "Lucknow", type: "state", lat: 26.8467, lng: 80.9462, coastal: false, himalayan: false, aliases: ["uttar pradesh", "lucknow", "noida", "varanasi", "prayagraj", "kanpur", "agra", "gorakhpur", "ayodhya"], majorCities: ["Lucknow", "Noida", "Varanasi", "Kanpur", "Prayagraj"] },
  { code: "UK", name: "Uttarakhand", capital: "Dehradun", type: "state", lat: 30.0668, lng: 79.0193, coastal: false, himalayan: true, aliases: ["uttarakhand", "dehradun", "chamoli", "joshimath", "kedarnath", "rishikesh", "nainital", "uttarkashi", "pithoragarh"], majorCities: ["Dehradun", "Nainital", "Rishikesh", "Chamoli"] },
  { code: "WB", name: "West Bengal", capital: "Kolkata", type: "state", lat: 22.9868, lng: 87.855, coastal: true, himalayan: false, aliases: ["west bengal", "kolkata", "calcutta", "darjeeling", "siliguri", "sundarbans", "digha", "kalimpong"], majorCities: ["Kolkata", "Siliguri", "Darjeeling", "Asansol"] },
  { code: "AN", name: "Andaman and Nicobar Islands", capital: "Sri Vijaya Puram", type: "ut", lat: 11.7401, lng: 92.6586, coastal: true, himalayan: false, aliases: ["andaman", "nicobar", "port blair", "sri vijaya puram"], majorCities: ["Sri Vijaya Puram"] },
  { code: "CH", name: "Chandigarh", capital: "Chandigarh", type: "ut", lat: 30.7333, lng: 76.7794, coastal: false, himalayan: false, aliases: ["chandigarh"], majorCities: ["Chandigarh"] },
  { code: "DN", name: "Dadra and Nagar Haveli and Daman and Diu", capital: "Daman", type: "ut", lat: 20.1809, lng: 73.0169, coastal: true, himalayan: false, aliases: ["daman", "diu", "silvassa"], majorCities: ["Daman", "Silvassa"] },
  { code: "DL", name: "Delhi", capital: "New Delhi", type: "ut", lat: 28.6139, lng: 77.209, coastal: false, himalayan: false, aliases: ["delhi", "new delhi", "ncr", "yamuna"], majorCities: ["New Delhi"] },
  { code: "JK", name: "Jammu and Kashmir", capital: "Srinagar / Jammu", type: "ut", lat: 33.7782, lng: 76.5762, coastal: false, himalayan: true, aliases: ["jammu", "kashmir", "srinagar", "gulmarg", "anantnag", "ramban", "doda"], majorCities: ["Srinagar", "Jammu", "Anantnag"] },
  { code: "LA", name: "Ladakh", capital: "Leh", type: "ut", lat: 34.1526, lng: 77.5771, coastal: false, himalayan: true, aliases: ["ladakh", "leh", "kargil"], majorCities: ["Leh", "Kargil"] },
  { code: "LD", name: "Lakshadweep", capital: "Kavaratti", type: "ut", lat: 10.5667, lng: 72.6417, coastal: true, himalayan: false, aliases: ["lakshadweep", "kavaratti", "minicoy"], majorCities: ["Kavaratti"] },
  { code: "PY", name: "Puducherry", capital: "Puducherry", type: "ut", lat: 11.9416, lng: 79.8083, coastal: true, himalayan: false, aliases: ["puducherry", "pondicherry", "karaikal"], majorCities: ["Puducherry"] }
];

export const WEATHER_MONITOR_CITIES = [
  { city: "New Delhi", state: "Delhi", lat: 28.6139, lng: 77.209 },
  { city: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.8777 },
  { city: "Kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639 },
  { city: "Chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { city: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { city: "Hyderabad", state: "Telangana", lat: 17.385, lng: 78.4867 },
  { city: "Guwahati", state: "Assam", lat: 26.1445, lng: 91.7362 },
  { city: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714 },
  { city: "Bhubaneswar", state: "Odisha", lat: 20.2961, lng: 85.8245 },
  { city: "Shimla", state: "Himachal Pradesh", lat: 31.1048, lng: 77.1734 },
  { city: "Kochi", state: "Kerala", lat: 9.9312, lng: 76.2673 },
  { city: "Srinagar", state: "Jammu and Kashmir", lat: 34.0837, lng: 74.7973 }
] as const;

export function isWithinIndiaBbox(lat: number, lng: number): boolean {
  return lat >= INDIA_BOUNDS.minLat && lat <= INDIA_BOUNDS.maxLat && lng >= INDIA_BOUNDS.minLng && lng <= INDIA_BOUNDS.maxLng;
}

export function extractIndianStateFromText(text: string): { state?: IndianStateInfo; matchedAlias?: string; ambiguous: boolean } {
  const lower = text.toLowerCase();
  const matches: Array<{ state: IndianStateInfo; alias: string }> = [];
  for (const state of INDIA_STATES) {
    if (new RegExp(`\\b${escapeRegex(state.name.toLowerCase())}\\b`).test(lower)) {
      matches.push({ state, alias: state.name });
      continue;
    }
    for (const alias of state.aliases) {
      if (new RegExp(`\\b${escapeRegex(alias)}\\b`).test(lower)) {
        matches.push({ state, alias });
        break;
      }
    }
  }
  if (matches.length === 0) return { ambiguous: false };
  if (matches.length === 1) return { state: matches[0]!.state, matchedAlias: matches[0]!.alias, ambiguous: false };
  return { state: matches[0]!.state, matchedAlias: matches[0]!.alias, ambiguous: true };
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function nearestIndianState(lat: number, lng: number): IndianStateInfo {
  let best = INDIA_STATES[0]!;
  let bestDist = Infinity;
  for (const st of INDIA_STATES) {
    const d = Math.hypot(st.lat - lat, st.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      best = st;
    }
  }
  return best;
}