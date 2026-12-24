"""Runs the Core scripts (ask Core from anywhere) in a real Home Assistant, with a pretend Core that answers.

    pip install pytest-homeassistant-custom-component
    pytest --asyncio-mode=auto tests/test_core_anywhere.py
"""

import asyncio
from datetime import timedelta
from pathlib import Path

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant, ServiceResponse
from homeassistant.setup import async_setup_component
from homeassistant.util.yaml import load_yaml_dict
import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

HA = Path(__file__).parent.parent / "homeassistant"


@pytest.fixture
async def core(hass: HomeAssistant):
    """The package, with a pretend Core: every core_command is kept, and answered with `reply` unless it's None."""
    package = await hass.async_add_executor_job(load_yaml_dict, HA / "packages/core_anywhere.yaml")
    pretend = {"asked": [], "reply": {"result": "opened", "text": "Opening Neon Courier."}}

    def heard(event):
        pretend["asked"].append(dict(event.data))
        if pretend["reply"] is not None:
            hass.bus.async_fire("core_event", {"type": "reply", "id": event.data.get("id"), "kind": event.data.get("action"),
                                               **pretend["reply"]})

    hass.bus.async_listen("core_command", heard)
    hass.states.async_set("input_boolean.sleep_mode", "off")
    assert await async_setup_component(hass, "script", {"script": package["script"]})
    assert await async_setup_component(hass, "automation", {"automation": package["automation"]})
    await hass.async_block_till_done()
    return pretend


async def call(hass: HomeAssistant, script: str, **data) -> ServiceResponse:
    return await hass.services.async_call("script", script, data, blocking=True, return_response=True)


async def test_opening_a_game_asks_core_and_says_its_answer(hass, core):
    answer = await call(hass, "core_open_game", game="Neon Courier")
    assert answer["said"] == "Opening Neon Courier."
    assert answer["result"] == "opened"
    assert answer["waiting_for_yes"] is False
    sent = core["asked"][0]
    assert (sent["action"], sent["game"], sent["from"]) == ("open", "Neon Courier", "phone")
    assert sent["id"]  # the run's own id, echoed in Core's reply


async def test_a_game_running_comes_back_as_a_question(hass, core):
    core["reply"] = {"result": "asked", "text": "Ember Reach is running. Shall I suspend it first?"}
    answer = await call(hass, "core_open_game", game="Neon Courier", where="kitchen")
    assert answer["waiting_for_yes"] is True
    assert core["asked"][0]["from"] == "kitchen"


async def test_the_answer_goes_back_as_yes_or_no(hass, core):
    core["reply"] = {"result": "opened", "text": "Done. Opening Neon Courier."}
    await call(hass, "core_answer", answer=True)
    await call(hass, "core_answer", answer=False)
    assert [(sent["action"], sent["yes"]) for sent in core["asked"]] == [("answer", True), ("answer", False)]


async def test_media_volume_mute_and_search_send_their_own_asks(hass, core):
    core["reply"] = {"result": "set", "text": "Done."}
    await call(hass, "core_media", do="pause")
    await call(hass, "core_volume", level=30)
    await call(hass, "core_volume", step="down")
    await call(hass, "core_mute", mute=True)
    await call(hass, "core_search", words="Hades")
    await call(hass, "core_resume_game")
    sent = core["asked"]
    assert (sent[0]["action"], sent[0]["media"]) == ("media", "pause")
    assert (sent[1]["action"], sent[1]["level"]) == ("volume", 30)
    assert (sent[2]["action"], sent[2]["step"]) == ("volume", "down")
    assert (sent[3]["action"], sent[3]["on"]) == ("mute", True)
    assert (sent[4]["action"], sent[4]["words"]) == ("search", "Hades")
    assert (sent[5]["action"], sent[5]["game"]) == ("resume", None)


async def test_a_room_that_isnt_a_plain_word_reads_as_the_phone(hass, core):
    await call(hass, "core_open_game", game="Neon Courier", where="<script>")
    assert core["asked"][0]["from"] == "phone"


async def test_no_answer_from_core_is_said_plainly(hass, core, freezer: FrozenDateTimeFactory):
    core["reply"] = None
    task = asyncio.ensure_future(call(hass, "core_open_game", game="Neon Courier"))
    for _ in range(20):
        await asyncio.sleep(0)
    freezer.tick(timedelta(seconds=13))
    async_fire_time_changed(hass)
    answer = await task
    assert answer["result"] == "no answer"
    assert "didn't answer" in answer["said"]


async def test_only_the_listed_asks_reach_core(hass, core):
    await call(hass, "core_ask", action="unlock")
    await call(hass, "core_ask", action="open_garage")
    assert core["asked"] == []


async def test_sleep_mode_puts_core_to_sleep(hass, core):
    hass.states.async_set("input_boolean.sleep_mode", "on")
    await hass.async_block_till_done()
    assert [(sent["action"], sent["from"]) for sent in core["asked"]] == [("sleep", "home")]
