import pytest

from app.core.errors import InvalidTransitionError
from app.modules.campaigns.service import validate_campaign_transition


def test_valid_campaign_transition() -> None:
    validate_campaign_transition("collecting", "locked")


def test_invalid_campaign_transition() -> None:
    with pytest.raises(InvalidTransitionError):
        validate_campaign_transition("completed", "bidding")
