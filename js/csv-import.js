import {getCampaigns,saveCampaigns,setupLogout} from "./app.js";
setupLogout();const input=document.getElementById("csvFile"),status=document.getElementById("uploadStatus"),summary=document.getElementById("importSummary");
const required=["date","campaign_name","channel","spend","impressions","clicks","conversions","revenue"];
function validate(row){
 for(const k of required)if(row[k]===undefined||String(row[k]).trim()==="")return `Missing ${k}`;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(row.date)||Number.isNaN(Date.parse(row.date)))return "Invalid date; use YYYY-MM-DD";
 for(const k of ["spend","impressions","clicks","conversions","revenue"])if(!Number.isFinite(Number(row[k]))||Number(row[k])<0)return `Invalid ${k}; must be a non-negative number`;
 if(Number(row.clicks)>Number(row.impressions))return "Clicks cannot exceed impressions";
 if(Number(row.conversions)>Number(row.clicks))return "Conversions cannot exceed clicks";
 return null;
}
input.addEventListener("change",async()=>{
 const file=input.files?.[0];if(!file)return;summary.textContent="";status.textContent="Reading CSV…";status.className="form-message";
 if(file.size>5*1024*1024){status.textContent="File is larger than the 5 MB demo limit.";status.classList.add("error");return;}
 try{
  const text=await file.text();const parsed=parseCSV(text);const valid=[],errors=[];
  parsed.forEach((r,i)=>{const normalized={};Object.keys(r).forEach(k=>normalized[k.trim().toLowerCase()]=String(r[k]??"").trim());const err=validate(normalized);if(err)errors.push(`Row ${i+2}: ${err}`);else valid.push({...normalized,spend:Number(normalized.spend),impressions:Number(normalized.impressions),clicks:Number(normalized.clicks),conversions:Number(normalized.conversions),revenue:Number(normalized.revenue)});});
  if(!valid.length){status.textContent="No valid rows found. Check the required columns and values.";status.classList.add("error");summary.textContent=errors.slice(0,8).join("\n");return;}
  const existing=getCampaigns();const merged=[...existing,...valid];saveCampaigns(merged);
  status.textContent=`Imported ${valid.length} rows successfully.`;status.classList.add("success");
  summary.textContent=`${valid.length} valid rows imported. ${errors.length} rows rejected.\n`+errors.slice(0,10).join("\n");
 }catch(e){status.textContent="Could not read this file: "+e.message;status.classList.add("error");}
 input.value="";
});
function parseCSV(text){
 const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(l=>l.trim());if(lines.length<2)throw new Error("CSV must include a header and at least one data row.");
 function split(line){let out=[],v="",quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&quoted){v+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===","&&!quoted){out.push(v.trim());v="";}else v+=c;}if(quoted)throw new Error("Unclosed quote in CSV.");out.push(v.trim());return out;}
 const headers=split(lines[0]).map(h=>h.toLowerCase());if(required.some(k=>!headers.includes(k)))throw new Error("Required columns: "+required.join(", "));
 return lines.slice(1).map(line=>{const vals=split(line),obj={};headers.forEach((h,i)=>obj[h]=vals[i]??"");return obj;});
}
