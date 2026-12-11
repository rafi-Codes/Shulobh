from dataclasses import dataclass

from app.core.config import settings


@dataclass(frozen=True)
class PledgeStatus:
    state: str
    confirmed_units: int
    waitlisted_units: int
    rejected_units: int
    rank: int | None = None


def pledge_status(
    confirmed_units: int,
    moq: int,
    quantity: int,
    waitlisted_units: int = 0,
    waitlisted_pledge_count: int = 0,
) -> PledgeStatus:
    if quantity < 1 or moq < 1:
        raise ValueError("MOQ and quantity must be positive.")
    confirmed_capacity = max(0, moq - confirmed_units)
    confirmed = min(quantity, confirmed_capacity)
    buffer_capacity = int(moq * settings.waitlist_buffer)
    waitlist_capacity = max(
        0,
        buffer_capacity - confirmed_units - waitlisted_units - confirmed,
    )
    waitlisted = min(quantity - confirmed, waitlist_capacity)
    rejected = quantity - confirmed - waitlisted
    if waitlisted:
        return PledgeStatus(
            "waitlisted", confirmed, waitlisted, rejected, waitlisted_pledge_count + 1
        )
    if rejected:
        return PledgeStatus("full", confirmed, 0, rejected)
    return PledgeStatus("confirmed", confirmed, 0, 0)


def enforce_household_cap(role: str, quantity: int, existing: int) -> bool:
    if role != "household":
        return True
    return existing + quantity <= settings.household_unit_cap


def lock_in(pool_pct: float, remaining_hours: float) -> bool:
    return pool_pct >= settings.lock_in_moq or remaining_hours <= 4
