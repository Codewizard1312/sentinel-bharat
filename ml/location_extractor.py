"""Sentinel Bharat — Conservative Indian State/City Location Extractor."""
from __future__ import annotations
import re

STATE_PATTERNS: dict[str, tuple[str, ...]] = {
    "Andhra Pradesh": ("andhra pradesh", "visakhapatnam", "vijayawada", "tirupati", "kakinada"),
    "Assam": ("assam", "guwahati", "kaziranga", "silchar", "brahmaputra"),
    "Bihar": ("bihar", "patna", "darbhanga", "kosi", "muzaffarpur"),
    "Delhi": ("delhi", "new delhi", "ncr", "yamuna"),
    "Gujarat": ("gujarat", "ahmedabad", "kutch", "bhuj", "porbandar", "surat"),
    "Himachal Pradesh": ("himachal", "shimla", "mandi", "kullu", "manali"),
    "Jammu and Kashmir": ("jammu", "kashmir", "srinagar", "ramban"),
    "Jharkhand": ("jharkhand", "ranchi", "jamshedpur"),
    "Karnataka": ("karnataka", "bengaluru", "kodagu", "bandipur"),
    "Kerala": ("kerala", "wayanad", "idukki", "thrissur", "kochi"),
    "Maharashtra": ("maharashtra", "mumbai", "nagpur", "nashik", "raigad", "ratnagiri"),
    "Odisha": ("odisha", "bhubaneswar", "puri", "balasore", "ganjam", "similipal"),
    "Rajasthan": ("rajasthan", "jaipur", "jodhpur", "barmer"),
    "Sikkim": ("sikkim", "gangtok", "mangan"),
    "Tamil Nadu": ("tamil nadu", "chennai", "nagapattinam", "nilgiris"),
    "Telangana": ("telangana", "hyderabad"),
    "Uttar Pradesh": ("uttar pradesh", "lucknow", "kanpur", "noida", "jhansi"),
    "Uttarakhand": ("uttarakhand", "chamoli", "uttarkashi", "nainital", "dehradun", "joshimath"),
    "West Bengal": ("west bengal", "kolkata", "sundarbans"),
}


def extract_locations(text: str) -> dict:
    lower = text.lower()
    hits = []
    for state, terms in STATE_PATTERNS.items():
        for term in terms:
            if re.search(rf"\b{re.escape(term)}\b", lower):
                hits.append({"state": state, "matched_term": term})
                break
    return {
        "country": "India" if hits else None,
        "matches": hits,
        "ambiguous": len(hits) > 1,
        "primary_state": hits[0]["state"] if len(hits) == 1 else None,
    }