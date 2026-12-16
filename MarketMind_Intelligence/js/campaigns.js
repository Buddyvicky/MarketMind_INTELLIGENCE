import {getCampaigns,money,number,setupLogout} from "./app.js";
import {groupByCampaign} from "./metrics.js";
setupLogout();const input=document.getElementById("campaignSearch"),tbody=document.getElementById("campaignRows");
function render(){const q=input.value.toLowerCase();const rows=groupByCampaign(getCampaigns()).filter(r=>(r.campaign_name+" "+r.channel).toLowerCase().includes(q));
 tbody.innerHTML=rows.length?rows.map(r=>`<tr><td>${esc(r.campaign_name)}</td><td>${esc(r.channel)}</td><td>${money(r.spend)}</td><td>${number(r.impressions)}</td><td>${number(r.clicks)}</td><td>${r.ctr===null?"N/A":r.ctr.toFixed(2)+"%"}</td><td>${r.cpa===null?"N/A":money(r.cpa)}</td><td>${r.roas===null?"N/A":r.roas.toFixed(2)+"x"}</td></tr>`).join(""):'<tr><td colspan="8" class="table-empty">No matching campaigns found.</td></tr>';}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
input.addEventListener("input",render);render();
