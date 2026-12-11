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
 
The platform pools purchase demand from households and micro-entrepreneurs in the same area. Verified wholesalers compete in a 4-hour sealed bidding round to supply the pooled quantity of factory-sealed branded units. Confirmed orders are then delivered **directly from the wholesaler to each buyer's door**. AI-assisted demand forecasting and geographic clustering improve purchasing and distribution over time.
 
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
 
- **Pool demand.** Households in the same area pledge quantities to a group purchase (a *campaign*) against a transparent **Max Ceiling Price**. Micro-entrepreneurs buy in their own B2B pools.
- **Make wholesalers compete.** Verified wholesalers carrying the exact brand submit sealed bids in a 4-hour round and see only a broad rank range (top, middle, or lower), never competitor prices or exact ranks.
- **Pick best value.** The system auto-awards on a weighted score (70% price, 20% wholesaler reliability, 10% distance). If the winning bid is below the ceiling, every buyer pays the lower price.
- **Deliver to the door.** Delivery staff pick up intact factory-sealed units from the wholesaler and deliver to each buyer.
- **Stay fair.** Household pools have per-address and per-device unit caps and a 110% waitlist buffer, so shopkeepers cannot hoard them and late cancellations do not collapse an order.
- **Stay transparent.** Every buyer sees the Max Ceiling Price, delivery share, and platform fee before confirming.
- **Stay asset-light.** No warehouses, no inventory, no Shulobh-owned delivery fleet.
 
---
 
## 🔄 How It Works
 
```
 Buyers pledge (Max Ceiling Price) ──► Lock-in & close ──► Wholesalers bid (sealed, 4 hours)
        │                                          │
        │                                          ▼
        │                              System auto-awards best score
        │                                          │
        ▼                                          ▼
 Perishables: pre-pay in 2 hours  ◄──── Wholesaler hands over factory-sealed stock
 Dry goods: pay on delivery
        │
        ▼
 Rider checks seals & expiry at pickup ──► Deliver to each door
        │
        ▼
 Buyer inspects, pays COD if due, gives delivery code ──► Money released (wholesaler minus commission, delivery staff)
```
 
1. **Buyers pledge.** They choose a quantity within their pool's cap and a delivery address, and see the Max Ceiling Price, delivery share, and platform fee before confirming. The pledge window is 24 to 36 hours (household pools) or 48 hours (B2B pools). The first 100% of the MOQ is confirmed, and pledges up to 110% join a waitlist.
2. **The Lock-In Cutoff** locks cancellations once the pool reaches 90% of the MOQ or enters the final 4 hours, and the waitlist auto-fills any dropouts. If the campaign is below target at its deadline, the [below-target rules](#-campaigns-below-target) apply.
3. **Wholesalers bid.** Verified wholesalers submit sealed bids at or below the ceiling within 4 hours and see only a broad live rank range, with competitor prices and identities hidden. Winning bids are binding for 12 hours.
4. **Shulobh awards the order** automatically within 2 hours, to the best-scored bid (70% price, 20% reliability, 10% distance).
5. **Payment depends on the goods.** Non-perishable branded goods confirm immediately as cash on delivery. Perishable goods are pre-paid digitally within 2 hours, and unpaid orders release to the waitlist.
6. **The wholesaler prepares the order** with a dispatch note listing the units for each buyer.
7. **Delivery staff pick up** the next morning, check quantities against the dispatch note, verify intact factory seals and expiry dates, and confirm pickup in the app.
8. **Delivery staff deliver** to each buyer's door on a planned route.
9. **The buyer confirms** by inspecting the sealed package, paying cash on delivery if due, and giving its 4-digit delivery code. The order is marked delivered.
10. **Money is released:** the wholesaler is paid (minus commission) after delivery is confirmed and cash is reconciled, and delivery staff receive their fees.
 
### Campaign timing
 
| Stage | Duration | What happens |
| :--- | :--- | :--- |
| **1. Pledge window** | 24 to 36 hours (household) or 48 hours (B2B) | Buyers pledge factory-sealed units against a Max Ceiling Price. Pledges are accepted up to 110% of the MOQ. |
| **2. Lock-In Cutoff** | 4 hours before pledge close | Cancellations lock at 90% of the MOQ or in the final 4 hours. The waitlist fills prior dropouts. |
| **3. Sealed bidding** | 4 hours | Verified wholesalers bid at or below the ceiling and see only their top, middle, or lower rank range. |
| **4. Award and pre-pay gate** | 2 hours | The system auto-awards the winning bid. Perishables get a 2-hour digital payment window, and non-perishable branded goods confirm as cash on delivery. |
| **5. Pickup and delivery** | Next morning (12 to 24 hours) | The rider verifies seals and expiry dates, then delivers door to door with the 4-digit delivery code. |
 
### Door handover and proof
 
- The buyer inspects the sealed package, pays cash on delivery if due, and reads out a 4-digit **delivery code**; the delivery person enters it in the app.
- Sharing the code confirms that the factory-sealed package was received intact and the expiry date was verified.
- A buyer cannot be marked as served without receiving goods, and the delivery person has proof of delivery. An authorized neighbor or building guard can hand over the code if the buyer is away.
- Problems (broken seal, expired date, wrong or short items) can be reported with a photo **before** the code is given.
- **Failed delivery:** up to 3 attempts, and delivery staff are paid for each. Dry goods carry a re-delivery fee for a second attempt, and pre-paid perishables carry no cash loss risk. After the third failed attempt the order is cancelled, and a buyer who pre-paid is refunded minus a small, capped penalty.
 
---
 
## 👥 Users and Roles
 
| Role | What they do |
| :--- | :--- |
| **Household member** | Browses household pools in their area, pledges capped quantities, pays cash on delivery for dry goods (or pre-pays perishables), receives orders at the door, confirms with the delivery code |
| **Micro-entrepreneur** | Buys in separate B2B pools, can start a B2B pool by committing at least 20% of the supplier MOQ, and pays commercial weight-based delivery |
| **Delivery staff** | Picks up factory-sealed units from the wholesaler, checks seals and expiry dates, delivers to doors, collects cash on delivery where due, collects the delivery code, reports problems. Works on a basic phone |
| **Wholesaler / distributor** | Keeps a refundable reliability deposit, bids in 4-hour sealed rounds on locked demand, prepares orders with dispatch notes |
| **Admin** | Verifies wholesalers and delivery staff, launches and moderates campaigns, updates DAM and TCB retail benchmarks, resolves disputes, views impact |
 
Delivery staff are independent riders or delivery workers, verified by Shulobh before receiving work. They are paid from the **delivery charge** (a base fee per stop plus a small supplement for farther distance bands), not from the platform fee.
 
---
 
## 💰 Pricing, Fees and Delivery Cost
 
Households pay three clearly separated items:
 
| Item | Description |
| :--- | :--- |
| **Product cost** | Winning unit price (never above the Max Ceiling Price) × the buyer's quantity |
| **Delivery share** | The campaign's total delivery cost, split **by unit** in household pools and priced **by weight tier** in micro-entrepreneur pools |
| **Platform fee** | A minimal fee per order, kept low |
 
The wholesaler pays a **commission** on the completed sale value, kept as low as possible.
 
**Worked example, household pool (illustrative numbers only):**
 
| Household | Units | Share of total | Delivery share |
| :--- | :--- | :--- | :--- |
| A | 1 unit | 5% | 15 taka |
| B | 2 units | 10% | 30 taka |
| C | 2 units | 10% | 30 taka |
| D | 1 unit | 5% | 15 taka |
| 14 other households | 14 units | 70% | 210 taka |
| **Total** | **20 units** | **100%** | **300 taka** |
 
Delivery cost is 300 taka, so every household pays 15 taka per unit of delivery. Shares always add up exactly to the total. Money is handled as integer paisa with a single rounding rule.
 
**Why household and B2B pools are separate:** if one shop took 15 of the 20 oil jars (about 70 kg), the trip would need a commercial van (about 1,200 taka) and every household's delivery share would jump from 15 to 60 taka per unit. Household pools therefore cap units per address and device (for example, 2 units per SKU), and shops buy in B2B pools with weight-based delivery fees.
 
**Ceiling price example:** buyers pledge against a Max Ceiling Price, for example "pay at most 860 taka, retail is 925 taka". If the winning bid is 845 taka, every buyer pays 845 taka. If every bid is above the ceiling, orders do not auto-confirm and buyers choose to accept the revised price or opt out.
 
---
 
## 🔁 Campaigns Below Target
 
If a campaign misses its target, Shulobh follows these starting rules (to be tuned with pilot data):
 
1. **Merge** with a nearby zone running a similar open campaign, only within 3 km and only if the added delivery stays under 30% of buyer savings.
2. **Split delivery by unit** across the whole merged pool.
3. **Keep the ceiling:** the merged campaign keeps its Max Ceiling Price, and buyers can opt out if every bid ends up above it.
4. **Otherwise extend once** by 24 hours and notify buyers.
5. **Cancel if it still fails**, with zero charge. Buyers can carry their pledge into the next campaign.
 
---
 
## 📈 Business Model
 
Shulobh is a **B2B2C marketplace**.
 
- **Households** get lower unit prices for a delivery share and a minimal platform fee, protected by a Max Ceiling Price.
- **Micro-entrepreneurs** (small grocers, tea stalls, home kitchens, tailors) unlock wholesale MOQs through B2B pools, with commercial weight-based delivery.
- **Wholesalers** get consolidated demand, predictable volumes, and lower customer-acquisition and distribution costs. A reliability deposit and a 7-day bidding suspension keep winning bids honest.
- **Revenue:**
  - Primary: a commission charged to wholesalers on completed collective purchases.
  - Secondary (later): optional supplier subscriptions with demand forecasting, geographic market insights, and purchasing trend analytics.
- **Asset-light:** existing wholesale supply and independent delivery staff are used; Shulobh holds no inventory, warehouse, or fleet.
- **No donations or subsidies:** the model is commercially sustainable by design.
 
**Pilot scope:** factory-sealed branded units sold in standard packs (for example 5 L cooking oil, 5 kg rice packs, spice packets, and B2B cartons). Perishables are included with a 2-hour pre-payment rule.
 
---
 
## 🎯 SDG Alignment and Impact Metrics
 
**SDG 2: Zero Hunger, Target 2.1:** ensure access to safe, nutritious and sufficient food for all, particularly poor and vulnerable people.
 
Shulobh addresses the financial barrier to food access through collective purchasing power. Impact is measured through five auditable numbers:
 
| # | Metric | How it is calculated |
| :--- | :--- | :--- |
| 1 | **Per-unit price reduction** | Retail reference price minus final Shulobh unit price, in taka and percent |
| 2 | **Household expenditure savings** | Price reduction × quantity, minus delivery share and platform fee (so savings are never overstated). B2B entrepreneur orders are excluded |
| 3 | **Participation of financially vulnerable households** | Aggregated counts from an optional, unlinked post-delivery survey only. Never individual records |
| 4 | **Volume of essential food purchased affordably** | Total quantity delivered to households by product and period |
| 5 | **Micro-entrepreneurs enabled** | Count of small businesses that unlocked wholesale MOQs through B2B pools, and the average margin saved |
 
The retail reference price comes from timestamped DAM and TCB daily market reports. Every figure records its **source and date**.
 
---
 
## 🤖 AI in Shulobh
 
AI is part of the product design, not a prompt wrapper. Planned components:
 
- **Demand forecasting:** expected demand per product and area for coming weeks, using past pledges, product requests, area size, and calendar effects (Ramadan, Eid, harvest seasons). Starts with simple baselines (moving average, seasonal naive) and graduates to Prophet or gradient boosting only if it beats the baseline on held-out data. Forecasts are always shown with a range and confidence note and never block a campaign.
- **Geographic clustering:** groups pledges and pledge intent into nearby cells (H3 hexagons or DBSCAN) to suggest where a new campaign or delivery zone would reach enough households. It outputs suggestions for admins and never auto-creates anything. Only the area or a coarse grid cell is used, never exact addresses.
- **Best-value award scoring:** combines price (70%), wholesaler reliability (20%: on-time delivery, quantity accuracy, quality complaints), and distance (10%).
 
> ⚠️ **Build-phase note:** under the Aethermind rules, backend, database, and AI/ML code may only be written from **December 11, 2026, 12:00 PM**. The AI components above are planned work, not yet in this repository. See [Project Status](#-project-status).
 
---
 
## 🚦 Project Status
 
| Phase | Dates | Status |
| :--- | :--- | :--- |
| Repository created | On or after Nov 25, 2026 | ✅ Done |
| **Round 1:** Static frontend mockup and documentation | Until Dec 5, 2026 | ✅ Complete |
| Round 1 judging and Top 50 announcement | Dec 9, 2026 | ⏳ Upcoming |
| Finalist confirmation | Dec 9 12:00 PM to Dec 11 11:59 AM | ⏳ Upcoming |
| **Round 3:** 10-day build (backend, database, AI) | Dec 11 12:00 PM to Dec 20 11:59 PM | ⏳ Upcoming |
| **Round 4:** Demo Day, code freeze at 2:00 PM | Dec 21, 2026 | ⏳ Upcoming |
 
### What is in this repository right now
 
- ✅ Responsive, static-export frontend with public, buyer, delivery, wholesaler, and admin portals
- ✅ Client-side demo flows for campaign browsing and pledges, order views, delivery pickup and handover, wholesaler operations, and admin screens
- ✅ Bangla-first interface with English locale, light/dark themes, and mobile layouts
- ✅ Typed mock fixtures and in-memory demo state; no production user or transaction data
- ✅ Household, micro-entrepreneur, rider, wholesaler, and protected admin demo portals
- ✅ Shared mobile back-navigation placement and dock-level pages without duplicate back controls
- ✅ Wholesaler sealed quotes show broad rank ranges instead of competitor prices or exact positions
- ✅ Product, design, frontend, backend, delivery-model, and hackathon planning documentation
- ℹ️ The frontend demonstrates the v2 rules above (ceiling price, waitlist, 4-hour sealed bidding, cash on delivery, and B2B pools) with local demo state; these are illustrative UI workflows, not production transactions.
- ❌ **No** backend logic, database schemas, API integrations, or AI/ML code (banned before Dec 11, 12:00 PM)
 
---
 
## 🧰 Tech Stack
 
### Current (Round 1 mockup)
 
| Concern | Choice |
| :--- | :--- |
| Framework | Next.js (App Router) + React |
| Language | TypeScript |
| Styling | Tailwind CSS utilities + custom global CSS and semantic design tokens |
| Components | Custom React components with Radix UI primitives |
| State | Zustand in-memory demo store; local storage for UI preferences |
| Icons and motion | Lucide React, React Icons, and Motion |
| Maps | Local illustrative map picker; no map tiles or geocoding |
| i18n | next-intl (Bangla default, English) |
| Rendering | Next.js static export to `out/` |
| Tests | Vitest, Testing Library, and Playwright |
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
| Payments (demo) | **Mock** perishable pre-payment screen and a cash on delivery flow. A licensed gateway is required before any real pre-payment |
| SMS (demo) | **Mock**, in-app notifications only |
 
---
 
## 🏗 Architecture
 
### Current frontend implementation

- One typed, role-grouped route table is rendered through the Next.js catch-all route at `frontend/src/app/[[...slug]]/page.tsx`.
- Shared React components support the public, household/entrepreneur, delivery, wholesaler, and admin screens.
- Demo workflows use seeded fixtures and Zustand client state. They are illustrative and do not call production services.
- `next-intl` provides Bangla and English messages; theme and locale preferences are stored locally in the browser.
- `next.config.ts` exports static pages with trailing slashes for static hosting.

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
 
**Campaign lifecycle:** Draft → Collecting → Locked → Bidding → Awarded → Confirmed → In transit → Out for delivery → Completed (or Cancelled / Failed). All state changes pass through one validated function that writes an audit entry and triggers notifications.
 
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
    │   │   └── [[...slug]]/page.tsx # typed role-grouped static routes
    │   ├── components/               # role screens and shared UI
    │   ├── i18n/                     # next-intl request configuration
    │   ├── messages/                 # Bangla and English copy
    │   ├── mock/                     # demo products, users, and workflows
    │   ├── store/                    # Zustand client-side demo state
    │   └── lib/                      # domain rules, formatting, and utilities
    ├── e2e/                          # Playwright user flows
    ├── package.json
    ├── next.config.ts
    └── tailwind.config.ts
```
 
The `backend/`, database, and AI directories will be added **only after December 11, 2026, 12:00 PM**.
 
---
 
## 🚀 Getting Started
 
### Prerequisites
 
- Node.js 20 or newer
- npm, pnpm, or yarn
- Python 3.12
- Docker Desktop or Docker Engine
 
### Run the frontend mockup
 
```bash
# 1. Clone the repository
git clone https://github.com/rafi-Codes/Shulobh.git
cd Shulobh/frontend
 
# 2. Install dependencies
npm ci
 
# 3. Start the development server
npm run dev
```
 
Open [http://localhost:3100](http://localhost:3100).
 
### Build for production
 
```bash
npm run build
```
 
The static site is generated in `frontend/out/` and can be deployed to a static host. There is no `npm run start` script.

### Run the backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Use `scripts/reset-demo.sh` from the repository root to recreate seeded demo data.

### Production containers

Copy `.env.example` to `.env`, set secrets and public URLs, then run:

```bash
docker compose --env-file .env -f docker-compose.prod.yml up --build -d
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for required variables and health checks.

### Frontend checks

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

### Demo data
 
All households, wholesalers, delivery staff, addresses, and prices are **invented** and labeled as illustrative on screen. Workflow state is held in the browser for the demo session; theme and locale preferences are stored locally. No real personal data is used anywhere in this repository.
 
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
| `--color-brand` | `#134E4A` | Primary actions, active states |
| `--color-brand-hover` | `#0F3D3A` | Hover and pressed states |
| `--color-brand-subtle` | `#F0FDFA` | Tinted surfaces and pills |
| `--color-warm` | `#B45309` | Secondary highlights |
| `--color-warm-subtle` | `#FFFBEB` | Advisory surfaces |
| `--color-text-primary` | `#1E293B` | Primary text |
| `--color-success` | `#15803D` | Confirmations |
| `--color-danger` | `#B91C1C` | Errors |
 
**Design principles**
 
- Show the saving first: retail price and Shulobh price side by side.
- Show every cost before commitment, including delivery share and platform fee.
- No countdown pressure tricks, no pre-ticked boxes, no confusing upsells. The audience is financially vulnerable, so honesty is the brand.
 
Full token reference: [`Shulobh_Design_System_Tokens.md`](https://github.com/rafi-Codes/Shulobh-Essentials/blob/main/Shulobh%20Essentials/Shulobh%20Docs/Shulobh_Design_System_Tokens.md).
 
---
 
## 🔒 Privacy and Security
 
- **Minimal data:** only a phone number and a delivery address are collected. A device identifier is used only for anti-hoarding unit caps and is kept out of analytics.
- **Address privacy:** the full address and phone number are shown only to the assigned delivery person while the order is active, then hidden after delivery. Addresses are kept out of logs, analytics, and error reports.
- **Coarse location for AI:** clustering and forecasting use only the area or a coarse grid cell.
- **Optional vulnerability survey:** one question, shown only after a household's first completed delivery, explained in plain Bangla, stored in an anonymized table with no link to user records, encrypted, reported in aggregate only, and visible to very few admin roles.
- **Planned protections:** HttpOnly, Secure, SameSite session cookies; CSRF protection; strict Content Security Policy; OTP rate limiting; TLS and encryption at rest; append-only audit log.
- **Honest notice:** we describe the protections in place (encryption, access limits, aggregate-only reporting) rather than promising that a leak is impossible.
- **Compliance:** the Personal Data Protection Ordinance 2025 and payment licensing requirements should be reviewed with a Bangladeshi lawyer before launch.
 
### Payments
 
Non-perishable branded goods are paid **cash on delivery** (or by digital wallet at the door), so no customer funds are held. Delivery staff record each collection in the app and admin reconciles it. Perishable goods are **pre-paid in full within 2 hours** of the bid award. Under Bangladesh's Payment and Settlement Systems Act 2024, collecting payments requires a licensed provider, so pre-payments go through a licensed gateway (bKash, Nagad, SSLCommerz, card, or bank), the provider holds the funds, and they are released to the wholesaler and delivery staff after delivery is confirmed. The **hackathon demo uses a mock payment screen**. The provider decision must be finalized before any real pre-payment, including in a pilot.
 
---
 
## 🗺 Roadmap
 
- [x] Product definition, delivery model, and specifications
- [x] Design system tokens
- [x] Static frontend mockup (Round 1)
- [x] Core flow demo: campaigns, pledges with caps and waitlist, ceiling price and fee preview, sealed bidding, auto-awarding, orders, delivery codes
- [x] Delivery staff demo app (pickup checklist with seal and expiry checks, route, cash on delivery, code entry, failed delivery)
- [x] Wholesaler demo portal with sealed bidding and broad rank-range feedback, and protected admin console
- [x] Impact dashboard with the SDG 2 measures and micro-entrepreneur metric
- [x] Demand forecasting chart (baseline on seeded history)
- [x] Geographic clustering map (illustrative suggested delivery zones)
- [ ] Demo Day polish, seed and reset script, backup video
- **Post-competition**
  - [ ] Pilot with real wholesalers in selected areas
  - [ ] Licensed payment integration (perishable pre-payments)
  - [ ] Supplier subscription insights
  - [ ] New product categories (including more perishable lines and gadgets)
  - [ ] Native mobile apps
 
---
 
## 📚 Documentation
 
| Document | Description |
| :--- | :--- |
| [Project Details](https://github.com/rafi-Codes/Shulobh-Essentials/blob/main/Shulobh%20Essentials/Shulobh%20Docs/Shulobh%20Project%20%20Details.md) | Overview, problem, business model, revenue, SDG alignment |
| [Delivery Model](https://github.com/rafi-Codes/Shulobh-Essentials/blob/main/Shulobh%20Essentials/Shulobh%20Docs/Shulobh%20Delivery%20Model%20Wholesaler%20to%20Door.md) | Wholesaler-to-door flow, delivery staff, fees, payment timing, failed deliveries, below-target rules, address privacy |
| [Frontend Specification](https://github.com/rafi-Codes/Shulobh-Essentials/blob/main/Shulobh%20Essentials/Shulobh%20Docs/Frontend%20Specification%20Shulobh.md) | Portals, screens, components, finalized operational rules, accessibility, PWA |
| [Backend Specification](https://github.com/rafi-Codes/Shulobh-Essentials/blob/main/Shulobh%20Essentials/Shulobh%20Docs/Backend%20Specification%20Shulobh.md) | Modules, lifecycle, pricing, sealed bidding, payments, API design (specification only) |
| [Design System Tokens](https://github.com/rafi-Codes/Shulobh-Essentials/blob/main/Shulobh%20Essentials/Shulobh%20Docs/Shulobh_Design_System_Tokens.md) | Typography, color, spacing, radius, and elevation tokens |
| [Hackathon Plan](https://github.com/rafi-Codes/Shulobh-Essentials/blob/main/Shulobh%20Essentials/Shulobh%20Docs/Shulobh%20Hackathon%20Plan.md) | Scope (build / mock / skip), timeline, demo script, risks |
 
> Where documents differ, the **Delivery Model** document is the source of truth for how goods move: direct wholesaler-to-door delivery, with no community collection points.
 
---
 
## 🤝 AI Usage Disclosure
 
In line with Aethermind rule 7.2, we list all AI tools and outside services used:
 
| Tool / Service | Used for |
| :--- | :--- |
| Claude (Anthropic) | Documentation |
| Gamma | Slides |
| Github Copilot | Code Completion |
 
**Open-source libraries and outside tools:** Next.js, React, TypeScript, Tailwind CSS, Radix UI primitives, Motion, Zustand, next-intl, Lucide React, React Icons, and the Kalpurush font. The map picker is illustrative and does not use Leaflet or OpenStreetMap tiles. Backend and ML libraries (FastAPI, SQLAlchemy, PostgreSQL/PostGIS, Redis, Celery, scikit-learn, statsmodels/Prophet) will be added to this list as they are introduced.
 
---
 
## ✅ Competition Compliance
 
| Rule | How we comply |
| :--- | :--- |
| Repository created on or after Nov 25, 2026 | Repository created on Dec 5, 2026 |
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
| 📊 Pitch deck (PDF) | [Drive](https://drive.google.com/file/d/1MIJrU6HW2UJjQHIsynNeOoRfSNJ4VNBT/view?usp=sharing) |
| 🎬 Video pitch | [YouTube](https://youtu.be/nMnjroRUN5U) |
| 🏆 Competition | [aethermind.bracucc.org](https://aethermind.bracucc.org) |
 
---
 
<div align="center">
 
**Shulobh (সুলভ)**: `সম্মিলিত ক্রয়, সবার সাশ্রয়`
 
*All households, wholesalers, addresses, and prices shown in this project are invented for demonstration purposes.*
 
</div>
 
 
