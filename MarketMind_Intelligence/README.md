# MarketMind Intelligence — Retail POS Analytics

A neon-purple retail intelligence interface for mall owners, retailers and multi-shop operators. Currency is INR-only. Product intelligence is a separate retailer-oriented interface; there are no AI features.

## Run locally

1. Extract the ZIP and open the `marketmind-ai` folder.
2. Run `python -m http.server 5500` in this folder.
3. Visit `http://localhost:5500/index.html`.
4. Open **Import POS data** and upload a POS transaction CSV. The supplied template is `sample-data/retail-pos-template.csv`.

## POS import format

Required columns: `date,shop_name,product_name,units_sold,unit_price`.
Optional enrichment: `transaction_id,workspace,zone,category,discount,returns,cost_of_goods,stock_on_hand,area_sqft`.

One row per product line; date format `YYYY-MM-DD`; monetary fields in INR. Choose Append or Replace. Imported rows are stored in browser localStorage for this demo. Dashboard, analytics, product catalogue, product intelligence and daily/weekly/monthly reports all read the imported transaction data. Period reports filter actual transaction dates; they do not scale monthly totals into fake daily/weekly numbers.

## Real POS / mall platform connectivity

This build connects POS data through exported CSV files. It does **not** yet call vendor APIs directly. A direct connection requires the POS vendor, API credentials, webhook/API documentation, and a secure server-side connector. A starter Supabase schema is included at `supabase/migrations/20261214_retail_pos_schema.sql`; before production, configure Supabase Auth, workspace membership, RLS policies, server-side validation, deduplication and a scheduled sync/webhook for your POS provider.

## Data and metric definitions

Net sales = units_sold × unit_price − discount − returns. Gross profit = net sales − cost_of_goods. AOV uses transaction_id where supplied; otherwise it uses imported line count as a fallback and should be treated as approximate. Missing cost, stock or area fields remain unavailable rather than being invented.

## Current limitations

- Local browser storage is device-specific; no shared cloud database is enabled by default.
- The supplied CSV is illustrative only. Delete/replace it with the retailer's real POS export before decisions.
- API integrations for specific vendors (such as Shopify POS, Square, Lightspeed or mall ERP systems) are not activated. Credentials should never be placed in frontend code.
- Dashboard period selector uses actual transaction dates from the imported dataset; periods with no rows display zero/empty state.


## Project settings and analytics (updated)

- `settings.html` includes project/workspace identity, project type, owner/admin contact details, mall/store location, shop count and project description.
- Reporting preferences include timezone, week start and default period. Currency is fixed to INR.
- Workspace overview reads imported transaction counts, shop/product counts and latest transaction date from local POS data.
- Export/restore workspace backup includes POS transactions, workspace metadata and project/reporting preferences.
- Clearing POS data keeps the project settings intact.
- `analytics.html` includes date presets and custom date range filters, net sales, units, transactions, gross profit when cost data exists, sales trend, category share, shop sales, units mix and product-level performance.
- Analytics presets are anchored to the latest transaction date in the imported dataset, so older POS exports can be reviewed even when they are not from today's date.
