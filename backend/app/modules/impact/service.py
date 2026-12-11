from dataclasses import dataclass


@dataclass(frozen=True)
class ImpactSummary:
    per_unit_price_reduction_paisa: int
    household_savings_paisa: int
    essential_food_kg_or_litres: int
    micro_entrepreneurs_enabled: int
    vulnerable_households: int
    surveyed_households: int
    source: str
    as_of: str


def summarize_impact(
    retail_paisa: int,
    final_paisa: int,
    household_quantity: int,
    delivery_paisa: int,
    platform_fee_paisa: int,
    essential_volume: int,
    micro_entrepreneurs: int,
    vulnerable: int,
    surveyed: int,
    source: str,
    as_of: str,
) -> ImpactSummary:
    reduction = retail_paisa - final_paisa
    if reduction < 0:
        raise ValueError("Final price cannot exceed retail reference.")
    savings = reduction * household_quantity - delivery_paisa - platform_fee_paisa
    if savings < 0:
        savings = 0
    if vulnerable > surveyed:
        raise ValueError("Vulnerable households cannot exceed survey responses.")
    return ImpactSummary(
        per_unit_price_reduction_paisa=reduction,
        household_savings_paisa=savings,
        essential_food_kg_or_litres=essential_volume,
        micro_entrepreneurs_enabled=micro_entrepreneurs,
        vulnerable_households=vulnerable,
        surveyed_households=surveyed,
        source=source,
        as_of=as_of,
    )
