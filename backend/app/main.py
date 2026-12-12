import uuid

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.errors import ShulobhError
from app.db.session import engine
from app.modules.areas.router import router as areas_router
from app.modules.auth.router import router as auth_router
from app.modules.campaigns.router import router as campaigns_router
from app.modules.catalog.router import router as catalog_router
from app.modules.clustering.router import router as clustering_router
from app.modules.forecasting.router import router as forecasting_router
from app.modules.impact.router import router as impact_router
from app.modules.orders.router import router as orders_router
from app.modules.payments.router import router as payments_router
from app.modules.pledges.router import router as pledges_router
from app.modules.privacy.router import router as privacy_router
from app.modules.quotations.router import router as quotations_router
from app.modules.support.router import router as support_router
from app.modules.verification.router import router as verification_router

app = FastAPI(
    title="Shulobh API",
    version="1.0.0",
    docs_url=None if settings.environment == "production" else "/docs",
    redoc_url=None if settings.environment == "production" else "/redoc",
    openapi_url=None if settings.environment == "production" else "/openapi.json",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID", "Idempotency-Key"],
)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.allowed_hosts)
app.include_router(auth_router, prefix="/api/v1")
app.include_router(campaigns_router, prefix="/api/v1")
app.include_router(pledges_router, prefix="/api/v1")
app.include_router(quotations_router, prefix="/api/v1")
app.include_router(orders_router, prefix="/api/v1")
app.include_router(payments_router, prefix="/api/v1")
app.include_router(areas_router, prefix="/api/v1")
app.include_router(catalog_router, prefix="/api/v1")
app.include_router(impact_router, prefix="/api/v1")
app.include_router(forecasting_router, prefix="/api/v1")
app.include_router(clustering_router, prefix="/api/v1")
app.include_router(privacy_router, prefix="/api/v1")
app.include_router(support_router, prefix="/api/v1")
app.include_router(verification_router, prefix="/api/v1")


@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


@app.exception_handler(ShulobhError)
async def shulobh_error_handler(_request: Request, error: ShulobhError) -> JSONResponse:
    payload = error.payload
    return JSONResponse(
        status_code=(
            404
            if error.payload.code.endswith("_NOT_FOUND")
            else (403 if "PERMISSION" in error.payload.code else 400)
        ),
        content={
            "code": payload.code,
            "message": payload.message,
            "details": payload.details,
        },
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    _request: Request, error: RequestValidationError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={
            "code": "VALIDATION_ERROR",
            "message": "The request is invalid.",
            "details": {"errors": error.errors()},
        },
    )


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "mode": "demo"}


@app.get("/health/ready")
async def readiness() -> dict[str, str]:
    with engine.connect() as connection:
        connection.exec_driver_sql("SELECT 1")
    return {"status": "ready"}
