# Ask Core from anywhere

Core 3.2.0 lets Jarvis, on your phone or on a room's speaker, do things on the gaming PC's TV: open or resume a game, play,
pause or skip, set the volume or mute, and look something up. Core puts one small notice under the TV's clock ("Opening
Neon Courier" · "Asked from your phone"), then it goes. Jarvis says Core's answer where you asked.

## What's in the package

`homeassistant/packages/core_anywhere.yaml`:

| Script | What Jarvis uses it for |
|---|---|
| `script.core_open_game` | "Open Neon Courier": opens it, or picks it up if it's suspended |
| `script.core_resume_game` | "Resume my game": the one suspended last, or the one named |
| `script.core_answer` | Your yes or no to Core's question (see below) |
| `script.core_media` | Play, pause, next, previous: a film or episode first, then music or a podcast |
| `script.core_volume` | A number from 0 to 100, or up or down a step |
| `script.core_mute` | Mute or unmute the PC |
| `script.core_search` | Look something up in Core and leave it on the TV |
| `script.core_ask` | Internal: the one way the others reach Core. Don't expose it |

And one automation, **Core: sleep with the house**: when `input_boolean.sleep_mode` turns on, Core puts the PC to sleep
too. Core never does it while a game is running.

Nothing here touches a lock, the garage or the alarm, and Core refuses them if asked ("That one needs your tap"). Those
stay with `request_unlock` and the phone confirmation (`security.yaml`, `core_hub.yaml`).

## A game already running

Core never touches the TV for this. Its answer is a question, for example "Ember Reach is running. Shall I suspend it
first?", and the script's result has `waiting_for_yes: true`. Jarvis asks you, and only your yes or no goes back, through
`core_answer`. Core waits two minutes for it; after that, or if the game in front changed, a yes does nothing. A game
that can't be suspended is left running, and Core says so: a spoken yes never closes a game.

A game that isn't installed: Core says so, and nothing opens or downloads.

## Setup

1. The package loads with the others; restart Home Assistant, or reload scripts and automations.
2. **Expose** the seven scripts above (not `core_ask`) to Jarvis: Settings > Voice assistants > Expose.
3. In Core on the PC: Settings > Home Assistant > **What home may ask**. A switch for each kind of ask, all on to begin
   with. A switched-off one answers "That one's switched off in Core's settings".
4. Try it from your phone: "Jarvis, pause the TV". Core's log says `[core:anywhere] media: paused`.

## How it talks to Core

Core keeps a connection open to Home Assistant (the address and token in Core's Settings > Home Assistant) and listens
for the event `core_command`. `core_ask` fires it with the run's own id and `from` (`phone`, or the room's name), then
waits up to 12 seconds for `core_event` with `type: reply` and the same id, which carries `kind`, `result` and `text` (the
line Jarvis says). No answer in time: "Core didn't answer. The PC may be asleep, or Core isn't open."

Asks Core answers: `open` (game), `resume` (game, optional), `media` (`media`: play, pause, next, previous), `volume`
(`level` 0 to 100, or `step` up or down), `mute` (`on`), `search` (`words`), `answer` (`yes`) and `sleep`.

Core's log keeps the kind of ask and its result, never the game, the words or the room. Home Assistant's own logbook
and traces keep what the scripts were asked, as for any script.

## Tests

`tests/test_core_anywhere.py` runs the scripts and the automation in a real Home Assistant with a pretend Core
(`pip install pytest-homeassistant-custom-component`, then `pytest --asyncio-mode=auto tests/test_core_anywhere.py`).
`tests/test_packages.py` checks that the package names no lock, cover or alarm action.
