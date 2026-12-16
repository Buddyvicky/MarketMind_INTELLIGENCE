import test from "node:test";
import assert from "node:assert/strict";
function valid(row){
 const required=["date","campaign_name","channel","spend","impressions","clicks","conversions","revenue"];
 for(const k of required)if(row[k]===undefined||String(row[k]).trim()==="")return false;
 for(const k of ["spend","impressions","clicks","conversions","revenue"])if(!Number.isFinite(Number(row[k]))||Number(row[k])<0)return false;
 if(Number(row.clicks)>Number(row.impressions)||Number(row.conversions)>Number(row.clicks))return false;
 return /^\d{4}-\d{2}-\d{2}$/.test(row.date);
}
const base={date:"2026-12-01",campaign_name:"Test",channel:"Search",spend:"100",impressions:"1000",clicks:"100",conversions:"5",revenue:"300"};
test("accepts valid campaign row",()=>assert.equal(valid(base),true));
test("rejects negative spend",()=>assert.equal(valid({...base,spend:"-1"}),false));
test("rejects clicks greater than impressions",()=>assert.equal(valid({...base,clicks:"1001"}),false));
test("rejects missing campaign name",()=>assert.equal(valid({...base,campaign_name:""}),false));
