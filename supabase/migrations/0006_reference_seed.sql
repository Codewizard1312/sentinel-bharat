-- Sentinel Bharat — Migration 0006: Verified Reference Seed Data (NO fake disasters!)

insert into public.disaster_types (id, label_en, label_hi, default_radius_km, max_impact_radius_km, decay_hours, is_forecastable) values
  ('earthquake', 'Earthquake', 'भूकंप', 150, 500, 48, false),
  ('flood', 'Flood', 'बाढ़', 60, 200, 72, true),
  ('flash_flood', 'Flash Flood', 'अचानक बाढ़', 35, 100, 24, true),
  ('urban_flooding', 'Urban Flooding', 'शहरी जलभराव', 20, 60, 18, true),
  ('cyclone', 'Cyclone', 'चक्रवात', 250, 600, 96, true),
  ('tsunami', 'Tsunami', 'सुनामी', 300, 800, 24, false),
  ('forest_fire', 'Forest Fire', 'वनाग्नि', 25, 100, 36, true),
  ('landslide', 'Landslide', 'भूस्खलन', 20, 60, 48, true),
  ('cloudburst', 'Cloudburst', 'बादल फटना', 30, 80, 18, false),
  ('extreme_rainfall', 'Extreme Rainfall', 'अत्यधिक वर्षा', 75, 200, 36, true),
  ('lightning', 'Lightning', 'आकाशीय बिजली', 35, 100, 6, true),
  ('heatwave', 'Heatwave', 'लू (हीटवेव)', 150, 400, 48, true),
  ('cold_wave', 'Cold Wave', 'शीत लहर', 150, 400, 48, true),
  ('avalanche', 'Avalanche', 'हिमस्खलन', 25, 80, 48, true),
  ('dam_emergency', 'Dam Emergency', 'बांध आपातकाल', 50, 150, 36, false),
  ('industrial_accident', 'Industrial Accident', 'औद्योगिक दुर्घटना', 15, 50, 24, false),
  ('air_pollution', 'Severe Air Pollution', 'गंभीर वायु प्रदूषण', 50, 150, 24, true),
  ('severe_thunderstorm', 'Severe Thunderstorm', 'तीव्र आंधी-तूफान', 60, 180, 12, true),
  ('coastal_inundation', 'Coastal Inundation', 'तटीय जलमग्नता', 40, 120, 36, true),
  ('other_emergency', 'Official Emergency', 'आधिकारिक आपातकाल', 50, 150, 24, false)
on conflict (id) do nothing;

insert into public.source_registry (id, name, short_name, category, reliability_tier, endpoint_url, requires_auth, poll_interval_minutes) values
  ('ndma_sachet', 'NDMA SACHET (CAP 1.2 RSS)', 'NDMA SACHET', 'official_india', 'tier_1_official', 'https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml', false, 5),
  ('usgs_earthquakes', 'USGS Earthquake Hazards Program (FDSNWS)', 'USGS', 'international_scientific', 'tier_2_scientific', 'https://earthquake.usgs.gov/fdsnws/event/1/query', false, 5),
  ('gdacs', 'Global Disaster Alert and Coordination System', 'GDACS', 'international_scientific', 'tier_3_multilateral', 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/MAP', false, 10),
  ('nasa_eonet', 'NASA EONET v3', 'NASA EONET', 'satellite', 'tier_2_scientific', 'https://eonet.gsfc.nasa.gov/api/v3/events', false, 30),
  ('nasa_firms_csv', 'NASA FIRMS VIIRS South Asia 24h CSV', 'NASA FIRMS', 'satellite', 'tier_2_scientific', 'https://firms.modaps.eosdis.nasa.gov/data/active_fire/suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_South_Asia_24h.csv', false, 60),
  ('open_meteo', 'Open-Meteo Weather & Air Quality API', 'Open-Meteo', 'weather', 'tier_2_scientific', 'https://api.open-meteo.com/v1/forecast', false, 30),
  ('reliefweb_india', 'UN OCHA ReliefWeb India API', 'ReliefWeb', 'international_scientific', 'tier_3_multilateral', 'https://api.reliefweb.int/v1/disasters', false, 60),
  ('india_news_rss', 'India Disaster News RSS Monitor', 'News RSS', 'news_rss', 'tier_4_news', 'https://news.google.com/rss/search?q=India+earthquake+OR+flood+OR+cyclone+OR+landslide&hl=en-IN&gl=IN&ceid=IN:en', false, 20),
  ('imd_official_api', 'India Meteorological Department (IMD) Official API', 'IMD API', 'official_india', 'tier_1_official', 'https://api.imd.gov.in/public/index.php', true, 15),
  ('copernicus_sentinel', 'Copernicus Data Space (Sentinel-1/2)', 'Copernicus', 'satellite', 'tier_2_scientific', 'https://catalogue.dataspace.copernicus.eu/odata/v1/Products', true, 360)
on conflict (id) do nothing;

insert into public.emergency_contacts (id, name, number, scope, state, category, description, verified_source) values
  ('nat-112', 'Emergency Response Support System (ERSS)', '112', 'national', null, 'emergency', 'India single pan-India emergency number', 'Ministry of Home Affairs, Govt. of India'),
  ('nat-1078', 'NDMA Disaster Helpline', '1078', 'national', null, 'disaster', 'NDMA national control room', 'NDMA'),
  ('nat-1070', 'State Emergency Operations Centre (SEOC)', '1070', 'national', null, 'disaster', 'Toll-free state disaster relief helpline', 'NDMA / SDMAs'),
  ('nat-1077', 'District Emergency Operations Centre (DEOC)', '1077', 'national', null, 'disaster', 'District collectorate disaster helpline', 'NDMA / District Administration'),
  ('nat-108', 'Emergency Ambulance Service', '108', 'national', null, 'ambulance', 'Medical & trauma ambulance service', 'National Health Mission'),
  ('nat-1554', 'Indian Coast Guard SAR', '1554', 'national', null, 'coast_guard', 'Maritime search and rescue', 'Indian Coast Guard')
on conflict (id) do nothing;