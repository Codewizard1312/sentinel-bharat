// Supabase Edge Function: ingest-disasters
// Invoked by pg_cron / scheduled runner with Authorization header matching INGEST_CRON_SECRET.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async (req: Request) => {
  const secret = Deno.env.get("INGEST_CRON_SECRET");
  const authHeader = req.headers.get("authorization") ?? "";
  if (secret && authHeader !== `Bearer ${secret}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: "Missing Supabase env vars" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const startedAt = Date.now();
  let inserted = 0;

  try {
    const usgsUrl = "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=6&maxlatitude=38&minlongitude=68&maxlongitude=98&limit=50&orderby=time";
    const resp = await fetch(usgsUrl, { signal: AbortSignal.timeout(10000) });
    if (!resp.ok) throw new Error(`USGS HTTP ${resp.status}`);
    const data = await resp.json();
    const features = Array.isArray(data?.features) ? data.features : [];

    for (const f of features) {
      const coords = f?.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      const depthKm = Number(coords[2] ?? 10);
      const mag = Number(f?.properties?.mag ?? 0);
      const title = String(f?.properties?.title ?? "Earthquake");
      const timeMs = Number(f?.properties?.time ?? Date.now());
      const publishedAt = new Date(timeMs).toISOString();
      const fingerprint = `usgs:${f.id}`;
      const alertLevel = mag >= 6.5 ? "critical" : mag >= 5.5 ? "warning" : mag >= 4.5 ? "watch" : mag >= 3.5 ? "advisory" : "informational";

      const { error } = await supabase.from("disaster_events").upsert({
        fingerprint,
        category: "earthquake",
        title,
        summary: `Magnitude ${mag.toFixed(1)} earthquake at depth ${depthKm.toFixed(1)} km reported by USGS.`,
        alert_level: alertLevel,
        verification_status: "confirmed_observation",
        location: `SRID=4326;POINT(${lng} ${lat})`,
        magnitude: mag,
        depth_km: depthKm,
        published_at: publishedAt,
        observed_at: publishedAt,
        primary_source_id: "usgs_earthquakes",
        is_active: true,
        is_synthetic: false,
        confidence_score: 0.95
      }, { onConflict: "fingerprint" });

      if (!error) inserted++;
    }

    await supabase.from("source_health").upsert({
      source_id: "usgs_earthquakes",
      status: "online",
      last_checked_at: new Date().toISOString(),
      last_success_at: new Date().toISOString(),
      latency_ms: Date.now() - startedAt,
      event_count: features.length,
      consecutive_failures: 0
    });

    await supabase.rpc("expire_stale_events");

    return new Response(JSON.stringify({ ok: true, source: "usgs_earthquakes", fetched: features.length, upserted: inserted, latencyMs: Date.now() - startedAt }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown ingestion error";
    await supabase.from("dead_letter_jobs").insert({ source_id: "usgs_earthquakes", error_message: message });
    return new Response(JSON.stringify({ ok: false, error: message }), { status: 502, headers: { "Content-Type": "application/json" } });
  }
});