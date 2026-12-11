from app.core.errors import InvalidTransitionError

ALLOWED_TRANSITIONS = {
    "draft": {"collecting", "cancelled"},
    "collecting": {"locked", "cancelled"},
    "locked": {"bidding", "failed", "cancelled"},
    "bidding": {"awarded", "failed", "cancelled"},
    "awarded": {"confirmed", "cancelled", "failed"},
    "confirmed": {"in_transit", "cancelled"},
    "in_transit": {"out_for_delivery", "failed"},
    "out_for_delivery": {"completed", "failed"},
    "completed": set(),
    "cancelled": set(),
    "failed": set(),
}


def validate_campaign_transition(current: str, target: str) -> None:
    if target not in ALLOWED_TRANSITIONS.get(current, set()):
        raise InvalidTransitionError(
            "INVALID_CAMPAIGN_TRANSITION",
            f"Campaign cannot move from {current} to {target}.",
            {"from": current, "to": target},
        )
