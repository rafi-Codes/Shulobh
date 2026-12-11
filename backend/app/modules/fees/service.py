from dataclasses import dataclass


@dataclass(frozen=True)
class DeliveryItem:
    id: str
    units: int
    pledge_order: int
    weight_kg: float | None = None


def split_delivery(
    total_paisa: int, items: list[DeliveryItem], mode: str
) -> dict[str, int]:
    if total_paisa < 0:
        raise ValueError("Delivery total cannot be negative.")
    if not items:
        return {}
    if mode == "household":
        weights = [item.units for item in items]
    elif mode == "b2b":
        weights = [b2b_tier_fee(item.weight_kg or 0) for item in items]
    else:
        raise ValueError("Delivery mode must be household or b2b.")

    total_weight = sum(weights)
    if total_weight <= 0:
        raise ValueError("Delivery weights must be positive.")

    allocations: list[tuple[str, int, float, int, int]] = []
    for index, (item, weight) in enumerate(zip(items, weights, strict=True)):
        exact = total_paisa * weight / total_weight
        floor = int(exact)
        allocations.append((item.id, floor, exact - floor, item.pledge_order, index))

    remainder = total_paisa - sum(item[1] for item in allocations)
    ordered = sorted(allocations, key=lambda item: (-item[2], item[3], item[4]))
    mutable = {item_id: floor for item_id, floor, *_ in allocations}
    for index in range(remainder):
        mutable[ordered[index][0]] += 1
    return mutable


def b2b_tier_fee(weight_kg: float) -> int:
    if weight_kg <= 20:
        return 6000
    if weight_kg <= 50:
        return 15000
    return 30000


def calculate_order_cost(
    unit_price_paisa: int,
    quantity: int,
    delivery_share_paisa: int,
    platform_fee_paisa: int,
) -> dict[str, int]:
    product = unit_price_paisa * quantity
    total = product + delivery_share_paisa + platform_fee_paisa
    if min(product, total) < 0:
        raise ValueError("Money cannot be negative.")
    return {
        "product_paisa": product,
        "delivery_share_paisa": delivery_share_paisa,
        "platform_fee_paisa": platform_fee_paisa,
        "total_paisa": total,
    }
