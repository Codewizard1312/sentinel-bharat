import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) {
    return new Response(JSON.stringify({ ok: false, error: "Supabase not configured" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
  const supabase = createClient(supabaseUrl, anonKey);
  const { data, error } = await supabase.from("source_health").select("*");
  if (error) {
    return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
  return new Response(JSON.stringify({ ok: true, checkedAtUtc: new Date().toISOString(), sources: data ?? [] }), {
    headers: { "Content-Type": "application/json" }
  });
});