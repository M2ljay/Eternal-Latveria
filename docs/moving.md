# Moving to a new home

Everything in this setup is designed to come with you. The server, coordinator,
speakers, sensors, bulbs, motors and the Zigbee network itself all move; only
the home-specific plan and a few settings change.

## What's portable and what isn't

| Moves as-is | Changes per home |
|---|---|
| Server, Docker stack, Home Assistant config | Wi-Fi/network settings on the server, router fixed IPs |
| The kitchen and door screens | The rooms and lights listed in `homeassistant/dashboards/` |
| Zigbee network: devices stay paired (the network keys live in the backup) | Area assignments (which device is in which room) |
| Jarvis persona, memory, routines | `docs/homes/<home>/` plan, rooms and budget |
| Generic packages (they target device types, not names) | `packages/apartment.yaml`-style home-specific automations, `heat_watch.yaml` if heating differs |
| Controller Wake board | Its Wi-Fi (set over USB) and the PC's IP address on its page |
| Backups, Proton setup | Entities marked `# EDIT` that refer to home-specific devices |

## Before the move

1. Check the last backup succeeded; run one manually and keep a copy off the server.
2. Put back any original parts from the labelled box (bulbs, thermostat, etc.).
3. Take down devices room by room; label each with the room it was in.
4. Note what you'd do differently, for the new home's plan.

## After the move

1. Server on the new network: update `/etc/netplan/60-wifi.yaml` (or plug in
   the Ethernet adapter), set fixed IPs for the server and the coordinator in
   the new router, update the coordinator address in `.env`.
2. Start the stack; Zigbee devices rejoin on their own as they get power
   (mains-powered ones first, then battery ones; give it an hour).
3. Create `docs/homes/<new-home>/` and plan the rooms, with Claude, the same
   way as before. Reassign devices to their new Areas.
4. Review home-specific packages; retire or adapt them.
5. Tailscale, phones and Steam Frame need nothing: the addresses don't change.
