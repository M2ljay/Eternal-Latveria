"""Runs Core's phone-confirm script in a real Home Assistant.

    pip install pytest-homeassistant-custom-component
    pytest tests
"""

import asyncio
from datetime import timedelta
from pathlib import Path

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.setup import async_setup_component
from homeassistant.util.yaml import load_yaml_dict
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed, async_mock_service

HA = Path(__file__).parent.parent / "homeassistant"
PHONE = "household"  # notify.household, the group in hub_settings.yaml


@pytest.fixture
async def hub(hass: HomeAssistant):
    """The package, with a pretend phone, lock, garage and alarm."""
    package = await hass.async_add_executor_job(load_yaml_dict, HA / "packages/core_hub.yaml")
    security = await hass.async_add_executor_job(load_yaml_dict, HA / "packages/security.yaml")
    calls = {
        "notify": async_mock_service(hass, "notify", PHONE),
        "unlock": async_mock_service(hass, "lock", "unlock"),
        "lock": async_mock_service(hass, "lock", "lock"),
        "open": async_mock_service(hass, "cover", "open_cover"),
        "close": async_mock_service(hass, "cover", "close_cover"),
        "arm": async_mock_service(hass, "alarm_control_panel", "alarm_arm_away"),
        "disarm": async_mock_service(hass, "alarm_control_panel", "alarm_disarm"),
    }
    hass.states.async_set("lock.front_door", "locked", {"friendly_name": "Front door"})
    hass.states.async_set("cover.garage", "closed", {"friendly_name": "Garage", "device_class": "garage"})
    hass.states.async_set("cover.blinds", "closed", {"friendly_name": "Blinds", "device_class": "blind"})
    hass.states.async_set("alarm_control_panel.home", "armed_home", {"friendly_name": "Alarm", "code_format": None})
    hass.states.async_set("light.living_room", "off", {"friendly_name": "Living room"})
    assert await async_setup_component(hass, "script", {"script": {**package["script"], **security["script"]}})
    await hass.async_block_till_done()
    yield calls


async def settle():
    """Let the script run up to its wait. (async_block_till_done would wait for the phone forever.)"""
    for _ in range(40):
        await asyncio.sleep(0)


async def ask(hass, entity):
    await hass.services.async_call("script", "core_phone_confirm", {"target_entity": entity}, blocking=False)
    await settle()


def buttons(call):
    return [button["action"] for button in call.data.get("data", {}).get("actions", [])]


async def tap(hass, action):
    hass.bus.async_fire("mobile_app_notification_action", {"action": action})
    await settle()


async def test_unlocking_goes_through_request_unlock(hass, hub):
    await ask(hass, "lock.front_door")
    assert len(hub["notify"]) == 1
    assert buttons(hub["notify"][0]) == ["HUB_UNLOCK|lock.front_door", "HUB_UNLOCK_DENY"]
    assert hub["unlock"] == []  # security.yaml's own automation unlocks on the tap, not this script


async def test_opening_the_garage_goes_through_request_unlock(hass, hub):
    await ask(hass, "cover.garage")
    assert buttons(hub["notify"][0]) == ["HUB_UNLOCK|cover.garage", "HUB_UNLOCK_DENY"]
    assert hub["open"] == []


async def test_only_the_phones_tap_locks(hass, hub):
    hass.states.async_set("lock.front_door", "unlocked", {"friendly_name": "Front door"})
    await ask(hass, "lock.front_door")
    assert hub["lock"] == []  # nothing yet: the phone hasn't answered
    confirm, leave = buttons(hub["notify"][0])
    assert confirm.startswith("CORE_CONFIRM_") and leave.startswith("CORE_SKIP_")
    await tap(hass, confirm)
    assert len(hub["lock"]) == 1
    assert hub["lock"][0].data["entity_id"] in ("lock.front_door", ["lock.front_door"])  # depends on the version


async def test_leave_it_does_nothing(hass, hub):
    hass.states.async_set("cover.garage", "open", {"friendly_name": "Garage", "device_class": "garage"})
    await ask(hass, "cover.garage")
    _, leave = buttons(hub["notify"][0])
    await tap(hass, leave)
    assert hub["close"] == []


async def test_another_notifications_button_doesnt_count(hass, hub):
    hass.states.async_set("cover.garage", "open", {"friendly_name": "Garage", "device_class": "garage"})
    await ask(hass, "cover.garage")
    await tap(hass, "SOMETHING_ELSE")
    await tap(hass, "CORE_CONFIRM_not-this-one")
    assert hub["close"] == []


async def test_no_tap_in_two_minutes_does_nothing(hass, hub, freezer: FrozenDateTimeFactory):
    hass.states.async_set("cover.garage", "open", {"friendly_name": "Garage", "device_class": "garage"})
    await ask(hass, "cover.garage")
    confirm, _ = buttons(hub["notify"][0])
    freezer.tick(timedelta(minutes=2, seconds=5))
    async_fire_time_changed(hass)
    await settle()
    await tap(hass, confirm)  # too late
    assert hub["close"] == []


async def test_a_phone_that_cant_be_reached_does_nothing(hass, hub):
    async_mock_service(hass, "notify", PHONE, raise_exception=HomeAssistantError("no phone"))
    hass.states.async_set("lock.front_door", "unlocked", {"friendly_name": "Front door"})
    await ask(hass, "lock.front_door")
    assert hass.states.get("script.core_phone_confirm").state == "off"  # stopped, not waiting
    assert hub["lock"] == []


async def test_only_security_entities_are_asked_about(hass, hub):
    for entity in ("light.living_room", "cover.blinds", "switch.nothing", ""):
        await ask(hass, entity)
    assert hub["notify"] == []


async def test_an_alarm_that_needs_its_code_is_left_to_its_app(hass, hub):
    hass.states.async_set("alarm_control_panel.home", "armed_away", {"friendly_name": "Alarm", "code_format": "number"})
    await ask(hass, "alarm_control_panel.home")
    assert len(hub["notify"]) == 1
    assert buttons(hub["notify"][0]) == []
    assert hub["disarm"] == []


async def test_an_alarm_without_a_code_disarms_on_the_tap(hass, hub):
    await ask(hass, "alarm_control_panel.home")
    await tap(hass, buttons(hub["notify"][0])[0])
    assert len(hub["disarm"]) == 1
