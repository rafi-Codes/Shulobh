def moving_average(
    history: list[int], horizon: int = 4
) -> list[dict[str, float | int]]:
    if not history:
        raise ValueError("Forecast history is required.")
    if horizon < 1:
        raise ValueError("Forecast horizon must be positive.")
    window = history[-min(4, len(history)) :]
    baseline = sum(window) / len(window)
    output = []
    for period in range(1, horizon + 1):
        margin = max(1.0, baseline * 0.10)
        output.append(
            {
                "period": period,
                "expected": round(baseline),
                "low": max(0, round(baseline - margin)),
                "high": round(baseline + margin),
                "demo": True,
            }
        )
    return output
