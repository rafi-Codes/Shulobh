from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.core.errors import ShulobhError


app = FastAPI(title="Shulobh API", version="0.1.0")


@app.exception_handler(ShulobhError)
async def shulobh_error_handler(_request: Request, error: ShulobhError) -> JSONResponse:
    payload = error.payload
    return JSONResponse(
        status_code=400,
        content={
            "code": payload.code,
            "message": payload.message,
            "details": payload.details,
        },
    )


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "mode": "demo"}
