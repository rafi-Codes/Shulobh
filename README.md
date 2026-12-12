# Shulobh (সুলভ)

<div align="center">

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
| Frontend | Next.js 16 App Router with household, entrepreneur, delivery, wholesaler, admin, authentication, public information, support, and 404 pages; production builds use static export |
| Application flows | A mix of API-connected workflows and demo/local state; prices, impact figures, and some scenario data are illustrative |
| Backend | FastAPI API for authentication, campaigns, pledges, quotations, orders, payments, privacy, verification, support, catalog, areas, forecasting, clustering, and impact |
| Database | SQLAlchemy models and Alembic migrations; SQLite is the local default, while Docker Compose provides PostgreSQL/PostGIS and Redis |
| SMS and payments | Mock OTP is the default for local development; RapidAPI SMS Verify is configurable. Payment endpoints are mock-only until a real gateway integration is added |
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

The frontend and API are connected for selected workflows, but the product still mixes live API calls with demo data and browser-local behavior. Prices and impact figures are illustrative. Real payments, production SMS delivery, identity verification, and operational/legal approval are not complete.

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
- Household and micro-entrepreneur account flows, including OTP-based sign-in
- Campaign browsing and pledge confirmation screens
- Delivery route, pickup, issue, and handover screens
- Wholesaler verification, quotes, and statements
- Admin verification, campaign, dispute, pricing, and impact screens
- Purpose-specific consent, privacy controls, and cookie preferences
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
| `payments` | Mock/live guarded payment and cash-on-delivery records, plus admin-only refund records |
| `privacy` | Consent, export, deletion-request, and account anonymization workflows |
| `verification` | Private document upload, owner/admin access, and admin review |
| `support` | Persistent support-ticket and rating records |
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
- `SMS_MODE=mock` is the local default; it sends no SMS and uses demo OTP `123456`.
- `SMS_MODE=rapidapi` enables the RapidAPI SMS Verify adapter and requires valid provider credentials, an active plan, and available quota.
- OTP and session records use Redis when available; the in-memory fallback is for development and tests. Redis is required at runtime in production.
- `PAYMENT_MODE=mock` supports demo behavior. Live payment routes currently fail closed as no payment gateway adapter is implemented.
- Production configuration rejects mock SMS/payments, SQLite, wildcard hosts, and the default development secret.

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

Without a backend `.env` file, the default local database is `backend/shulobh.db` using SQLite. The backend `.env.example` is configured for PostgreSQL and Redis instead.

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

Backend checks:

```powershell
pytest -q
ruff check app tests scripts
```

### Seed demo data

From the repository root, activate the backend environment, then seed the local database:

```powershell
cd backend
$env:PYTHONPATH = "."
python ..\scripts\seed.py
```

Seeding replaces the existing demo records. The seeded admin account is `admin@shulobh.local` / `Demo@123456`; the three wholesaler accounts are `wholesaler1@shulobh.local` through `wholesaler3@shulobh.local`, all with password `Demo@123456`. Seeded household accounts use mock OTP `123456`. These credentials are for local demos only; never use them in a deployed environment.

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
- A migration job that runs before the API and worker

The production Compose file requires explicit production environment values and provider credentials. It is not a turnkey live-payment deployment: a real payment gateway integration is still needed.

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

## API reference

When running the backend in development, generated interactive API documentation is available at:

- `http://localhost:8000/docs`
- `http://localhost:8000/redoc`

These endpoints are disabled in production.

## Limitations

- Some frontend journeys and displayed data remain demo/local; API integration is not complete across every portal.
- Mock OTP does not send SMS. Live SMS depends on provider credentials, account quota, and operational configuration.
- Payment routes do not connect to a real payment gateway; live payment and refund processing are unavailable.
- Verification uploads use configured private storage and still need production storage, retention, and operations review.
- Product prices, fees, refund terms, retention periods, support details, and legal text require verification and approval.
- Do not treat demo credentials, illustrative data, or this repository as a legally approved or launch-ready service.

## License

Released under the [MIT License](LICENSE).
