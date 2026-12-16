let revenueChart,channelChart;
export function renderCharts(rows){
 if(!window.Chart)return;
 const byDate=new Map();rows.forEach(r=>byDate.set(r.date,(byDate.get(r.date)||0)+Number(r.revenue||0)));
 const dates=[...byDate.keys()].sort();const values=dates.map(d=>byDate.get(d));
 const channels=new Map();rows.forEach(r=>channels.set(r.channel,(channels.get(r.channel)||0)+Number(r.spend||0)));
 const ctx=document.getElementById("revenueChart");
 if(ctx){revenueChart?.destroy();revenueChart=new Chart(ctx,{type:"line",data:{labels:dates,datasets:[{label:"Revenue",data:values,borderColor:"#818cf8",backgroundColor:"rgba(129,140,248,.12)",fill:true,tension:.35,pointRadius:3}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:{color:"#94a3b8"},grid:{color:"rgba(148,163,184,.08)"}},y:{ticks:{color:"#94a3b8"},grid:{color:"rgba(148,163,184,.08)"}}}}});}
 const c=document.getElementById("channelChart");
 if(c){channelChart?.destroy();channelChart=new Chart(c,{type:"doughnut",data:{labels:[...channels.keys()],datasets:[{data:[...channels.values()],backgroundColor:["#818cf8","#22d3ee","#4ade80","#fbbf24","#f472b6"],borderColor:"#152238",borderWidth:3}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom",labels:{color:"#cbd5e1",padding:14,font:{size:10}}}}}});}
}
