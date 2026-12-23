"""The car package finds the car by itself, whatever the car is called."""

from datetime import timedelta
from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity import Entity
from homeassistant.setup import async_setup_component
from homeassistant.util.yaml import load_yaml_dict
import pytest
from pytest_homeassistant_custom_component.common import MockEntityPlatform, async_fire_time_changed

HA = Path(__file__).parent.parent / "homeassistant"
CAR = {
    "battery": ("sensor.tessa_battery_level", "64"),
    "range": ("sensor.tessa_estimate_battery_range", "171.4"),
    "location": ("device_tracker.tessa_location", "home"),
    "climate": ("climate.tessa_climate", "off"),
    "outside_temp": ("sensor.tessa_outside_temperature", "31"),
}
OTHERS = {
    "sensor.tessa_ideal_battery_range": "200",
    "device_tracker.tessa_route": "unknown",
    "climate.tessa_cabin_overheat_protection": "off",
}


@pytest.fixture
def expected_lingering_timers() -> bool:
    """The lookup repeats every minute, for as long as Home Assistant runs."""
    return True


async def add(hass: HomeAssistant, integration: str, states: dict[str, str]) -> None:
    for entity_id, state in states.items():
        entity = Entity()
        entity.entity_id = entity_id
        entity._attr_state = state
        platform = MockEntityPlatform(hass, domain=entity_id.split(".")[0], platform_name=integration)
        await platform.async_add_entities([entity])


async def minute(hass: HomeAssistant, freezer) -> None:
    freezer.tick(timedelta(minutes=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_finds_the_car_that_starts_late(hass: HomeAssistant, freezer):
    package = await hass.async_add_executor_job(load_yaml_dict, HA / "packages/car.yaml")
    await add(hass, "mobile_app", {"sensor.a_phone_battery_level": "12"})
    assert await async_setup_component(hass, "template", {"template": package["template"]})
    await hass.async_block_till_done()
    assert hass.states.get("sensor.car_entities").state == "not found"
    assert hass.states.get("sensor.car_battery").state == "unavailable"

    await add(hass, "teslemetry", OTHERS | dict(CAR.values()))
    await minute(hass, freezer)
    await minute(hass, freezer)

    found = hass.states.get("sensor.car_entities")
    assert {key: found.attributes[key] for key in CAR} == {key: value[0] for key, value in CAR.items()}
    assert found.state == "ready"
    assert hass.states.get("sensor.car_battery").state == "64"
    assert hass.states.get("sensor.car_range").state == "171"
    assert hass.states.get("binary_sensor.car_home").state == "on"
