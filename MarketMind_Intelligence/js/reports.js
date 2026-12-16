import { getCampaigns, setupLogout, money, number } from "./app.js";
import { aggregateRows, calculateMarketingMetrics, groupByCampaign, groupByChannel } from "./metrics.js";

setupLogout();
const statusEl = document.getElementById("reportStatus");
const rows = getCampaigns();

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = `form-message ${type}`.trim();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function exportCsv() {
  const data = getCampaigns();
  if (!data.length) return setStatus("No campaign rows to export.", "error");
  const headers = ["date", "campaign_name", "channel", "spend", "impressions", "clicks", "conversions", "revenue"];
  const csv = [headers.join(","), ...data.map(row => headers.map(key => csvCell(row[key])).join(","))].join("\r\n");
  downloadBlob(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }), "marketmind-campaign-data.csv");
  setStatus(`Exported ${data.length} campaign rows as CSV.`, "success");
}

function makeInsights(campaigns, totals, metrics) {
  const insights = [];
  if (metrics.roas !== null) insights.push(["Overall performance", `Blended ROAS is ${metrics.roas.toFixed(2)}x, calculated as total revenue divided by total ad spend.`]);
  const best = [...campaigns].filter(c => c.roas !== null).sort((a, b) => b.roas - a.roas)[0];
  if (best) insights.push(["Top ROAS campaign", `${best.campaign_name} (${best.channel}) leads with ${best.roas.toFixed(2)}x ROAS.`]);
  const lowest = [...campaigns].filter(c => c.roas !== null).sort((a, b) => a.roas - b.roas)[0];
  if (lowest) insights.push(["ROAS improvement opportunity", `${lowest.campaign_name} (${lowest.channel}) has the lowest recorded ROAS at ${lowest.roas.toFixed(2)}x. Review targeting, creative, landing page and attribution.`]);
  const highCPA = [...campaigns].filter(c => c.cpa !== null).sort((a, b) => b.cpa - a.cpa)[0];
  if (highCPA) insights.push(["Highest acquisition cost", `${highCPA.campaign_name} has the highest CPA at ${highCPA.cpa.toFixed(2)}. Compare this with your allowable acquisition cost and customer lifetime value.`]);
  if (metrics.ctr !== null) insights.push(["Click-through rate", `Blended CTR is ${metrics.ctr.toFixed(2)}%. Compare by channel and campaign objective rather than relying on one universal benchmark.`]);
  if (totals.spend > totals.revenue) insights.push(["Budget caution", "Recorded ad spend is higher than recorded revenue. Check attribution, conversion tracking and campaign profitability before increasing budgets."]);
  else insights.push(["Budget opportunity", "Recorded revenue exceeds ad spend. Validate margins and attribution before reallocating additional budget to high-ROAS campaigns."]);
  return insights;
}

function drawBarChart(title, labels, series, options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 620;
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#172033"; ctx.font = "bold 30px Arial"; ctx.fillText(title, 54, 58);
  const left = 100, right = 40, top = 105, bottom = 135;
  const chartW = width - left - right, chartH = height - top - bottom;
  const max = Math.max(1, ...series.flatMap(s => s.values.filter(Number.isFinite)));
  ctx.strokeStyle = "#e7ebf2"; ctx.lineWidth = 2; ctx.font = "18px Arial"; ctx.fillStyle = "#657086";
  for (let i = 0; i <= 4; i++) {
    const y = top + chartH - chartH * i / 4;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width - right, y); ctx.stroke();
    ctx.fillText((max * i / 4).toLocaleString("en-IN", { maximumFractionDigits: 1 }), 12, y + 6);
  }
  const groupW = chartW / Math.max(labels.length, 1);
  const barW = Math.min(48, groupW / (series.length + 1));
  const colors = ["#777ff5", "#21a58b", "#f2a64a"];
  labels.forEach((label, index) => {
    series.forEach((s, si) => {
      const value = Number(s.values[index]) || 0;
      const h = value / max * chartH;
      const x = left + groupW * index + groupW / 2 - (series.length * barW + (series.length - 1) * 8) / 2 + si * (barW + 8);
      ctx.fillStyle = colors[si % colors.length];
      ctx.fillRect(x, top + chartH - h, barW, h);
    });
    ctx.save(); ctx.translate(left + groupW * index + groupW / 2, top + chartH + 26);
    ctx.rotate(-0.35); ctx.textAlign = "right"; ctx.fillStyle = "#4c566b"; ctx.font = "17px Arial";
    ctx.fillText(String(label).slice(0, 26), 0, 0); ctx.restore();
  });
  let legendX = left;
  series.forEach((s, i) => {
    ctx.fillStyle = colors[i % colors.length]; ctx.fillRect(legendX, height - 42, 20, 20);
    ctx.fillStyle = "#4c566b"; ctx.font = "18px Arial"; ctx.fillText(s.name, legendX + 29, height - 25);
    legendX += 230;
  });
  if (options.suffix) { ctx.fillStyle = "#657086"; ctx.font = "16px Arial"; ctx.fillText(options.suffix, width - 180, 82); }
  return canvas.toDataURL("image/png");
}

async function loadExcelJS() {
  if (window.ExcelJS) return window.ExcelJS;
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load the Excel export library. Check your internet connection and try again."));
    document.head.appendChild(script);
  });
  if (!window.ExcelJS) throw new Error("Excel export library did not initialize.");
  return window.ExcelJS;
}

async function exportExcel() {
  const data = getCampaigns();
  if (!data.length) return setStatus("No campaign data available. Import a CSV first.", "error");
  const button = document.getElementById("exportExcelBtn");
  button.disabled = true;
  button.textContent = "Preparing workbook…";
  setStatus("Calculating KPIs and building Excel charts…");
  try {
    const ExcelJS = await loadExcelJS();
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "MarketMind AI";
    workbook.subject = "Marketing campaign performance analysis";
    workbook.title = "MarketMind AI Campaign Analysis";
    workbook.created = new Date();
    workbook.modified = new Date();
    const totals = aggregateRows(data);
    const overall = calculateMarketingMetrics(totals);
    const campaignStats = groupByCampaign(data).sort((a, b) => (b.roas ?? -1) - (a.roas ?? -1));
    const channelStats = groupByChannel(data);
    const insights = makeInsights(campaignStats, totals, overall);
    const currency = "₹";
    const headerFill = "343A72";
    const headerFont = { bold: true, color: { argb: "FFFFFFFF" } };
    const styleHeader = sheet => {
      sheet.getRow(1).font = headerFont;
      sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${headerFill}` } };
      sheet.getRow(1).alignment = { vertical: "middle", horizontal: "center" };
      sheet.views = [{ state: "frozen", ySplit: 1 }];
      sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columnCount } };
    };

    const summary = workbook.addWorksheet("Executive Summary");
    summary.addRows([
      ["MARKETMIND AI — CAMPAIGN PERFORMANCE REPORT"],
      ["Generated on", new Date().toLocaleString("en-IN")],
      [], ["KPI", "Analyzed result", "Definition"],
      ["Total ad spend", totals.spend, "Sum of campaign spend"],
      ["Total revenue", totals.revenue, "Sum of attributed revenue"],
      ["Impressions", totals.impressions, "Total recorded impressions"],
      ["Clicks", totals.clicks, "Total recorded clicks"],
      ["Conversions", totals.conversions, "Total recorded conversions"],
      ["CTR (%)", overall.ctr, "Clicks ÷ impressions × 100"],
      ["CPC", overall.cpc, "Spend ÷ clicks"],
      ["CPM", overall.cpm, "Spend ÷ impressions × 1,000"],
      ["Conversion rate (%)", overall.cvr, "Conversions ÷ clicks × 100"],
      ["CPA", overall.cpa, "Spend ÷ conversions"],
      ["ROAS (x)", overall.roas, "Revenue ÷ ad spend; not profit"],
      ["Ad-spend ROI proxy (%)", overall.adSpendRoiProxy, "(Revenue − spend) ÷ spend × 100; excludes other costs"]
    ]);
    summary.mergeCells("A1:C1"); summary.getCell("A1").font = { bold: true, size: 16, color: { argb: "FF343A72" } };
    summary.getRow(4).font = headerFont; summary.getRow(4).fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${headerFill}` } };
    summary.columns = [{ width: 30 }, { width: 22 }, { width: 70 }];
    [5,6,11,12,14].forEach(r => summary.getCell(`B${r}`).numFmt = '₹#,##0.00');
    [10,13,16].forEach(r => summary.getCell(`B${r}`).numFmt = '0.00');
    summary.getCell("B15").numFmt = '0.00"x"';

    const performance = workbook.addWorksheet("Campaign Analysis");
    performance.addRow(["Campaign", "Channel", "Spend (INR)", "Revenue (INR)", "Impressions", "Clicks", "Conversions", "CTR (%)", "CPC (INR)", "CVR (%)", "CPA (INR)", "ROAS (x)", "Ad-spend ROI proxy (%)"]);
    campaignStats.forEach(c => performance.addRow([c.campaign_name, c.channel, c.spend, c.revenue, c.impressions, c.clicks, c.conversions, c.ctr, c.cpc, c.cvr, c.cpa, c.roas, c.adSpendRoiProxy]));
    styleHeader(performance);
    performance.columns = [{width:26},{width:18},{width:16},{width:16},{width:16},{width:12},{width:14},{width:12},{width:14},{width:12},{width:14},{width:12},{width:22}];
    performance.eachRow((row, idx) => { if (idx > 1) { [3,4,9,11].forEach(col => row.getCell(col).numFmt = '₹#,##0.00'); [8,10,13].forEach(col => row.getCell(col).numFmt = '0.00'); row.getCell(12).numFmt = '0.00"x"'; } });

    const raw = workbook.addWorksheet("Raw Campaign Data");
    raw.addRow(["Date", "Campaign", "Channel", "Spend (INR)", "Impressions", "Clicks", "Conversions", "Revenue (INR)"]);
    data.forEach(r => raw.addRow([r.date, r.campaign_name, r.channel, Number(r.spend)||0, Number(r.impressions)||0, Number(r.clicks)||0, Number(r.conversions)||0, Number(r.revenue)||0]));
    styleHeader(raw);
    raw.columns = [{width:15},{width:28},{width:18},{width:16},{width:16},{width:12},{width:14},{width:16}];
    raw.eachRow((row, idx) => { if (idx > 1) { row.getCell(4).numFmt = '₹#,##0.00'; row.getCell(8).numFmt = '₹#,##0.00'; } });

    const analysis = workbook.addWorksheet("Insights & Actions");
    analysis.addRow(["Analysis area", "Finding / recommendation"]);
    insights.forEach(item => analysis.addRow(item));
    analysis.addRow([]);
    analysis.addRow(["Interpretation note", "These are rule-based observations calculated from the imported campaign data. They are not a substitute for margin, attribution and customer lifetime value analysis."]);
    styleHeader(analysis); analysis.columns = [{width:30},{width:110}];
    analysis.eachRow(row => { row.getCell(2).alignment = { wrapText: true, vertical: "top" }; row.height = 34; });

    const charts = workbook.addWorksheet("Charts");
    charts.getCell("A1").value = "Campaign performance charts";
    charts.getCell("A1").font = { bold: true, size: 16, color: { argb: "FF343A72" } };
    const labels = campaignStats.map(c => c.campaign_name);
    const spendRevenueImage = workbook.addImage({ base64: drawBarChart("Campaign Spend vs Revenue", labels, [{name:"Spend (INR)", values:campaignStats.map(c=>c.spend)},{name:"Revenue (INR)", values:campaignStats.map(c=>c.revenue)}]), extension:"png" });
    const roasImage = workbook.addImage({ base64: drawBarChart("Return on Ad Spend (ROAS)", labels, [{name:"ROAS (x)", values:campaignStats.map(c=>c.roas??0)}], {suffix:"Higher is not always more profitable"}), extension:"png" });
    charts.addImage(spendRevenueImage, "A3:L20");
    charts.addImage(roasImage, "A22:L39");
    charts.getColumn(1).width = 18;

    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "marketmind-ai-performance-analysis.xlsx");
    setStatus(`Excel report exported: ${data.length} records, ${campaignStats.length} campaign summaries, KPI analysis, recommendations and 2 charts.`, "success");
  } catch (error) {
    console.error(error);
    setStatus(error.message || "Excel export failed. Please try again.", "error");
  } finally {
    button.disabled = false;
    button.textContent = "Export analyzed Excel report ↓";
  }
}

document.getElementById("exportCsvBtn")?.addEventListener("click", exportCsv);
document.getElementById("exportCsvBtn2")?.addEventListener("click", exportCsv);
document.getElementById("exportExcelBtn")?.addEventListener("click", exportExcel);

const campaignCount = document.getElementById("reportCampaignCount");
const recordCount = document.getElementById("reportRecordCount");
if (campaignCount) campaignCount.textContent = String(groupByCampaign(rows).length);
if (recordCount) recordCount.textContent = String(rows.length);
