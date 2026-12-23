# Core's Jarvis hub: what the TV may show of the house

Core 2.5.0 turns the Jarvis tab on the TV into a hub. Its **Home** section, and the second page of the Jarvis widget in
Core's Control Center, show tiles for the parts of the house you choose. This page is how you choose them, and how locks,
the garage and the alarm stay on your phone.

## 1. Make the Core label (once)

1. In Home Assistant, open **Settings > Areas, labels & zones > Labels**.
2. Select **Create label** and name it **Core**. Any colour and icon you like.

Core looks for a label whose name is Core (or whose id is `core`). Nothing else in Home Assistant changes.

## 2. Give it to what the TV may show

Open each entity you want on the TV (**Settings > Entities**, pick one, the cog, **Labels**) and add **Core**. Good ones:

- lights and light groups (A switches them; Options on the TV sets the brightness)
- scenes, such as Movie night (A runs it)
- the LG TV's media player (A turns it on or off; Options sets the volume)
- the thermostat (A opens a slider for the temperature)
- blinds and shades
- the car's battery level, range and charging sensors (they show on **Today** as "The car")
- the front door lock, the garage door and the alarm panel (state only, see below)

Core shows only labelled entities, plus one weather entity for Today (a labelled one, or the first it finds).
Take the label off, and the tile is gone from the TV within a minute.

The widget's Home page shows six of them. Pick which in Core: **Settings > Home Assistant > Jarvis > Home tiles on the
Jarvis widget**. With none picked, it shows the first six.

## 3. Locks, the garage and the alarm

Core never unlocks, opens, closes or disarms anything, and Jarvis never does it by voice. Their tiles show the state only
("Locked", "Closed", "Armed home"). Pressing A on one calls this repository's `script.core_phone_confirm`:

- **Unlocking a lock or opening the garage** goes through `request_unlock` (security.yaml), the one way to do those:
  the household's phones get its usual **Confirm unlock** prompt, and only a tap there does it.
- **Locking, closing the garage, arming or disarming the alarm** send their own prompt to the household's phones:

  > **Front door** is unlocked. Core asked to lock it from the TV. **[Lock]** **[Leave it]**

  Only a tap on the first button does it (an iPhone asks for Face ID first). **Leave it**, or no tap within two minutes,
  does nothing.
- An alarm that needs its code can't be confirmed with a tap, so the prompt says to use the alarm's own app instead.

Any cover that isn't plainly a blind, shade, curtain, awning or shutter counts as a door here, on both sides: Core treats
it the same way.

### Setup

1. The package is `homeassistant/packages/core_hub.yaml`. Packages are already loaded from that folder.
2. It uses `notify.household`, the phone group in `hub_settings.yaml`, so there is nothing to edit if your phones are
   already listed there.
3. Restart Home Assistant, or reload scripts.
4. Check it from the TV: Jarvis > Home > the front door tile > A. Your phone should ask within a few seconds.
   Core's log says `security tile → phone`.

## What Core sends and logs

- Core reads the label registry, the entity registry's labels and the states, with the same address and access token as
  the rest of Core's Home Assistant bridge. The token stays in Windows' Credential Manager.
- A tile's A calls one action on one labelled entity: `light.toggle`/`turn_on`/`turn_off`, `switch`/`fan`/
  `input_boolean.toggle`, `scene.turn_on`, `cover.toggle` (blinds only), `media_player.toggle`/`volume_set`,
  `climate.set_temperature`. On a lock, the garage or the alarm, the only call is `script.core_phone_confirm`.
- Core's log has counts and a tile's name with its new state (`home tile Living room → on (ok)`), never the token, and
  never what you said to Jarvis or what he answered.

## Tests

`tests/test_core_hub.py` runs the script in a real Home Assistant (`pip install pytest-homeassistant-custom-component`,
then `pytest tests`): only the phone's tap acts, Leave it and a late tap do nothing, other notifications' buttons don't
count, only locks, doors and alarms are asked about, and an alarm with a code is left to its app.
