from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_support_ticket_and_rating_are_persisted() -> None:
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
