# Shulobh (সুলভ)

<div align="center">

<img src="assets/Shulobh_Logo.png" alt="Shulobh logo" width="280" />

**Collective purchasing for more affordable essentials in Bangladesh**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016-teal)](#frontend)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-green)](#backend)
[![Database](https://img.shields.io/badge/Database-SQLAlchemy%20%7C%20PostgreSQL-blue)](#database)

</div>

Shulobh is an asset-light collective-purchasing platform that aggregates demand from households and small-capital entrepreneurs so they can access wholesale pricing for factory-sealed essential goods. The platform brings buyers, verified suppliers, delivery staff, and administrators into one shared workflow.

The project was initially created for the **AetherMind 2026 hackathon** as a demonstration of a sustainable, community-driven purchasing model. It has since expanded into a full frontend prototype and a developing FastAPI backend.

## Current status

| Area | Current state |
| --- | --- |
| Frontend | Implemented Next.js 16 application with buyer, delivery, wholesaler, admin, authentication, public policy, FAQ, support, and 404 UI |
| Demo flows | Household, entrepreneur, rider, wholesaler, and admin interactions use mock data or browser-local state |
| Backend | FastAPI service with authentication, areas, campaigns, pledges, quotations, orders, payments, forecasting, clustering, impact, and health endpoints |
| Database | SQLAlchemy models and Alembic migrations; SQLite is available for local development and PostgreSQL/PostGIS is configured for Docker |
| SMS and payments | Mock modes are implemented; live SMS and live payment provider integrations are not configured |
| External AI/ML | Forecasting and clustering endpoints/services exist as deterministic prototype implementations; no production model pipeline is demonstrated |

## How it works

1. A household or micro-entrepreneur joins a campaign in a service area.
2. Buyers pledge a quantity against a transparent maximum ceiling price.
3. The first confirmed quantity fills the campaign; additional pledges join a 110% waitlist buffer.
4. Cancellations lock at the campaign's lock-in threshold.
5. Verified wholesalers submit sealed quotations for the exact brand and pack.
6. An award workflow applies the configured price, reliability, and distance weights.
7. Non-perishable goods use cash-on-delivery; perishables use a two-hour digital pre-payment flow.
8. Delivery staff collect sealed goods, verify seals and expiry dates, and confirm handover with a 4-digit code.

The current frontend presents these flows with illustrative prices and demo data. The backend contains the domain modules and seed data, but external payment, SMS, identity verification, and production authorization workflows still require real providers and operational configuration.

## Frontend

### Technology

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 3.4 plus project CSS variables and components
- `next-intl` for Bangla and English
- Zustand for demo and preference state
- Vitest and Testing Library
- Playwright end-to-end testing
- Lucide React and React Icons
- GSAP and Motion for animations
- Static export support

### Frontend structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── [[...slug]]/page.tsx
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── global-not-found.tsx
│   ├── components/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── delivery/
│   │   ├── household/
│   │   ├── landing/
│   │   ├── public/
│   │   ├── shared/
│   │   ├── ui/
│   │   └── wholesaler/
│   ├── lib/
│   ├── messages/
│   ├── mock/
│   ├── store/
│   └── i18n/
├── e2e/
├── public/
└── package.json
```

### Current frontend capabilities

- Bangla-first interface with English switching
- Light and dark themes
- Public landing, FAQ, policy, pricing, about, and contact pages
- Household and micro-entrepreneur account flows
- Campaign browsing and pledge confirmation screens
- Delivery route, pickup, issue, and handover screens
- Wholesaler verification, quotes, and statements
- Admin verification, campaign, dispute, pricing, and impact screens
- Purpose-specific consent and cookie preference controls
- Responsive navigation, accessibility labels, and reduced-motion handling
- Custom 404 UI for unmatched routes

## Backend

### Technology

- Python 3.12
- FastAPI
- Pydantic and Pydantic Settings
- SQLAlchemy 2
- Alembic
- Redis and Celery
- pytest, Hypothesis, Ruff, Black, and mypy
- SQLite for local development
- PostgreSQL/PostGIS for Docker or production

### API modules

| Module | Responsibility |
| --- | --- |
| `auth` | OTP sending and verification, password login, household signup, session creation |
| `areas` | Demo service areas |
| `campaigns` | Campaign listing and lifecycle operations |
| `pledges` | Buyer pledges and campaign quantities |
| `quotations` | Sealed wholesaler quotations and award inputs |
| `orders` | Order and delivery state |
| `payments` | Mock payment and cash-on-delivery records |
| `fees` | Delivery share and platform fee calculations |
| `catalog` | Products and retail reference prices |
| `forecasting` | Prototype demand forecast output |
| `clustering` | Prototype geographic cluster output |
| `impact` | Impact metrics |

### API behavior

- REST routes are mounted below `/api/v1`.
- Development API documentation is available at `/docs`.
- Production API documentation is disabled.
- Request IDs are returned in response headers.
- Validation and application errors use structured JSON.
- Health endpoints are available at `/health` and `/health/ready`.
- OTP mode is mock by default and returns `123456`.
- Live SMS raises a configuration error because no provider is configured.
- The demo HMAC session is not a production authentication/session implementation.

## Database

The database layer uses SQLAlchemy models and Alembic migrations.

Core tables include:

- `users`
- `areas`
- `products`
- `retail_references`
- `campaigns`
- `pledges`
- `wholesalers`
- `quotations`
- `orders`
- `payments`
- `audit_entries`

### Local database

The default local database is `backend/shulobh.db`, configured as SQLite.

### Docker database

Docker Compose uses PostgreSQL with the PostGIS image. Redis is used for cache, OTP, rate-limit, and worker infrastructure.

Alembic migrations are under `backend/alembic/versions/`.

## Running locally

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

The Next.js development server normally runs at `http://localhost:3000`.

Use these commands for validation:

```powershell
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

`npm run build` creates the static export in `frontend/out/`.

### Backend

```powershell
cd backend
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation in development:

- `http://localhost:8000/docs`
- `http://localhost:8000/redoc`

Health checks:

- `http://localhost:8000/health`
- `http://localhost:8000/health/ready`

### Seed demo data

Run the root reset script:

```powershell
.\scripts\reset-demo.sh
```

The seeded credentials are documented in [DEMO_CREDENTIALS.md](DEMO_CREDENTIALS.md).

### Docker

Development stack:

```powershell
docker compose up --build
```

Services include:

- Frontend: `http://localhost:3101`
- API: `http://localhost:8000`
- PostgreSQL/PostGIS: `localhost:5432`
- Redis: `localhost:6379`

Production instructions are in [DEPLOYMENT.md](DEPLOYMENT.md).

## AetherMind hackathon context

Shulobh was initially created for **AetherMind 2026**, a national innovation challenge for AI and software for social good with a sustainable business model.

The original concept aligned with the United Nations Sustainable Development Goal 2, Target 2.1: improving access to safe and affordable food. The current repository is a prototype and should not be presented as measured impact or a production payment system.

## Team

**Team name:** `Anchor Beings`  
**Team leader:** Kazi Shuwrid Raiyan

| Name | University | Program | Role | GitHub |
| --- | --- | --- | --- | --- |
| Kazi Shuwrid Raiyan | BRAC University | CS | Research and Execution | [@silverdust137](https://github.com/silverdust137) |
| Mohammad Rafiul Hasan | BRAC University | CSE | Frontend and Design | [@rafi-Codes](https://github.com/rafi-Codes) |
| Shajed Mohiuddin | BRAC University | CSE | Data and AI | [@shajedMohiuddin375](https://github.com/shajedMohiuddin375) |

## Documentation

| Document | Purpose |
| --- | --- |
| [Project Details](Shulobh%20Docs/Shulobh%20Project%20%20Details.md) | Business model, problem, revenue, and SDG overview |
| [Delivery Model](Shulobh%20Docs/Shulobh%20Delivery%20Model%20Wholesaler%20to%20Door.md) | Wholesaler-to-door delivery, handover, fees, payment, and failed-delivery rules |
| [Frontend Specification](Shulobh%20Docs/Frontend%20Specification%20Shulobh.md) | Portals, screens, components, accessibility, PWA, and frontend behavior |
| [Backend Specification](Shulobh%20Docs/Backend%20Specification%20Shulobh.md) | API, modules, lifecycle, database, forecasting, clustering, and security planning |
| [Current State](Shulobh%20Docs/Current_State.md) | Implemented state, gaps, assumptions, and prioritized implementation plan |
| [Hackathon Plan](Shulobh%20Docs/Shulobh%20Hackathon%20Plan.md) | Scope, demo script, timeline, risks, and submission checklist |
| [Resolved Decisions](docs/DECISIONS.md) | Canonical resolved values and assumptions |
| [Deployment](DEPLOYMENT.md) | Docker, environment, health, and production deployment notes |
| [Demo Credentials](DEMO_CREDENTIALS.md) | Seeded household, wholesaler, rider, and admin accounts |
| [Compliance Checklist](COMPLIANCE_CHECKLIST.md) | Privacy, consent, content, legal-review, and launch-blocker inventory |

## Limitations

- Most frontend flows are browser-local demos.
- The backend authentication/session implementation is not production hardened.
- OTP storage is in-process and has no demonstrated production expiry or live provider.
- Password, payment, SMS, and document flows may be mock-only.
- Address persistence and authorization require production verification.
- Real prices, fees, refund terms, retention periods, providers, and support numbers remain unconfirmed.
- The site is not a launch-ready or legally approved platform.

## License

Released under the [MIT License](LICENSE).
