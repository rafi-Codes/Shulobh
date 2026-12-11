from app.modules.forecasting.service import moving_average


def test_moving_average_has_range_and_demo_flag() -> None:
    forecast = moving_average([10, 12, 14, 16], horizon=2)
    assert len(forecast) == 2
    assert forecast[0]["demo"] is True
    assert forecast[0]["low"] <= forecast[0]["expected"] <= forecast[0]["high"]
