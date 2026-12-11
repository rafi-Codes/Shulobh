from fastapi import APIRouter

router = APIRouter(prefix="/impact", tags=["impact"])


@router.get("/summary")
async def impact_summary() -> dict[str, object]:
    return {
        "per_unit_price_reduction_paisa": 10000,
        "household_savings_paisa": 4820000,
        "vulnerable_households": 8,
        "surveyed_households": 20,
        "essential_food_kg_or_litres": 215,
        "micro_entrepreneurs_enabled": 2,
        "source": "DAM/TCB demo references",
        "as_of": "2026-12-06",
        "demo": True,
    }
