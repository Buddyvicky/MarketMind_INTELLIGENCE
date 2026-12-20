import { RETAIL_KEY, META_KEY, readTransactions, workspaceMeta } from "./retail-store.js";
import { setupLogout } from "./app.js";

setupLogout();
const PROJECT_KEY = "marketmind_project_settings_v1";
const PREF_KEY = "marketmind_reporting_preferences_v1";
const $ = id => document.getElementById(id);
const safeRead = (key) => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; } };
const projectForm = $("projectForm");
const reportingForm = $("reportingForm");
const project = safeRead(PROJECT_KEY);
const prefs = safeRead(PREF_KEY);

for (const [key, value] of Object.entries(project)) {
  if (projectForm.elements[key]) projectForm.elements[key].value = value ?? "";
}
for (const [key, value] of Object.entries(prefs)) {
  if (reportingForm.elements[key]) reportingForm.elements[key].value = value ?? "";
}

projectForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(projectForm).entries());
  data.shopCount = data.shopCount === "" ? "" : Number(data.shopCount);
  localStorage.setItem(PROJECT_KEY, JSON.stringify(data));
  $("projectStatus").textContent = "Project information saved successfully.";
  $("projectStatus").className = "settings-status";
  refreshOverview();
});
reportingForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(reportingForm).entries());
  localStorage.setItem(PREF_KEY, JSON.stringify(data));
  $("reportingStatus").textContent = "Reporting preferences saved. Currency remains INR.";
  $("reportingStatus").className = "settings-status";
});
projectForm.addEventListener("reset", () => setTimeout(() => {
  $("projectStatus").textContent = "Form reset. Saved project information is unchanged until you save.";
}, 0));

function refreshOverview() {
  const rows = readTransactions();
  const meta = workspaceMeta();
  const p = safeRead(PROJECT_KEY);
  $("overviewWorkspace").textContent = p.workspaceName || meta.workspace || "Not configured";
  $("overviewRows").textContent = rows.length.toLocaleString("en-IN");
  $("overviewShops").textContent = new Set(rows.map(r => r.shop_name)).size.toLocaleString("en-IN");
  $("overviewProducts").textContent = new Set(rows.map(r => r.product_name)).size.toLocaleString("en-IN");
  const dates = rows.map(r => r.date).filter(Boolean).sort();
  $("overviewLatest").textContent = dates.at(-1) || "—";
  $("overviewImport").textContent = meta.importedAt ? new Date(meta.importedAt).toLocaleString("en-IN") : "No import recorded";
}
refreshOverview();
