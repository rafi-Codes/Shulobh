from hypothesis import given
from hypothesis import strategies as st

from app.modules.fees.service import DeliveryItem, split_delivery


@given(
    total=st.integers(min_value=0, max_value=100000),
    units=st.lists(st.integers(min_value=1, max_value=20), min_size=1, max_size=20),
)
def test_delivery_shares_sum_exactly(total: int, units: list[int]) -> None:
    items = [
        DeliveryItem(id=str(index), units=unit, pledge_order=index)
        for index, unit in enumerate(units)
    ]
    shares = split_delivery(total, items, "household")
    assert sum(shares.values()) == total
