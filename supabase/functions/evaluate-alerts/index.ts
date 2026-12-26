import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async (req: Request) => {
  const secret = Deno.env.get("INGEST_CRON_SECRET");
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
  }
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: "Missing env" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
  const supabase = createClient(supabaseUrl, serviceKey);
  const { data: events } = await supabase
    .from("disaster_events")
    .select("id, category, alert_level, title, verification_status, is_synthetic")
    .eq("is_active", true)
    .eq("is_synthetic", false)
    .in("alert_level", ["warning", "critical"])
    .neq("verification_status", "unverified_report")
    .limit(20);

  return new Response(JSON.stringify({ ok: true, eligibleForAlerting: events?.length ?? 0, evaluatedAtUtc: new Date().toISOString() }), {
    headers: { "Content-Type": "application/json" }
  });
});