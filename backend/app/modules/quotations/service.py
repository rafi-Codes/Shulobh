from dataclasses import dataclass

from app.core.config import settings


@dataclass(frozen=True)
class BidScore:
    bid_id: int
    score: float
    rank: int


def score_and_rank(
    bids: list[tuple[int, int, float, float]],
) -> list[BidScore]:
    if not bids:
        return []
    lowest_price = min(price for _, price, _, _ in bids)
    max_distance = max(distance for _, _, _, distance in bids) or 1
    scored = []
    for bid_id, price, reliability, distance in bids:
        price_score = lowest_price / price
        reliability_score = max(0.0, min(1.0, reliability))
        distance_score = 1.0 - (distance / max_distance)
        score = (
            settings.award_weights.get("price", 0.70) * price_score
            + settings.award_weights.get("reliability", 0.20) * reliability_score
            + settings.award_weights.get("distance", 0.10) * distance_score
        ) * 100
        scored.append((bid_id, score))
    scored.sort(key=lambda item: (-item[1], str(item[0])))
    return [
        BidScore(bid_id, round(score, 4), index)
        for index, (bid_id, score) in enumerate(scored, 1)
    ]
