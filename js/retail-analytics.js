import { readTransactions, money } from "./retail-store.js";
import { setupLogout } from "./app.js";
setupLogout();
const $ = id => document.getElementById(id);
const allRows = readTransactions();
let charts = {};
const chartColors = ["#a855f7","#7c3aed","#22d3ee","#ec4899","#6366f1","#14b8a6","#f59e0b","#8b5cf6"];
const num = value => Number(value || 0);
const net = row => Math.max(0, num(row.units_sold) * num(row.unit_price) - num(row.discount) - num(row.returns));
const dateKey = row => String(row.date || "").slice(0,10);
const fmtCount = n => Number(n || 0).toLocaleString("en-IN");
const destroyCharts = () => { Object.values(charts).forEach(c => c?.destroy()); charts = {}; };
function rangeRows() {
  let rows = [...allRows];
  const from = $("dateFrom").value, to = $("dateTo").value;
  if (from) rows = rows.filter(r => dateKey(r) >= from);
  if (to) rows = rows.filter(r => dateKey(r) <= to);
  return rows;
}
function setPreset(period) {
  const dates = allRows.map(dateKey).filter(Boolean).sort();
  if (!dates.length) { $("dateFrom").value = ""; $("dateTo").value = ""; return; }
  const latest = new Date(`${dates.at(-1)}T00:00:00`);
  let start = new Date(latest);
  if (period === "daily") {}
  else if (period === "weekly") start.setDate(start.getDate() - 6);
  else if (period === "monthly") start = new Date(latest.getFullYear(), latest.getMonth(), 1);
  else { $("dateFrom").value = dates[0]; $("dateTo").value = dates.at(-1); return; }
  $("dateFrom").value = start.toISOString().slice(0,10);
  $("dateTo").value = latest.toISOString().slice(0,10);
}
function group(rows, keyFn) {
  const map = new Map();
  for (const r of rows) {
    const key = keyFn(r) || "Uncategorized";
    const current = map.get(key) || {label:key,sales:0,units:0,cost:0,stock:null};
    current.sales += net(r);
    current.units += num(r.units_sold);
    current.cost += num(r.cost_of_goods);
    if (r.stock_on_hand !== null && r.stock_on_hand !== "" && r.stock_on_hand !== undefined) current.stock = num(r.stock_on_hand);
    map.set(key,current);
  }
  return [...map.values()];
}
function chart(id, type, labels, values, label, colors = chartColors) {
  const canvas = $(id);
  if (!canvas || !window.Chart) return null;
  return new Chart(canvas, {
    type, data:{labels,datasets:[{label,data:values,borderColor:"#c084fc",backgroundColor:type==="line"?"rgba(168,85,247,.18)":colors,borderWidth:2,tension:.35,fill:type==="line"}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:type==="doughnut"||type==="pie",position:"bottom",labels:{color:"#d9ccef",boxWidth:10,font:{size:10}}}},scales:type==="bar"||type==="line"?{x:{ticks:{color:"#aaa0c4"},grid:{color:"#ffffff0a"}},y:{beginAtZero:true,ticks:{color:"#aaa0c4",callback:v=>"₹"+Number(v).toLocaleString("en-IN")},grid:{color:"#ffffff12"}}}:{}}
  });
}
function render() {
  const rows = rangeRows();
  const sales = rows.reduce((n,r)=>n+net(r),0);
  const units = rows.reduce((n,r)=>n+num(r.units_sold),0);
  const ids = new Set(rows.map(r=>r.transaction_id).filter(Boolean));
  const orders = ids.size || (rows.length ? rows.length : 0);
  const hasCost = rows.some(r=>r.cost_of_goods !== null && r.cost_of_goods !== undefined && r.cost_of_goods !== "");
  const cost = rows.reduce((n,r)=>n+num(r.cost_of_goods),0);
  $("anSales").textContent = money(sales);
  $("anUnits").textContent = fmtCount(units);
  $("anOrders").textContent = fmtCount(orders);
  $("anProfit").textContent = hasCost ? money(sales-cost) : "—";
  $("anProfitNote").textContent = hasCost ? "Net sales less supplied cost of goods" : "Requires cost of goods data";
  const byDate = group(rows,dateKey).sort((a,b)=>a.label.localeCompare(b.label));
  const byCategory = group(rows,r=>r.category || "Uncategorized").sort((a,b)=>b.sales-a.sales);
  const byShop = group(rows,r=>r.shop_name).sort((a,b)=>b.sales-a.sales);
  const byUnits = [...byCategory].sort((a,b)=>b.units-a.units);
  const byProduct = new Map();
  rows.forEach(r=>{
    const key = `${r.shop_name}||${r.product_name}`;
    const p = byProduct.get(key) || {product:r.product_name,shop:r.shop_name,category:r.category||"—",units:0,sales:0,cost:0,stock:null,hasCost:false};
    p.units += num(r.units_sold); p.sales += net(r); p.cost += num(r.cost_of_goods);
    if (r.cost_of_goods !== null && r.cost_of_goods !== undefined && r.cost_of_goods !== "") p.hasCost = true;
    if (r.stock_on_hand !== null && r.stock_on_hand !== undefined && r.stock_on_hand !== "") p.stock = num(r.stock_on_hand);
    byProduct.set(key,p);
  });
  const products = [...byProduct.values()].sort((a,b)=>b.sales-a.sales);
  $("analyticsProductRows").innerHTML = products.length ? products.map(p=>`<tr><td>${esc(p.product)}</td><td>${esc(p.shop)}</td><td>${esc(p.category)}</td><td>${fmtCount(p.units)}</td><td>${money(p.sales)}</td><td>${p.hasCost?money(p.sales-p.cost):"Not supplied"}</td><td>${p.stock===null?"Not supplied":fmtCount(p.stock)}</td></tr>`).join("") : '<tr><td colspan="7">No POS transactions match this date range.</td></tr>';
  destroyCharts();
  $("trendEmpty").hidden = rows.length > 0;
  $("categoryEmpty").hidden = byCategory.length > 0;
  $("salesTrendChart").hidden = rows.length === 0;
  $("categoryShareChart").hidden = byCategory.length === 0;
  if (rows.length) {
    charts.trend = chart("salesTrendChart","line",byDate.map(x=>x.label),byDate.map(x=>x.sales),"Net sales");
    charts.category = chart("categoryShareChart","doughnut",byCategory.map(x=>x.label),byCategory.map(x=>x.sales),"Net sales");
    charts.shop = chart("shopSalesChart","bar",byShop.map(x=>x.label),byShop.map(x=>x.sales),"Net sales");
    charts.units = chart("unitsMixChart","doughnut",byUnits.map(x=>x.label),byUnits.map(x=>x.units),"Units sold");
  } else {
    ["shopSalesChart","unitsMixChart"].forEach(id=>{const c=$(id);if(c)c.hidden=true;});
  }
}
function esc(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("analyticsPeriod").addEventListener("change",e=>{setPreset(e.target.value);render();});
$("dateFrom").addEventListener("change",()=>{$("analyticsPeriod").value="all";render();});
$("dateTo").addEventListener("change",()=>{$("analyticsPeriod").value="all";render();});
$("resetAnalytics").addEventListener("click",()=>{$("analyticsPeriod").value="monthly";setPreset("monthly");render();});
setPreset("monthly");
render();
