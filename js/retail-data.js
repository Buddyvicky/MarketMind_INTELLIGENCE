export const shops = [
 {name:"Nova Fashion",zone:"North Wing",category:"Fashion",revenue:1285000,units:940,growth:18.4,area:1800,margin:42},
 {name:"Pixel Electronics",zone:"South Wing",category:"Electronics",revenue:1740000,units:410,growth:24.8,area:2200,margin:21},
 {name:"Urban Steps",zone:"Fashion Zone",category:"Footwear",revenue:865000,units:760,growth:12.2,area:1200,margin:38},
 {name:"Daily Harvest",zone:"Food Court",category:"Food & Grocery",revenue:1120000,units:1860,growth:8.1,area:950,margin:31},
 {name:"Home Theory",zone:"South Wing",category:"Home & Living",revenue:690000,units:290,growth:-4.6,area:1600,margin:35},
 {name:"Glow Studio",zone:"North Wing",category:"Beauty",revenue:980000,units:670,growth:16.7,area:1050,margin:48}
];
export const products = [
 {name:"Wireless earbuds X2",shop:"Pixel Electronics",category:"Electronics",units:220,revenue:660000,margin:24,growth:32,stock:18},
 {name:"Smart watch Active",shop:"Pixel Electronics",category:"Electronics",units:105,revenue:525000,margin:20,growth:21,stock:25},
 {name:"Everyday linen shirt",shop:"Nova Fashion",category:"Fashion",units:360,revenue:432000,margin:46,growth:26,stock:12},
 {name:"Classic denim",shop:"Nova Fashion",category:"Fashion",units:280,revenue:392000,margin:39,growth:14,stock:38},
 {name:"Running shoes Flex",shop:"Urban Steps",category:"Footwear",units:310,revenue:558000,margin:41,growth:19,stock:15},
 {name:"Fresh meal combo",shop:"Daily Harvest",category:"Food & Grocery",units:880,revenue:440000,margin:33,growth:11,stock:7},
 {name:"Hydrating serum",shop:"Glow Studio",category:"Beauty",units:260,revenue:390000,margin:52,growth:29,stock:10},
 {name:"Modular lamp",shop:"Home Theory",category:"Home & Living",units:74,revenue:148000,margin:36,growth:-8,stock:62}
];
export const fmt=(value,currency="INR",rate=83.5)=>new Intl.NumberFormat("en-IN",{style:"currency",currency,maximumFractionDigits:0}).format(currency==="USD"?value/rate:value);
export const periodFactor=p=>p==="daily"?1/30:p==="weekly"?7/30:1;
export const adjusted=(value,p)=>value*periodFactor(p);
export function downloadCSV(filename,rows){const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=filename;a.click();URL.revokeObjectURL(a.href);}
