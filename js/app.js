import { isSupabaseConfigured, CONFIG } from "./config.js";
const STORAGE_KEY = "marketmind_campaigns_v1";
const SESSION_KEY = "marketmind_demo_user";
export const SAMPLE_ROWS = [
 {date:"2026-12-01",campaign_name:"Summer Sale",channel:"Google Ads",spend:5000,impressions:50000,clicks:1500,conversions:75,revenue:15000},
 {date:"2026-12-01",campaign_name:"Winter Promo",channel:"Meta Ads",spend:4000,impressions:40000,clicks:1200,conversions:60,revenue:12000},
 {date:"2026-12-02",campaign_name:"Brand Search",channel:"Google Ads",spend:3000,impressions:25000,clicks:1000,conversions:100,revenue:18000},
 {date:"2026-12-02",campaign_name:"Product Launch",channel:"Meta Ads",spend:6000,impressions:60000,clicks:900,conversions:45,revenue:9000},
 {date:"2026-12-03",campaign_name:"Newsletter",channel:"Email",spend:500,impressions:12000,clicks:720,conversions:54,revenue:4500},
 {date:"2026-12-03",campaign_name:"Lead Gen",channel:"LinkedIn Ads",spend:2500,impressions:18000,clicks:360,conversions:18,revenue:7500}
];
export function getCampaigns(){
  try { const raw=localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : SAMPLE_ROWS; }
  catch { return SAMPLE_ROWS; }
}
export function saveCampaigns(rows){ localStorage.setItem(STORAGE_KEY,JSON.stringify(rows)); }
export function money(value,currency="INR"){
  return new Intl.NumberFormat("en-IN",{style:"currency",currency,maximumFractionDigits:0}).format(value||0);
}
export function number(value){return new Intl.NumberFormat("en-IN",{maximumFractionDigits:1}).format(value||0);}
export function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
export function requireDemoSession(){
  // Demo mode only. Production authorization must be enforced by Supabase Auth + RLS.
  if(!isSupabaseConfigured && !sessionStorage.getItem(SESSION_KEY) && !location.pathname.endsWith("index.html")){
    // Dashboard is intentionally previewable without login for local evaluation.
  }
}
export function setupLogout(){
 const btn=document.getElementById("logoutBtn");
 if(btn) btn.addEventListener("click",()=>{sessionStorage.removeItem(SESSION_KEY);location.href="login.html";});
}
export async function supabaseClient(){
 if(!isSupabaseConfigured) return null;
 const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
 return createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_ANON_KEY);
}
export {CONFIG,isSupabaseConfigured,STORAGE_KEY,SESSION_KEY};
