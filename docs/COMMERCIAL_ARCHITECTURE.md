# Commercial architecture

All prices are **proposed starting prices** in ZAR, excluding VAT, not validated market rates. The single source of truth is `src/data/pricing.ts`; editing it updates the packages page, package explorer, discipline pages, homepage and structured data on the next build.

## Four revenue engines

| Engine | What is sold | Where it lives | Status |
|---|---|---|---|
| 1. Once-off projects | Assessments, Business DNA, roadmaps, positioning, audits, campaign blueprints | `projects` in `pricing.ts` | Sellable now (by proposal) |
| 2. Recurring managed services | Pulse Start / Advance / Intelligence | `managedPlans` | Sellable now (by proposal) |
| 3. Software subscriptions | Pulse Intelligence Explorer → Enterprise | `softwareTiers`, gated by `softwareAvailability.available = false` | **Not on sale** — platform not built |
| 4. Enterprise contracts | Scoped statements of work, integrations (with Noctra Hours), licensing | Quotation flow on `/get-started/?type=quotation` | Sellable by quotation |

## A. Once-off projects

| Project | Price | Target turnaround |
|---|---|---|
| Business Intelligence Assessment | R1,500 | 3–5 working days |
| Business DNA Development | R2,500 | 5–10 |
| Growth Strategy & Roadmap | R3,500 | 10–15 |
| Brand & Positioning Strategy | R3,500 | 10–15 |
| Digital Visibility Audit | R1,500 | 3–7 |
| Campaign Strategy & Blueprint | R2,500 | 5–10 |

Each has deliverables, scope limits (e.g. number of interviews, documents, revision rounds) and exclusions defined in the data file and shown on the site.

## B. Monthly growth management

| Plan | Price | Key limits (defined, never “unlimited”) |
|---|---|---|
| Pulse Start | R1,499/mo | 12 planned posts, copy for 8; 30-min check-in; 2-day email response |
| Pulse Advance | R3,499/mo | 16 content pieces; 1 campaign blueprint; 4 h search work; 60-min review; 1-day response |
| Pulse Intelligence | from R7,499/mo | SOW-defined; 3 concurrent campaigns at base price; fortnightly reviews |

Proposed term: initial three months, then month-to-month with 30 days’ notice.

## C. Software (proposed, not yet sold)

| Tier | Price | Users | AI credits / mo | Docs | Storage |
|---|---|---|---|---|---|
| Explorer | Free | 1 | 50 | 5 | 100 MB |
| Essential | R299 | 2 | 300 | 25 | 1 GB |
| Growth | R799 | 5 | 1,000 | 100 | 5 GB |
| Professional | R1,499 | 10 | 3,000 | 500 | 20 GB |
| Enterprise | Custom | — | By agreement | — | — |

Overages: R99 / 500 credits, R99 / extra user, R49 / 5 GB. No unlimited AI tier. Second-release modules are listed against tiers but will not be charged for before they exist.

## Disclosures built into the site

* Advertising spend is never included in fees; paid directly to platforms or invoiced at cost.
* Third-party subscriptions, domains, hosting, stock media and integrations are extra and agreed beforehand.
* No guarantees of rankings, followers, sales or ad results.
* Every engagement confirmed in a written proposal before invoicing.

## Internal commercial metrics (definitions only — no live data yet)

These must **not** be displayed as statistics until connected to real accounting and CRM data.

| Metric | Definition | Source needed |
|---|---|---|
| MRR | Sum of active monthly plan fees (+ software) at month end | Billing system |
| ARR | MRR × 12 | Billing |
| CAC | Sales & marketing cost in period ÷ new customers in period | Accounting + CRM |
| LTV | Average monthly gross margin per customer ÷ monthly churn rate | Billing + cost data |
| Churn | Customers lost in month ÷ customers at start of month | Billing |
| Gross margin | (Revenue − direct delivery cost − AI/API cost) ÷ revenue | Accounting + `ai_usage` |
| Contribution margin | Gross margin − variable sales cost | Accounting |
| AI cost per customer | Σ `ai_usage.cost_usd_micros` per org per month × FX | Proposed `ai_usage` table |
| Delivery hours per package | Logged specialist hours per plan per month | Time tracking |
| Revenue per customer | Revenue ÷ active customers | Billing |
| Retention | 1 − churn, and cohort retention by start month | Billing |
| Upgrade / conversion rates | Explorer→paid; Start→Advance; project→monthly | CRM + billing |

### Profitability check per offer (template)

For each project and plan, record monthly: price, delivery hours × loaded hourly cost, AI/API cost, third-party tools, payment fees. An offer is profitable if `price − (hours × rate + AI + tools + fees) ≥ target margin`. Example structure for Pulse Start (fill with real numbers before relying on it):

```
Price                         R1,499
Delivery hours × rate          ? h × R?   ← measure for the first 10 customers
AI / API cost                  R?         ← from ai_usage once metered
Tools / fees                   R?
Contribution                   = price − sum above
```

The limits in each plan (content counts, review lengths) exist precisely so that delivery hours are bounded and this calculation is possible.

## Orion Ventures / Noctra Hours boundary

AI Pulse Grow: strategy, intelligence, creative direction, measurement. Noctra Hours: websites, apps, integrations, business systems. Referral only; separate proposals, contracts, invoices and approvals. No shared branding or duplicated services on the site.
