import hashlib
import secrets
from datetime import UTC, datetime
from pathlib import Path

from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import require_session
from app.core.errors import PermissionDeniedError, ValidationError
from app.db.models import User, VerificationDocument
from app.db.session import get_db

router = APIRouter(prefix="/verification", tags=["verification"])

ALLOWED_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
}


class VerificationReview(BaseModel):
    status: str = Field(pattern=r"^(approved|rejected|pending)$")
    review_note: str | None = Field(default=None, max_length=1000)


def _require_user(session: dict[str, object], db: Session) -> User:
    user = db.get(User, int(str(session["user_id"])))
    if user is None or not user.is_active:
        raise PermissionDeniedError(
            "ACCOUNT_INACTIVE", "This account is unavailable.", {}
        )
    return user


@router.post("/documents")
async def upload_document(
    category: str,
    file: UploadFile = File(...),
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    user = _require_user(session, db)
    category = category.strip().lower()
    if len(category) < 3 or len(category) > 64:
        raise ValidationError(
            "INVALID_DOCUMENT_CATEGORY",
            "The document category is invalid.",
            {},
        )
    if file.content_type not in ALLOWED_TYPES:
        raise ValidationError(
            "INVALID_DOCUMENT_TYPE",
            "Only PDF, JPEG, PNG, and WebP documents are accepted.",
            {},
        )
    content = await file.read(settings.verification_max_bytes + 1)
    if len(content) > settings.verification_max_bytes:
        raise ValidationError(
            "DOCUMENT_TOO_LARGE",
            "The document exceeds the allowed size.",
            {"maximum_bytes": settings.verification_max_bytes},
        )
    digest = hashlib.sha256(content).hexdigest()
    existing = (
        db.query(VerificationDocument)
        .filter(
            VerificationDocument.user_id == user.id,
            VerificationDocument.sha256 == digest,
        )
        .first()
    )
    if existing:
        return {
            "id": existing.id,
            "status": existing.status,
            "idempotent": True,
        }

    storage_root = Path(settings.verification_storage_dir).resolve()
    user_dir = storage_root / f"user-{user.id}"
    user_dir.mkdir(parents=True, exist_ok=True)
    extension = Path(file.filename or "document").suffix.lower()
    if extension not in {".pdf", ".jpg", ".jpeg", ".png", ".webp"}:
        extension = ".bin"
    storage_path = user_dir / f"{secrets.token_hex(16)}{extension}"
    storage_path.write_bytes(content)

    document = VerificationDocument(
        user_id=user.id,
        category=category,
        original_name=(file.filename or "document")[:255],
        content_type=file.content_type or "application/octet-stream",
        size_bytes=len(content),
        sha256=digest,
        storage_path=str(storage_path),
        status="pending",
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    return {"id": document.id, "status": document.status, "idempotent": False}


@router.get("/documents")
async def list_documents(
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, list[object]]:
    user = _require_user(session, db)
    is_admin = user.role.value == "admin"
    query = db.query(VerificationDocument)
    if not is_admin:
        query = query.filter(VerificationDocument.user_id == user.id)
    return {
        "items": [
            {
                "id": document.id,
                "user_id": document.user_id,
                "category": document.category,
                "original_name": document.original_name,
                "size_bytes": document.size_bytes,
                "status": document.status,
                "created_at": document.created_at.isoformat(),
            }
            for document in query.order_by(VerificationDocument.id.desc()).all()
        ]
    }


@router.get("/documents/{document_id}/download")
async def download_document(
    document_id: int,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
):
    user = _require_user(session, db)
    document = db.get(VerificationDocument, document_id)
    if document is None:
        raise ValidationError(
            "VERIFICATION_DOCUMENT_NOT_FOUND",
            "The verification document was not found.",
            {},
        )
    if user.role.value != "admin" and document.user_id != user.id:
        raise PermissionDeniedError(
            "VERIFICATION_DOCUMENT_FORBIDDEN",
            "You cannot access this verification document.",
            {},
        )
    path = Path(document.storage_path)
    if not path.is_file():
        raise ValidationError(
            "VERIFICATION_DOCUMENT_MISSING",
            "The verification document is unavailable.",
            {},
        )
    return FileResponse(
        path,
        media_type=document.content_type,
        filename=document.original_name,
    )


@router.patch("/documents/{document_id}/review")
async def review_document(
    document_id: int,
    payload: VerificationReview,
    session: dict[str, object] = Depends(require_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    reviewer = _require_user(session, db)
    if reviewer.role.value != "admin":
        raise PermissionDeniedError(
            "VERIFICATION_REVIEW_PERMISSION_DENIED",
            "Only administrators can review verification documents.",
            {},
        )
    document = db.get(VerificationDocument, document_id)
    if document is None:
        raise ValidationError(
            "VERIFICATION_DOCUMENT_NOT_FOUND",
            "The verification document was not found.",
            {},
        )
    document.status = payload.status
    document.review_note = (
        payload.review_note.strip()
        if payload.review_note and payload.review_note.strip()
        else None
    )
    document.reviewed_by_id = reviewer.id
    document.reviewed_at = datetime.now(UTC)
    db.commit()
    db.refresh(document)
    return {
        "id": document.id,
        "status": document.status,
        "review_note": document.review_note,
        "reviewed_by_id": document.reviewed_by_id,
    }
