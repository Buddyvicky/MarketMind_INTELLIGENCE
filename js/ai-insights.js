import{getCampaigns,setupLogout,CONFIG,isSupabaseConfigured}from"./app.js";
import{aggregateRows,groupByCampaign,calculateMarketingMetrics}from"./metrics.js";
setupLogout();
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let observations=[];
function buildInsights(){
 const rows=getCampaigns(),totals=aggregateRows(rows),metrics=calculateMarketingMetrics(totals),campaigns=groupByCampaign(rows);
 observations=[];
 if(metrics.roas!==null)observations.push({title:`Blended ROAS: ${metrics.roas.toFixed(2)}x`,body:"Recorded revenue divided by recorded ad spend. Compare with gross margin and your target ROAS."});
 const ranked=[...campaigns].filter(c=>c.roas!==null).sort((a,b)=>b.roas-a.roas),best=ranked[0],worst=ranked[ranked.length-1];
 if(best)observations.push({title:`Top return: ${best.campaign_name}`,body:`${best.channel} recorded ${best.roas.toFixed(2)}x ROAS. Validate conversion volume, attribution and profitability before scaling.`});
 if(worst&&worst.campaign_name!==best?.campaign_name)observations.push({title:`Investigate: ${worst.campaign_name}`,body:`Lowest recorded ROAS is ${worst.roas.toFixed(2)}x. Review targeting, creative, landing page and tracking.`});
 const costly=[...campaigns].filter(c=>c.cpa!==null).sort((a,b)=>b.cpa-a.cpa)[0];
 if(costly)observations.push({title:`Highest acquisition cost: ${costly.campaign_name}`,body:`Recorded CPA is ${costly.cpa.toFixed(2)}. Compare with customer value and acceptable acquisition cost.`});
 if(metrics.ctr!==null)observations.push({title:`Blended CTR: ${metrics.ctr.toFixed(2)}%`,body:"Compare channel and campaign objectives rather than relying on one universal CTR benchmark."});
 document.getElementById("ruleInsights").innerHTML=observations.map(o=>`<div class="insight-item"><b>${esc(o.title)}</b><p>${esc(o.body)}</p></div>`).join("")||"Import campaign data to generate observations.";
 document.getElementById("insightCampaignCount").textContent=campaigns.length;
 document.getElementById("insightCTR").textContent=metrics.ctr===null?"N/A":metrics.ctr.toFixed(2)+"%";
 document.getElementById("insightROAS").textContent=metrics.roas===null?"N/A":metrics.roas.toFixed(2)+"x";
 document.getElementById("insightConversions").textContent=totals.conversions.toLocaleString();
}
buildInsights();
document.getElementById("refreshInsights").addEventListener("click",()=>{buildInsights();document.getElementById("aiStatus").textContent="Observations refreshed from current browser campaign data.";});
document.getElementById("exportInsights").addEventListener("click",()=>{
 const csv=["Insight,Explanation",...observations.map(o=>'"'+o.title.replace(/"/g,'""')+'","'+o.body.replace(/"/g,'""')+'"')].join("\\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="marketmind-ai-insights.csv";a.click();URL.revokeObjectURL(a.href);
});
document.getElementById("askAiBtn").addEventListener("click",async()=>{
 const q=document.getElementById("aiQuestion").value.trim(),status=document.getElementById("aiStatus"),answer=document.getElementById("aiAnswer");
 if(!q){status.textContent="Enter a question first.";status.className="form-message error";return;}
 if(!isSupabaseConfigured){status.textContent="AI is not connected. Configure Supabase and deploy the analyze-campaigns Edge Function. Rule-based insights remain available.";status.className="form-message error";return;}
 status.textContent="Analyzing campaign data…";answer.textContent="";
 try{
  const{supabaseClient}=await import("./app.js"),client=await supabaseClient();
  const{data:{session}}=await client.auth.getSession();if(!session)throw new Error("Sign in with your configured Supabase account.");
  const{data,error}=await client.functions.invoke(CONFIG.AI_FUNCTION_NAME,{body:{question:q,campaigns:getCampaigns()}});
  if(error)throw error;answer.textContent=data?.answer||JSON.stringify(data,null,2);status.textContent="Analysis complete.";status.className="form-message success";
 }catch(e){status.textContent=e.message||"AI request failed.";status.className="form-message error";}
});

document.querySelectorAll("[data-copilot-prompt]").forEach(button=>button.addEventListener("click",()=>{const q=document.getElementById("aiQuestion");if(q){q.value=button.dataset.copilotPrompt||"";q.focus();}}));