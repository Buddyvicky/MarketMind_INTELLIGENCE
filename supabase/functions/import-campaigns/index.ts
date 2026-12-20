// Secure import endpoint scaffold.
// Implement server-side CSV parsing, workspace membership authorization,
// idempotency keys, row limits, validation, and transactional inserts before production.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  if (!req.headers.get("Authorization")?.startsWith("Bearer ")) return reply({ error: "Authentication required" }, 401);
  return reply({ error: "Import persistence is not implemented. Complete workspace authorization and transactional CSV import before use." }, 501);
});
const cors = { "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "http://localhost:5500", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
function reply(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } }); }
