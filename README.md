<div align="center">
 
<img src="assets/Shulobh_Logo.png" alt="Shulobh logo" width="300" />
 
# Shulobh (সুলভ)
 
**Turning many small households into one wholesale buyer, so essential food costs less for the families who need it most.**
 
[![SDG 2.1](https://img.shields.io/badge/UN%20SDG-2.1%20Zero%20Hunger-green)](https://sdgs.un.org/goals/goal2)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Round%201%20Mockup-orange)](#-project-status)
[![Competition](https://img.shields.io/badge/Aethermind-2026-teal)](https://aethermind.bracucc.org)
 
[Live Mockup](#-links) · [Pitch Deck](#-links) · [Video Pitch](#-links) · [Documentation](#-documentation)
 
</div>
 
---
 
## 📑 Table of Contents
 
1. [About the Project](#-about-the-project)
2. [The Problem](#-the-problem)
3. [Our Solution](#-our-solution)
4. [How It Works](#-how-it-works)
5. [Users and Roles](#-users-and-roles)
6. [Pricing, Fees and Delivery Cost](#-pricing-fees-and-delivery-cost)
7. [Campaigns Below Target](#-campaigns-below-target)
8. [Business Model](#-business-model)
9. [SDG Alignment and Impact Metrics](#-sdg-alignment-and-impact-metrics)
10. [AI in Shulobh](#-ai-in-shulobh)
11. [Project Status](#-project-status)
12. [Tech Stack](#-tech-stack)
13. [Architecture](#-architecture)
14. [Repository Structure](#-repository-structure)
15. [Getting Started](#-getting-started)
16. [Design System](#-design-system)
17. [Privacy and Security](#-privacy-and-security)
18. [Roadmap](#-roadmap)
19. [Documentation](#-documentation)
20. [AI Usage Disclosure](#-ai-usage-disclosure)
21. [Competition Compliance](#-competition-compliance)
22. [Team](#-team)
23. [License](#-license)
24. [Links](#-links)
 
---
 
## 🌱 About the Project
 
**Shulobh** (সুলভ, meaning *affordable*) is a community-driven collective purchasing platform that makes essential food products cheaper for low- and middle-income households in Bangladesh.
 
The platform pools purchase demand from households in the same area. Verified wholesalers compete with sealed quotations to supply the pooled quantity. Confirmed orders are then delivered **directly from the wholesaler to each household's door**. AI-assisted demand forecasting and geographic clustering improve purchasing and distribution over time.
 
This project is built for **Aethermind 2026: The National Innovation Challenge**, hosted by the BRAC University Computer Club (BUCC).
 
| | |
| :--- | :--- |
| **Competition theme** | *AI and Software for Social Good with a Sustainable Business Model* |
| **Category** | Daily Goods (FMCG) and Retail |
| **UN SDG** | SDG 2, Zero Hunger, **Target 2.1** |
| **Model** | B2B2C marketplace, asset-light |
 
---
 
## ❗ The Problem
 
Financially constrained households buy essentials such as cooking oil and spices in small quantities, because they cannot afford to buy in bulk. As a result they pay a **higher price per unit** than a shop buying hundreds of kilos.
 
Neighbors in the same community often need the same things, but they have no structured way to combine their demand and reach wholesale prices. A family buying 2 kg of rice pays more per kilo than a shop buying 500 kg, even though the whole street buys the same things.
 
---
 
## 💡 Our Solution
 
Shulobh turns individual purchasing demand into **collective bargaining power**:
 
- **Pool demand.** Households in the same area pledge quantities to a group purchase (a *campaign*).
- **Make wholesalers compete.** Verified wholesalers submit sealed quotations for the pooled quantity.
- **Pick best value.** The winner is chosen on total cost to households, delivery time, and past performance, not price alone.
- **Deliver to the door.** Delivery staff pick up from the wholesaler and deliver to each household.
- **Stay transparent.** Every household sees the full cost (product, delivery share, platform fee) before confirming, and the amounts never change afterward.
- **Stay asset-light.** No warehouses, no inventory, no Shulobh-owned delivery fleet.
 
---
 
## 🔄 How It Works
 
```
 Households pledge ──► Campaign closes ──► Wholesalers quote (sealed)
        │                                          │
        │                                          ▼
        │                                 Shulobh awards best value
        │                                          │
        ▼                                          ▼
 Payment secured (licensed provider) ◄──── Wholesaler prepares order + dispatch note
        │
        ▼
 Delivery staff pick up & check quantities ──► Deliver to each door
        │
        ▼
 Household gives delivery code ──► Money released (wholesaler minus commission, delivery staff)
```
 
1. **Households pledge.** They enter a quantity and a delivery address, and see the full cost before confirming.
2. **The campaign closes** at its deadline or target quantity. If below target, the [below-target rules](#-campaigns-below-target) apply.
3. **Wholesalers quote.** Verified wholesalers submit sealed quotations and see only a broad comparison band for their own price.
4. **Shulobh awards the order** to the best value-for-money wholesaler.
5. **Payment is secured** through a licensed payment provider before dispatch.
6. **The wholesaler prepares the order** with a dispatch note listing the units for each household.
7. **Delivery staff pick up**, check quantities against the dispatch note, and confirm pickup in the app.
8. **Delivery staff deliver** to each household's door on a planned route.
9. **The household confirms** by giving its delivery code, and the order is marked delivered.
10. **Money is released:** the wholesaler is paid (minus commission) and delivery staff receive their fees.
 
### Door handover and proof
 
- The household reads out a short **delivery code**; the delivery person enters it in the app.
- A household cannot be marked as served without receiving goods, and the delivery person has proof of delivery.
- Problems (wrong, damaged, or short items) can be reported with a photo **before** the code is given.
- **Failed delivery:** up to 3 attempts. Shulobh bears the cost of failed attempts and still pays delivery staff. After the third failed attempt the order is cancelled and the household is refunded minus a small, capped penalty.
 
---
 
## 👥 Users and Roles
 
| Role | What they do |
| :--- | :--- |
| **Household member** | Browses group purchases in their area, pledges quantities, pays, receives orders at the door, confirms with the delivery code |
| **Delivery staff** | Picks up from the wholesaler, checks quantities, delivers to doors, collects the delivery code, reports problems. Works on a basic phone |
| **Wholesaler / distributor** | Views pooled demand, submits quotations, prepares orders with dispatch notes |
| **Admin** | Verifies wholesalers and delivery staff, moderates campaigns, awards orders, resolves disputes, views impact |
 
Delivery staff are independent riders or delivery workers, verified by Shulobh before receiving work. They are paid from the **delivery charge** (a base fee per stop plus a small supplement for farther distance bands), not from the platform fee.
 
---
 
## 💰 Pricing, Fees and Delivery Cost
 
Households pay three clearly separated items:
 
| Item | Description |
| :--- | :--- |
| **Product cost** | Winning unit price × the household's quantity |
| **Delivery share** | The campaign's total delivery cost, split **by quantity** |
| **Platform fee** | A minimal fee per order, kept low |
 
The wholesaler pays a **commission** on the completed sale value, kept as low as possible.
 
**Worked example (illustrative numbers only):**
 
| Household | Quantity | Share of total | Delivery share |
| :--- | :--- | :--- | :--- |
| A | 5 kg | 10% | 50 taka |
| B | 10 kg | 20% | 100 taka |
| C | 15 kg | 30% | 150 taka |
| D | 20 kg | 40% | 200 taka |
| **Total** | **50 kg** | **100%** | **500 taka** |
 
Delivery cost is 500 taka, so every household pays 10 taka per kilo of delivery. Shares always add up exactly to the total. Money is handled as integer paisa with a single rounding rule.
 
---
 
## 🔁 Campaigns Below Target
 
If a campaign misses its target, Shulobh follows these starting rules (to be tuned with pilot data):
 
1. **Extend once** by 24 hours and notify households.
2. **Merge** with the nearest region with a similar open campaign (about 5 km between area centers).
3. **Requote** the merged volume, since larger quantities usually earn a better price.
4. **Split delivery by quantity** across the whole merged pool.
5. **Show the new total** to everyone. If the total rises by more than the tolerance (starting value 5%), households must reconfirm; anyone who declines gets a full refund.
6. **Absorb a little, never a lot:** Shulobh may cover a small part of extra delivery cost, capped at 10% of that month's platform fee and commission income and 3% of a single campaign's value.
7. **Cancel if it still fails**, with a full refund. Households can carry their pledge into the next campaign.
 
---
 
## 📈 Business Model
 
Shulobh is a **B2B2C marketplace**.
 
- **Households** get lower unit prices for a delivery share and a minimal platform fee.
- **Wholesalers** get consolidated demand, predictable volumes, and lower customer-acquisition and distribution costs.
- **Revenue:**
  - Primary: a commission charged to wholesalers on completed collective purchases.
  - Secondary (later): optional supplier subscriptions with demand forecasting, geographic market insights, and purchasing trend analytics.
- **Asset-light:** existing wholesale supply and independent delivery staff are used; Shulobh holds no inventory, warehouse, or fleet.
- **No donations or subsidies:** the model is commercially sustainable by design.
 
**Pilot scope:** everyday packaged groceries sold in standard units (for example cooking oil and chili powder). Perishables are left for later.
 
---
 
## 🎯 SDG Alignment and Impact Metrics
 
**SDG 2: Zero Hunger, Target 2.1:** ensure access to safe, nutritious and sufficient food for all, particularly poor and vulnerable people.
 
Shulobh addresses the financial barrier to food access through collective purchasing power. Impact is measured through four auditable numbers:
 
| # | Metric | How it is calculated |
| :--- | :--- | :--- |
| 1 | **Per-unit price reduction** | Retail reference price minus final Shulobh unit price, in taka and percent |
| 2 | **Household expenditure savings** | Price reduction × quantity, minus delivery share and platform fee (so savings are never overstated) |
| 3 | **Participation of financially vulnerable households** | Aggregated counts from voluntary, separately consented declarations only. Never individual records |
| 4 | **Volume of essential food purchased affordably** | Total quantity by product and period |
 
The retail reference price comes from news reports and current market prices. Every figure records its **source and date**.
 
---
 
## 🤖 AI in Shulobh
 
AI is part of the product design, not a prompt wrapper. Planned components:
 
- **Demand forecasting:** expected demand per product and area for coming weeks, using past pledges, product requests, area size, and calendar effects (Ramadan, Eid, harvest seasons). Starts with simple baselines (moving average, seasonal naive) and graduates to Prophet or gradient boosting only if it beats the baseline on held-out data. Forecasts are always shown with a range and confidence note and never block a campaign.
- **Geographic clustering:** groups pledges and pledge intent into nearby cells (H3 hexagons or DBSCAN) to suggest where a new campaign or delivery zone would reach enough households. It outputs suggestions for admins and never auto-creates anything. Only the area or a coarse grid cell is used, never exact addresses.
- **Best-value award scoring:** combines total cost to households, delivery time, and wholesaler performance (on-time delivery, quantity accuracy, quality complaints).
 
> ⚠️ **Build-phase note:** under the Aethermind rules, backend, database, and AI/ML code may only be written from **December 11, 2026, 12:00 PM**. The AI components above are planned work, not yet in this repository. See [Project Status](#-project-status).
 
---
 
## 🚦 Project Status
 
| Phase | Dates | Status |
| :--- | :--- | :--- |
| Repository created | On or after Nov 25, 2026 | ✅ Done |
| **Round 1:** Static frontend mockup and documentation | Until Dec 5, 2026 | ✅ Current |
| Round 1 judging and Top 50 announcement | Dec 9, 2026 | ⏳ Upcoming |
| Finalist confirmation | Dec 9 12:00 PM to Dec 11 11:59 AM | ⏳ Upcoming |
| **Round 3:** 10-day build (backend, database, AI) | Dec 11 12:00 PM to Dec 20 11:59 PM | ⏳ Upcoming |
| **Round 4:** Demo Day, code freeze at 2:00 PM | Dec 21, 2026 | ⏳ Upcoming |
 
### What is in this repository right now
 
- ✅ Static, frontend-only UI mockup of the core user flows (all data is invented)
- ✅ Product, design, frontend, backend, delivery-model, and hackathon planning documentation
- ❌ **No** backend logic, database schemas, API integrations, or AI/ML code (banned before Dec 11, 12:00 PM)
 
---
 
## 🧰 Tech Stack
 
### Current (Round 1 mockup)
 
| Concern | Choice |
| :--- | :--- |
| Framework | Next.js (App Router) + React |
| Language | TypeScript |
| Styling | Tailwind CSS with design tokens |
| Components | shadcn/ui (Radix primitives) |
| Charts | Recharts |
| Maps | Leaflet + OpenStreetMap tiles |
| i18n | next-intl (Bangla default, English) |
| Hosting | Static deployment (Vercel / Netlify / GitHub Pages) |
 
### Planned (build phase, from Dec 11)
 
| Concern | Choice |
| :--- | :--- |
| Backend | Python 3.12 + FastAPI |
| ORM / migrations | SQLAlchemy 2.0 + Alembic |
| Database | PostgreSQL + PostGIS |
| Cache / OTP / rate limits | Redis |
| Background jobs | Celery + Celery Beat |
| ML | scikit-learn, statsmodels or Prophet, H3 or DBSCAN |
| Frontend data layer | TanStack Query, React Hook Form + Zod, Zustand |
| Packaging | Docker Compose, one command starts everything |
| Testing | pytest, Vitest, Playwright |
| Payments (demo) | **Mock** payment screen. A licensed gateway is required before any real payment |
| SMS (demo) | **Mock**, in-app notifications only |
 
---
 
## 🏗 Architecture
 
Shulobh starts as a **modular monolith**: one API service, one worker, PostgreSQL with PostGIS, Redis, and object storage.
 
```
┌──────────────┐     ┌──────────────────────────────┐     ┌──────────────┐
│  Next.js PWA │────►│  FastAPI (modular monolith)  │────►│ PostgreSQL   │
│  4 portals   │     │  auth · campaigns · pledges  │     │ + PostGIS    │
└──────────────┘     │  quotations · orders · fees  │     └──────────────┘
                     │  impact · forecasting ·      │     ┌──────────────┐
                     │  clustering · audit          │────►│ Redis        │
                     └──────────────┬───────────────┘     └──────────────┘
                                    │
                          ┌─────────▼─────────┐
                          │ Celery worker     │  deadlines, notifications,
                          │ + Celery Beat     │  forecasts, payouts
                          └───────────────────┘
```
 
**Campaign lifecycle:** Draft → Collecting → Closed → Quoting → Awarded → Confirmed → In transit → Out for delivery → Completed (or Cancelled / Failed). All state changes pass through one validated function that writes an audit entry and triggers notifications.
 
---
 
## 📂 Repository Structure
 
Current contents (Round 1):
 
```
shulobh/
├── README.md
├── LICENSE
├── assets/
│   └── Shulobh_Logo.png
├── docs/
│   ├── project-details.md
│   ├── delivery-model.md
│   ├── design-system-tokens.md
│   ├── frontend-specification.md
│   ├── backend-specification.md      # specification only, no code
│   └── hackathon-plan.md
└── frontend/                         # static mockup, mock data only
    ├── src/
    │   ├── app/
    │   │   ├── (public)/             # landing, impact page, login
    │   │   ├── (household)/
    │   │   ├── (delivery)/
    │   │   ├── (wholesaler)/
    │   │   └── (admin)/
    │   ├── components/
    │   │   ├── ui/                   # shadcn primitives
    │   │   └── shared/               # cards, price compare, timeline
    │   └── lib/                      # formatters (taka, units, dates)
    ├── package.json
    └── tailwind.config.ts
```
 
The `backend/`, database, and AI directories will be added **only after December 11, 2026, 12:00 PM**.
 
---
 
## 🚀 Getting Started
 
### Prerequisites
 
- Node.js 20 or newer
- npm, pnpm, or yarn
 
### Run the frontend mockup
 
```bash
# 1. Clone the repository
git clone https://github.com/<your-org>/shulobh.git
cd shulobh/frontend
 
# 2. Install dependencies
npm install
 
# 3. Start the development server
npm run dev
```
 
Open [http://localhost:3000](http://localhost:3000).
 
### Build for production
 
```bash
npm run build
npm run start
```
 
### Demo data
 
All households, wholesalers, delivery staff, addresses, and prices are **invented** and labeled as illustrative on screen. No real personal data is used anywhere in this repository.
 
### After the build phase (planned)
 
```bash
docker compose up        # API, worker, PostgreSQL + PostGIS, Redis, frontend
./scripts/reset-demo.sh  # returns the database to the exact seeded demo state
```
 
---
 
## 🎨 Design System
 
The UI is Bangla-first, readable at a glance, and designed for low-end Android phones on 3G/4G.
 
- **Typeface:** Kalpurush (all text styles), with line heights calibrated for Bangla ascenders, descenders, and conjuncts
- **Spacing:** 4-point base unit scale
- **Accessibility:** WCAG 2.1 AA target, touch targets of at least 44 px, no information carried by color alone
 
**Core brand tokens**
 
| Token | Hex | Use |
| :--- | :--- | :--- |
| `--color-brand-primary` | `#134E4A` | Primary actions, active states |
| `--color-brand-primary-hover` | `#0F3D3A` | Hover and pressed states |
| `--color-brand-primary-subtle` | `#F0FDFA` | Tinted surfaces and pills |
| `--color-accent-warm` | `#B45309` | Secondary highlights |
| `--color-accent-warm-subtle` | `#FFFBEB` | Advisory surfaces |
| `--color-text-primary` | `#1E293B` | Primary text |
| `--color-status-success` | `#15803D` | Confirmations |
| `--color-status-danger` | `#B91C1C` | Errors |
 
**Design principles**
 
- Show the saving first: retail price and Shulobh price side by side.
- Show every cost before commitment, including delivery share and platform fee.
- No countdown pressure tricks, no pre-ticked boxes, no confusing upsells. The audience is financially vulnerable, so honesty is the brand.
 
Full token reference: [`docs/design-system-tokens.md`](docs/design-system-tokens.md).
 
---
 
## 🔒 Privacy and Security
 
- **Minimal data:** only a phone number and a delivery address are collected.
- **Address privacy:** the full address and phone number are shown only to the assigned delivery person while the order is active, then hidden after delivery. Addresses are kept out of logs, analytics, and error reports.
- **Coarse location for AI:** clustering and forecasting use only the area or a coarse grid cell.
- **Optional vulnerability question:** explained in plain Bangla, separately consented, encrypted, reported in aggregate only, and visible to very few admin roles.
- **Planned protections:** HttpOnly, Secure, SameSite session cookies; CSRF protection; strict Content Security Policy; OTP rate limiting; TLS and encryption at rest; append-only audit log.
- **Honest notice:** we describe the protections in place (encryption, access limits, aggregate-only reporting) rather than promising that a leak is impossible.
- **Compliance:** the Personal Data Protection Ordinance 2025 and payment licensing requirements should be reviewed with a Bangladeshi lawyer before launch.
 
### Payments
 
Under Bangladesh's Payment and Settlement Systems Act 2024, collecting payments requires a licensed provider. The proposed production flow is: households pay through a licensed gateway (bKash, Nagad, card, or bank), funds are held in escrow by the provider, and released to the wholesaler and delivery staff after delivery is confirmed. The **hackathon demo uses a mock payment screen**. The provider decision must be finalized before any real payment, including in a pilot.
 
---
 
## 🗺 Roadmap
 
- [x] Product definition, delivery model, and specifications
- [x] Design system tokens
- [x] Static frontend mockup (Round 1)
- [ ] Core flow: campaigns, pledges, fee preview, quotations, awarding, orders, delivery codes
- [ ] Delivery staff app (pickup list, route, code entry, failed delivery)
- [ ] Wholesaler portal and admin console
- [ ] Impact dashboard with the four SDG 2 measures
- [ ] Demand forecasting chart (baseline on seeded history)
- [ ] Geographic clustering map (suggested new delivery zones)
- [ ] Demo Day polish, seed and reset script, backup video
- **Post-competition**
  - [ ] Pilot with real wholesalers in selected areas
  - [ ] Licensed payment integration
  - [ ] Supplier subscription insights
  - [ ] New product categories (including perishables and gadgets)
  - [ ] Native mobile apps
 
---
 
## 📚 Documentation
 
| Document | Description |
| :--- | :--- |
| [Project Details](docs/project-details.md) | Overview, problem, business model, revenue, SDG alignment |
| [Delivery Model](docs/delivery-model.md) | Wholesaler-to-door flow, delivery staff, fees, failed deliveries, below-target rules, address privacy |
| [Frontend Specification](docs/frontend-specification.md) | Portals, screens, components, accessibility, PWA |
| [Backend Specification](docs/backend-specification.md) | Modules, lifecycle, pricing, quotations, payments, API design (specification only) |
| [Design System Tokens](docs/design-system-tokens.md) | Typography, color, spacing, radius, and elevation tokens |
| [Hackathon Plan](docs/hackathon-plan.md) | Scope (build / mock / skip), timeline, demo script, risks |
 
> Where documents differ, the **Delivery Model** document is the source of truth for how goods move: direct wholesaler-to-door delivery, with no community collection points.
 
---
 
## 🤝 AI Usage Disclosure
 
In line with Aethermind rule 7.2, we list all AI tools and outside services used:
 
| Tool / Service | Used for |
| :--- | :--- |
| Claude (Anthropic) | Drafting project documentation and specifications, README, and assisting with code *(update with exact usage)* |
| *(Add any other AI coding assistant)* | *(e.g. code completion)* |
| *(Add any AI image/video tool)* | *(Any fully AI-made image or video must carry a clear label or watermark)* |
 
**Open-source libraries and outside tools:** Next.js, React, Tailwind CSS, shadcn/ui, Radix UI, Recharts, Leaflet, OpenStreetMap tiles, next-intl, and the Kalpurush font. Backend and ML libraries (FastAPI, SQLAlchemy, PostgreSQL/PostGIS, Redis, Celery, scikit-learn, statsmodels/Prophet) will be added to this list as they are introduced.
 
---
 
## ✅ Competition Compliance
 
| Rule | How we comply |
| :--- | :--- |
| Repository created on or after Nov 25, 2026 | Repository created on `<DATE>` |
| Public repository with open-source license | MIT License (see [LICENSE](LICENSE)) |
| Only static mockup and docs before Dec 11, 12:00 PM | No backend, database, API, or AI code is committed before that time |
| Commits on at least 8 of 10 build days | Daily commits from Dec 11 to Dec 20 |
| Every code-writing member commits from their own account | Each member pushes from their own GitHub account |
| Specific SDG target | SDG 2, Target 2.1 |
| AI tools listed in README | See [AI Usage Disclosure](#-ai-usage-disclosure) |
| Not a basic AI wrapper | Custom pricing, fee, quotation, clustering, and forecasting logic |
| Code freeze Dec 21, 2:00 PM | No commits after the freeze |
 
---
 
## 👨‍👩‍👧‍👦 Team
 
**Team name:** `Anchor Beings`  
**Team leader:** Kazi Shuwrid Raiyan
 
| Name | University | Program | Role | GitHub |
| :--- | :--- | :--- | :--- | :--- |
| `Kazi Shuwrid Raiyan` | `BRAC University` | `CS` | `Research and Execution` | [@silverdust137](https://github.com/silverdust137) |
| `Mohammad Rafiul Hasan` | `BRAC University` | `CSE` | `Frontend and Design` | [@rafi-Codes](https://github.com/rafi-Codes) |
| `Shajed Mohiuddin` | `BRAC University` | `CSE` | `Data and AI` | [@shajedMohiuddin375](https://github.com/shajedMohiuddin375) |
 
 
---
 
## 📄 License
 
Released under the [MIT License](LICENSE). The team retains 100% ownership of the product and code. BUCC and event sponsors may use the team name, product summary, photos, and videos for event promotion, as stated in the Aethermind 2026 rules.
 
---
 
## 🔗 Links
 
| | |
| :--- | :--- |
| 🌐 Live frontend mockup | [shulobh.vercel.app](https://shulobh.vercel.app) |
| 📊 Pitch deck (PDF) | https://drive.google.com/file/d/1MIJrU6HW2UJjQHIsynNeOoRfSNJ4VNBT/view?usp=sharing |
| 🎬 Video pitch | `<YOUTUBE LINK>` |
| 🏆 Competition | [aethermind.bracucc.org](https://aethermind.bracucc.org) |
 
---
 
<div align="center">
 
**Shulobh (সুলভ)**: `সম্মিলিত ক্রয়, সবার সাশ্রয়`
 
*All households, wholesalers, addresses, and prices shown in this project are invented for demonstration purposes.*
 
</div>
 
