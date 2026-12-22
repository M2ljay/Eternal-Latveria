"""Notices a Bluetooth LE game controller being turned on.

Fires the event `controller_wake_pad_on` (with the pad's address) when a pad
listed in input_text.controller_wake_pads starts advertising after a silence.
Uses Home Assistant's own Bluetooth, so nothing else competes for the adapter.
Needs Home Assistant 2026.10 or later.
"""

from __future__ import annotations

import logging
import re
import time

import homeassistant.helpers.config_validation as cv
from homeassistant.components import bluetooth
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.typing import ConfigType

_LOGGER = logging.getLogger(__name__)

DOMAIN = "controller_wake"
PADS_ENTITY = "input_text.controller_wake_pads"
EVENT_PAD_ON = "controller_wake_pad_on"
# A pad that lost the PC keeps calling for a while. Only a call after this much
# silence is somebody picking it up.
QUIET_SECONDS = 20
MAC = re.compile(r"(?:[0-9A-F]{2}[:-]){5}[0-9A-F]{2}")

CONFIG_SCHEMA = cv.empty_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Listen for the listed pads, and again whenever the list changes."""
    last_heard: dict[str, float] = {}
    cancels: list = []

    @callback
    def heard(info: bluetooth.BluetoothServiceInfoBleak) -> None:
        now = time.monotonic()
        previous = last_heard.get(info.address)
        last_heard[info.address] = now
        if previous is None or now - previous >= QUIET_SECONDS:
            _LOGGER.debug("Pad turned on: %s (%s dBm)", info.address, info.rssi)
            hass.bus.async_fire(EVENT_PAD_ON, {"address": info.address})

    @callback
    def listen(_event: Event | None = None) -> None:
        while cancels:
            cancels.pop()()
        state = hass.states.get(PADS_ENTITY)
        text = state.state.upper() if state else ""
        for address in sorted({mac.replace("-", ":") for mac in MAC.findall(text)}):
            cancels.append(
                bluetooth.async_register_advertisement_callback(hass, heard, address)
            )

    async_track_state_change_event(hass, PADS_ENTITY, listen)
    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, listen)
    listen()
    return True
