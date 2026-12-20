import test from "node:test";
import assert from "node:assert/strict";
import {calculateMarketingMetrics,aggregateRows,groupByCampaign} from "../js/metrics.js";

test("calculates core marketing metrics",()=>{
 const m=calculateMarketingMetrics({spend:5000,impressions:50000,clicks:1500,conversions:75,revenue:15000});
 assert.equal(m.ctr,3);assert.equal(m.cpc,5000/1500);assert.equal(m.cvr,5);assert.equal(m.cpa,5000/75);assert.equal(m.roas,3);
});
test("returns null for undefined ratios when denominator is zero",()=>{
 const m=calculateMarketingMetrics({spend:0,impressions:0,clicks:0,conversions:0,revenue:0});
 assert.equal(m.ctr,null);assert.equal(m.cpc,null);assert.equal(m.cpa,null);assert.equal(m.roas,null);
});
test("aggregates records before calculating blended metrics",()=>{
 const rows=[{spend:10,impressions:100,clicks:10,conversions:1,revenue:20},{spend:30,impressions:300,clicks:30,conversions:3,revenue:60}];
 assert.deepEqual(aggregateRows(rows),{spend:40,impressions:400,clicks:40,conversions:4,revenue:80});
 assert.equal(groupByCampaign([{...rows[0],campaign_name:"A",channel:"Search"},{...rows[1],campaign_name:"A",channel:"Search"}])[0].roas,2);
});
