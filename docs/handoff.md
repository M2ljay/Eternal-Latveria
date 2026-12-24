# Handoff

## 2026-12-24: Ask Core from anywhere (branch core-anywhere)

- Added `homeassistant/packages/core_anywhere.yaml`: the scripts Jarvis uses to ask Core 3.2.0 on the gaming PC to open
  or resume a game, play/pause/skip, set the volume or mute, and search, plus "Core: sleep with the house". How it works:
  `docs/core-anywhere.md`.
- Waiting on Vonn: merge the PR, reload scripts and automations, expose the seven scripts (not `core_ask`), and try
  "pause the TV" from the phone once Core 3.2.0 is on the PC.
- `tests/test_core_anywhere.py` needs `pytest-homeassistant-custom-component`; it wasn't run in the session that wrote it.
