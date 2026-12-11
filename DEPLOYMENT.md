# Deployment

## Development

```sh
docker compose up --build
```

Services:

- Frontend: `http://localhost:3101` with Docker Compose
- Next.js dev server: `http://localhost:3100`
- API: `http://localhost:8000`
- API docs: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## Production container stack

1. Copy `.env.example` to `.env`.
2. Set all secrets and public URLs in `.env`.
3. Set `ENVIRONMENT=production`, `SECRET_KEY`, `POSTGRES_PASSWORD`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, and `ALLOWED_HOSTS`.
4. Run migrations and the stack:

```sh
docker compose --env-file .env -f docker-compose.prod.yml up --build -d
```

The production stack includes:

- Nginx frontend container
- FastAPI API container
- Alembic migration container
- Celery worker
- PostgreSQL/PostGIS
- Redis

## Required checks

- `GET /health` returns API liveness.
- `GET /health/ready` verifies database connectivity.
- `/docs` is disabled in production.
- Set TLS termination and DNS outside the local Compose stack.
- Replace mock SMS/payment settings before accepting real traffic.

## Secrets

Never commit `.env`, database passwords, API keys, or signing keys.
