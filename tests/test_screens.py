"""Runs the kitchen and door screens' package in a real Home Assistant.

    pip install pytest-homeassistant-custom-component
    pytest --asyncio-mode=auto tests/test_screens.py
"""

from datetime import timedelta
from pathlib import Path
import re

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from homeassistant.util.yaml import load_yaml_dict
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

HA = Path(__file__).parent.parent / "homeassistant"
PRIVATE = "binary_sensor.door_screen_private"
HIDE = "input_boolean.door_screen_hide"
PEEK = "input_boolean.door_screen_peek"
GUESTS = "input_boolean.guest_mode"
DOOR = "binary_sensor.front_door"


@pytest.fixture
async def door(hass: HomeAssistant):
    """The door screen's helpers, scripts and automation."""
    package = await hass.async_add_executor_job(load_yaml_dict, HA / "packages/screens.yaml")
    hass.states.async_set(GUESTS, "off")
    hass.states.async_set(DOOR, "off")
    for domain in ("input_boolean", "input_text", "template", "script", "automation"):
        assert await async_setup_component(hass, domain, {domain: package[domain]})
    await hass.async_block_till_done()

    async def show(pin: str | None = None) -> str:
        await hass.services.async_call("script", "door_screen_show", {} if pin is None else {"pin": pin}, blocking=True)
        await hass.async_block_till_done()
        return hass.states.get(PRIVATE).state

    return show


async def _set(hass: HomeAssistant, entity: str, state: str) -> None:
    hass.states.async_set(entity, state)
    await hass.async_block_till_done()


async def _hide(hass: HomeAssistant) -> None:
    await hass.services.async_call("script", "door_screen_hide", {}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(PRIVATE).state == "on"


async def _pin(hass: HomeAssistant, value: str) -> None:
    await hass.services.async_call(
        "input_text", "set_value", {"entity_id": "input_text.door_screen_pin", "value": value}, blocking=True
    )
    await hass.async_block_till_done()


async def test_hide_and_show_without_a_pin(hass: HomeAssistant, door) -> None:
    assert hass.states.get(PRIVATE).state == "off"
    assert hass.states.get(PRIVATE).attributes["pin_set"] is False
    await _hide(hass)
    assert await door() == "off"


async def test_only_the_right_pin_shows_it(hass: HomeAssistant, door) -> None:
    await _pin(hass, "0427")
    assert hass.states.get(PRIVATE).attributes["pin_set"] is True
    await _hide(hass)
    for wrong in (None, "", "427", "1111"):
        assert await door(wrong) == "on"
    assert await door("0427") == "off"


async def test_guests_get_the_visitors_view(hass: HomeAssistant, door) -> None:
    await _set(hass, GUESTS, "on")
    assert hass.states.get(PRIVATE).state == "on"
    assert await door() == "off"                      # a peek
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(minutes=5, seconds=1))
    await hass.async_block_till_done()
    assert hass.states.get(PRIVATE).state == "on"


async def test_opening_the_door_hides_it(hass: HomeAssistant, door) -> None:
    await _set(hass, GUESTS, "on")
    assert await door() == "off"
    await _set(hass, DOOR, "on")
    assert hass.states.get(PEEK).state == "off"
    assert hass.states.get(PRIVATE).state == "on"
    await _set(hass, GUESTS, "off")
    await _set(hass, DOOR, "off")
    assert hass.states.get(PRIVATE).state == "off"
    assert hass.states.get(HIDE).state == "off"


def test_no_security_on_either_screen() -> None:
    """House rule: no locks, garage or alarm on a screen anyone can touch."""
    for name in ("kitchen", "door"):
        text = (HA / f"dashboards/{name}.yaml").read_text()
        assert not re.search(r"\b(lock|alarm_control_panel|cover)\.|request_unlock|secured", text)
    card = (HA / "www/latveria-screens.js").read_text()
    assert "const BLOCKED = ['lock', 'alarm_control_panel']" in card
    assert not re.search(r"call\('(lock|alarm_control_panel|cover)'", card)


def test_the_pin_is_not_in_the_repo() -> None:
    package = load_yaml_dict(HA / "packages/screens.yaml")
    assert "initial" not in package["input_text"]["door_screen_pin"]
