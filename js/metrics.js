export function safeDivide(a,b){return b>0?a/b:null;}
export function calculateMarketingMetrics(data){
 const spend=Number(data.spend)||0, impressions=Number(data.impressions)||0, clicks=Number(data.clicks)||0, conversions=Number(data.conversions)||0, revenue=Number(data.revenue)||0;
 return {
  ctr: safeDivide(clicks,impressions)===null?null:safeDivide(clicks,impressions)*100,
  cpc:safeDivide(spend,clicks), cpm:safeDivide(spend,impressions)===null?null:safeDivide(spend,impressions)*1000,
  cvr:safeDivide(conversions,clicks)===null?null:safeDivide(conversions,clicks)*100,
  cpa:safeDivide(spend,conversions), roas:safeDivide(revenue,spend),
  adSpendRoiProxy:safeDivide(revenue-spend,spend)===null?null:safeDivide(revenue-spend,spend)*100
 };
}
export function aggregateRows(rows){
 return rows.reduce((a,r)=>{for(const k of ["spend","impressions","clicks","conversions","revenue"])a[k]+=Number(r[k])||0;return a;},{spend:0,impressions:0,clicks:0,conversions:0,revenue:0});
}
export function groupByCampaign(rows){
 const map=new Map();
 for(const r of rows){const key=r.campaign_name;const cur=map.get(key)||{campaign_name:key,channel:r.channel,spend:0,impressions:0,clicks:0,conversions:0,revenue:0};
  for(const k of ["spend","impressions","clicks","conversions","revenue"])cur[k]+=Number(r[k])||0;map.set(key,cur);}
 return [...map.values()].map(r=>({...r,...calculateMarketingMetrics(r)}));
}
export function groupByDate(rows){
 const map=new Map(); for(const r of rows)map.set(r.date,(map.get(r.date)||0)+(Number(r.revenue)||0));
 return [...map.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([date,revenue])=>({date,revenue}));
}
export function groupByChannel(rows){
 const map=new Map();for(const r of rows)map.set(r.channel,(map.get(r.channel)||0)+(Number(r.spend)||0));
 return [...map.entries()].map(([channel,spend])=>({channel,spend}));
}
