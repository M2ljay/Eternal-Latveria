"""Runs Jarvis's speaking script in a real Home Assistant.

    pip install pytest-homeassistant-custom-component
    pytest --asyncio-mode=auto tests/test_jarvis_speak.py
"""

from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util.yaml import load_yaml_dict
import pytest
from pytest_homeassistant_custom_component.common import async_mock_service

HA = Path(__file__).parent.parent / "homeassistant"
ROOM = "assist_satellite.living_room"


@pytest.fixture
async def asked(hass: HomeAssistant):
    """The script, with one pretend speaker in a room where somebody is."""
    package = await hass.async_add_executor_job(load_yaml_dict, HA / "packages/jarvis.yaml")
    calls = async_mock_service(hass, "assist_satellite", "start_conversation")
    hass.states.async_set("sensor.jarvis_occupied_speakers", "1", {"speakers": [ROOM]})
    hass.states.async_set("binary_sensor.jarvis_quiet_hours", "off")
    script = {"jarvis_speak": package["script"]["jarvis_speak"]}
    assert await async_setup_component(hass, "script", {"script": script})
    await hass.async_block_till_done()
    return calls


async def _speak(hass: HomeAssistant, **data) -> None:
    await hass.services.async_call("script", "jarvis_speak", {"ask": True, "urgent": False, **data}, blocking=True)
    await hass.async_block_till_done()


async def test_the_note_reaches_jarvis(hass: HomeAssistant, asked) -> None:
    await _speak(hass, message="Anything I can do?", reason="A meeting starts soon.")
    assert len(asked) == 1
    assert asked[0].data["start_message"] == "Anything I can do?"
    assert asked[0].data["extra_system_prompt"] == "A meeting starts soon."


async def test_no_note_is_an_empty_one(hass: HomeAssistant, asked) -> None:
    await _speak(hass, message="Anything I can do?")
    assert asked[0].data["extra_system_prompt"] == ""


def test_no_script_field_is_called_context() -> None:
    """Home Assistant puts its own `context` over a field with that name."""
    for path in (HA / "packages").glob("*.yaml"):
        for name, script in (load_yaml_dict(path).get("script") or {}).items():
            assert "context" not in (script.get("fields") or {}), f"{path.name}: {name}"
