from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app


@pytest.fixture
def client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    test_session = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_get_db() -> Generator[Session, None, None]:
        with test_session() as db:
            yield db

    original_overrides = app.dependency_overrides.copy()
    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
        app.dependency_overrides.update(original_overrides)
        engine.dispose()


def test_support_ticket_and_rating_are_persisted(client: TestClient) -> None:
    ticket = client.post(
        "/api/v1/support/tickets",
        json={
            "subject_key": "support-subject-123456",
            "category": "delivery",
            "message": "My delivery is delayed.",
        },
    )
    assert ticket.status_code == 200
    assert ticket.json()["status"] == "open"

    rating = client.post(
        "/api/v1/support/ratings",
        json={
            "subject_key": "support-subject-123456",
            "rating": 5,
        },
    )
    assert rating.status_code == 200
    assert rating.json()["rating"] == 5
