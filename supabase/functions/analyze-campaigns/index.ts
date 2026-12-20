// Supabase Edge Function: analyze-campaigns
// Configure AI_API_KEY, AI_MODEL and optionally AI_API_URL as function secrets.
// This starter expects a JSON body { question: string } and authenticated user JWT.
// It deliberately does not accept arbitrary campaign figures from the browser.
// TODO: Query authorized workspace data from PostgreSQL after implementing and testing RLS.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "http://localhost:5500",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);

  const apiKey = Deno.env.get("AI_API_KEY");
  const model = Deno.env.get("AI_MODEL");
  const apiUrl = Deno.env.get("AI_API_URL") ?? "https://api.openai.com/v1/chat/completions";
  if (!apiKey || !model) return json({ error: "AI function is not configured" }, 503);

  try {
    const body = await req.json();
    const question = typeof body.question === "string" ? body.question.trim().slice(0, 1000) : "";
    if (!question) return json({ error: "A question is required" }, 400);

    // Replace this placeholder with a server-side, membership-authorized database query.
    // Never trust workspace IDs or raw campaign metrics supplied by the client.
    const campaignSummary = {
      note: "No database query is wired yet. Connect authorized workspace aggregation here.",
      availableMetrics: ["spend", "impressions", "clicks", "conversions", "revenue"],
    };

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: "system", content: "You are a careful performance marketing analyst. Do not invent metrics. Clearly distinguish evidence from hypotheses. The campaign summary may be incomplete. Return concise plain text and state limitations." },
          { role: "user", content: `Question: ${question}\nCampaign summary: ${JSON.stringify(campaignSummary)}` },
        ],
      }),
    });
    if (!response.ok) return json({ error: "AI provider request failed", providerStatus: response.status }, 502);
    const result = await response.json();
    const answer = result?.choices?.[0]?.message?.content;
    if (typeof answer !== "string") return json({ error: "Unexpected AI response format" }, 502);
    return json({ answer, limitations: campaignSummary.note });
  } catch (error) {
    console.error("analyze-campaigns error", error);
    return json({ error: "Unable to analyze request" }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
