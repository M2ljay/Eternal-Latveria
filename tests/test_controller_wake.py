"""Runs the controller wake package in a real Home Assistant.

    pip install pytest-homeassistant-custom-component
    pytest tests
"""

import asyncio
from datetime import timedelta
from pathlib import Path
import shutil
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from homeassistant.util.yaml import load_yaml_dict
import pytest
from pytest_homeassistant_custom_component.common import (
    MockEntityPlatform,
    async_fire_time_changed,
    async_mock_service,
)

HA = Path(__file__).parent.parent / "homeassistant"
BOARD = "event.controller_wake_controller_turned_on"
PC = "binary_sensor.gaming_pc"
PAD = "AA:BB:CC:DD:EE:FF"
# Buttons in the house, by the integration they come from.
BUTTONS = {
    "wake_on_lan": ["button.living_room_tv", "button.wake_on_lan_aa_bb_cc_dd_ee_ff"],
    "homekit_controller": ["button.living_room_tv_identify"],
}


@pytest.fixture
async def wake(hass: HomeAssistant, enable_custom_integrations):
    """The package, with a pretend Bluetooth radio and Wake on LAN buttons."""
    package = await hass.async_add_executor_job(load_yaml_dict, HA / "packages/controller_wake.yaml")
    presses = async_mock_service(hass, "button", "press")
    for integration, names in BUTTONS.items():
        platform = MockEntityPlatform(hass, domain="button", platform_name=integration)
        entities = [ButtonEntity() for _ in names]
        for entity, name in zip(entities, names):
            entity.entity_id = name
        await platform.async_add_entities(entities)
    listeners: dict[str, object] = {}

    def register(_hass, heard, address):
        listeners[address] = heard
        return lambda: listeners.pop(address)

    target = Path(hass.config.config_dir) / "custom_components/controller_wake"
    if not target.exists():
        await hass.async_add_executor_job(shutil.copytree, HA / "custom_components/controller_wake", target)
    hass.config.components.update({"bluetooth", "bluetooth_adapters"})
    hass.states.async_set(PC, "off")
    with (
        patch("homeassistant.components.bluetooth.async_register_advertisement_callback", register),
        patch("homeassistant.setup.async_process_deps_reqs"),
    ):
        assert await async_setup_component(hass, "trace", {})
        for domain in ("input_boolean", "input_text", "script", "automation"):
            assert await async_setup_component(hass, domain, {domain: package[domain]})
        assert await async_setup_component(hass, "controller_wake", {"controller_wake": None})
        await hass.async_block_till_done()
        yield presses, listeners


async def settle():
    """Let things run without waiting for the automation's own delays."""
    for _ in range(20):
        await asyncio.sleep(0)


async def advance(hass, freezer: FrozenDateTimeFactory, seconds: float, step: float = 1):
    for _ in range(int(seconds / step)):
        freezer.tick(timedelta(seconds=step))
        async_fire_time_changed(hass)
        await settle()


def board_press(hass):
    hass.states.async_set(BOARD, dt_util.utcnow().isoformat(timespec="milliseconds"), {"event_type": "press"})


async def test_board_press_wakes_both(hass, wake, freezer):
    presses, _ = wake
    hass.states.async_set(BOARD, "unknown")
    board_press(hass)
    await settle()
    await advance(hass, freezer, 10)
    assert len(presses) == 3
    assert presses[0].data["entity_id"] == BUTTONS["wake_on_lan"]
    board_press(hass)  # still within the same half minute
    await advance(hass, freezer, 10)
    assert len(presses) == 3
    await advance(hass, freezer, 30)
    board_press(hass)
    await advance(hass, freezer, 10)
    assert len(presses) == 6


async def test_board_reconnecting_does_nothing(hass, wake, freezer):
    presses, _ = wake
    old = (dt_util.utcnow() - timedelta(hours=3)).isoformat(timespec="milliseconds")
    for state in ("unavailable", old, "unavailable", "unknown", old):
        hass.states.async_set(BOARD, state)
        await settle()
    hass.states.async_remove(BOARD)
    await advance(hass, freezer, 5)
    assert presses == []


async def test_paused(hass, wake, freezer):
    presses, _ = wake
    await hass.services.async_call(
        "input_boolean", "turn_on", {"entity_id": "input_boolean.controller_wake_paused"}, blocking=True
    )
    board_press(hass)
    await advance(hass, freezer, 5)
    assert presses == []


async def test_server_hears_pad(hass, wake, freezer):
    presses, listeners = wake

    class Info:
        address, rssi = PAD, -60

    async def list_pads(value):
        await hass.services.async_call(
            "input_text", "set_value", {"entity_id": "input_text.controller_wake_pads", "value": value}, blocking=True
        )
        await settle()

    await list_pads("aa-bb-cc-dd-ee-ff, 11:22:33:44:55:66, rubbish")
    assert set(listeners) == {PAD, "11:22:33:44:55:66"}
    await list_pads(PAD)
    assert set(listeners) == {PAD}

    clock = [1000.0]
    with patch("custom_components.controller_wake.time.monotonic", lambda: clock[0]):

        async def hear(seconds):
            for _ in range(seconds):
                listeners[PAD](Info)
                clock[0] += 1
                await advance(hass, freezer, 1)

        # PC on, then asleep under a pad that keeps calling for two minutes
        hass.states.async_set(PC, "on")
        await hear(5)
        hass.states.async_set(PC, "off")
        await hear(130)
        assert presses == []
        # Put down, picked up a minute later
        clock[0] += 60
        await advance(hass, freezer, 60, 5)
        await hear(10)
        assert len(presses) == 3
