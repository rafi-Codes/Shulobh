from app.modules.pledges.service import enforce_household_cap, lock_in, pledge_status


def test_waitlist_promotion_status() -> None:
    result = pledge_status(90, 90, 2, 0, 2)
    assert result.state == "waitlisted"
    assert result.waitlisted_units == 2
    assert result.rank == 3


def test_household_unit_cap() -> None:
    assert enforce_household_cap("household", 1, 1) is True
    assert enforce_household_cap("household", 2, 1) is False


def test_lock_in_cutoff() -> None:
    assert lock_in(0.89, 3) is True
    assert lock_in(0.95, 8) is True
    assert lock_in(0.50, 8) is False
