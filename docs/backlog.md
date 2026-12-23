# Backlog

Open questions and ideas not yet decided. Move items into a plan (and
`decisions.md`) once agreed; delete them once done.

## Done

- Server battery capped at 80% in the BIOS.
- Gaming PC is wired, and Wake-on-LAN works for it and the LG C9 (2026-12-21).
- Server setup, steps 1-7: the software stack is running on serverv3.
- Answered: LG C9 is 55"; Angel will use the Home Assistant app (iPhone);
  the kitchen pendant takes a Hue bulb; the Litter-Robot fits the utility
  closet; all blind chains are identical; no important email senders for now;
  UPS questions (fibre built into the gateway, switch and coordinator sit
  with the gateway).

## To do

| Item | Notes |
|---|---|
| Latveria logo | Design with Gemini for the Eternal family; original centrepiece (no Doom mask) |
| Prune remote backups | About 2 GB a year in Proton Drive; not urgent |
| Restore test | Unpack a backup into /tmp and check saves and config are there |
| Bluetooth scanning in Docker | Get Home Assistant's Bluetooth working in the container. The missing `cap_add` permissions are now in `docker-compose.yml`; recreate the container, then check the Bluetooth integration |
| Controller wake | Waiting for an original ESP32 board; steps in `docs/controller-wake.md` |
| Leftover keyring processes | Check the headless keyring doesn't leave processes running after each backup |
| Measure the dining area | Wall to wall, with the kitchen doorway and patio door positions, for a layout sketch: Angel's office, the screen, the high-top table |
| Order samples | Purple paint swatches; checker wallpaper sample; TV-leg vinyl swatches (plum, sage) |
| Measure the coffee table's glass bed | LEGO plate/tile counts and the star layout |
| Buy | Mayfield zebra Beige 9x12 + thin pad; Zigbee button (Recording mode); temperature sensor + fan plug (Angel's office); WiiM Amp; ELAC DB63; USB-to-optical converter; Japanese folding screen; neon sign |
| Tests | Ring light comes back on after a power cut; A/V sync in fast games through the optical path; the WiiM input-restore script |
| Build | Recording mode, Office sleep, Dinner time, the "Jarvis speaks" WiiM script |
| HASS.Agent MediaPlayer under Docker | If its TTS is silent, set the agent's Home Assistant address to 192.168.1.109 rather than the container IP |
| Optional: bedroom subwoofer | On the WiiM Amp's sub out |
| Repo: working `upload()` and keyring steps | Copy from serverv3 into `scripts/backup.conf.example` and `docs/backups.md` |

## Open questions

| Question | Needed for |
|---|---|
| Lease rules for a smart lock and an indoor camera | Entry lock, living-room camera |
| Work hours for leave-by reminders: a Work calendar, or a fixed schedule? | "Leave by" with traffic |
| Bedroom: window recess depth (curtain rod inside, or brackets above)? | Blackout curtain |
| Bedroom: closet dome's bulb base | Closet bulb |
| Bedroom cooling with the door closed: the living-room AC's air no longer reaches the bedroom, so the fan alone circulates warm air. A bedroom AC is ruled out (window off-limits). What should cool it? | Bedroom comfort; `bedroom_precool` still assumes the doorway-fan setup |
| Does Angel use the bedroom TV? | Replacing it with the swivelling desk OLED |
| Is there a coax jack near the living-room TV stand? | MoCA, if the streaming test struggles |
| Should anime (One Piece, Naruto, Hunter x Hunter) join the décor themes? | Themed ideas |
| Lease: painting permission (purple wall), a ceiling-track screen, camera rules | Living room, Angel's office |
| Calendars: Angel wants a shared household calendar on the kitchen tablet plus her own content calendar in her office. Platform (Google or iCloud)? | Dashboards |
| Walnut or black coffee table? Keep or drop the orange bean bag? | Living room |
| Is the Iron Man helmet exempt from the no-gold rule? (ask Angel) | Living room décor |

## Ideas

| Idea | Notes |
|---|---|
| **Jarvis HUD dashboard** | Mockup done; details in `docs/dashboard.md`. Next: build the Home Assistant theme and cards. |
| **On Air mode** (Vonn streaming; was "Live mode") | HASS.Agent detects OBS live: bedroom announcements become silent phone notifications, DND on, the doorbell chime muted in the bedroom, shelf WLED and the headboard strip red as the on-air light; everything reverts when the stream ends |
| **"Jarvis, bedroom gaming"** | Wake the gaming PC (WoL), living-room TV stays off, bedroom OLED to the right input, glow strip to gaming colours; the PC goes back to sleep afterwards |
| **Core tells the house it's going to sleep** | Core already has a Home Assistant bridge. If it reported "PC going to sleep" and "PC awake", controller wake could use that instead of pinging the PC. |
| **Network upgrade** (only if the streaming test struggles) | Ubiquiti UniFi: two Wi-Fi 7 APs (living room + bedroom), controller self-hosted on the V3 in Docker, PoE injector/switch, bedroom AP over MoCA (wireless mesh as fallback). Gateway Wi-Fi off; the BGW320 stays the router. Separate IoT network. APs' 2.4 GHz on channel 1 or 6 (Zigbee is on 25). Cheaper alternative: one standalone Wi-Fi 7 AP in the bedroom on MoCA. |
| **Gateway security** | Change the BGW320's default Wi-Fi password and admin access code (both printed on its label). Never store them in the repo. |
| **"Jarvis, snap"** | A goodnight sequence themed on the Gauntlet: the stones light in turn, then the lights fade out room by room |
| **Gauntlet stones as a status light** | Each stone a status: backup result, alerts, power, etc. |
| **Doom's eyes for away / night mode** | Eyes glow when the house is in secured mode |
| **Shelf night-light** | Presence-triggered low glow from the shelf strips at night |
| **WLED config + snap script** | Once the parts arrive: segments, presets, the snap sequence |
| **VR mode: Frame battery check** | The charging plug shows charging vs full; an actual battery percentage needs an agent on the Frame itself (go-hass-agent on SteamOS is the candidate). VR mode then warns if it's low. |
| **Jarvis HUD dashboard** | A custom Home Assistant dashboard styled as a heads-up display, for the kitchen tablet, phones and the Steam Frame. |
| **VR mode** | "Jarvis, VR mode": lights to a dim glow, robot vacuum held, notifications only for emergencies, AC to a cooler setting (VR gets warm). |
| **Duck media for phone calls** | The Z Fold's Home Assistant app reports call state: pause the TV and lower music when a call comes in. (iPhones don't report this.) |
| **Energy dashboard** | The energy-monitoring plugs plus the AC: see what the electric bill is made of. |
| **Storage** | `/mnt/storage` is nearly full; Jellyfin, Navidrome and a music library will need a second drive. The ROM library isn't backed up (rebuildable, but slow). |
| **Guest mode extras** | A guest dashboard and the guest Wi-Fi details on the kitchen tablet. |
| **Claude continuity** | Turn on memory in claude.ai, or a Claude Project with this repo's key files, so ordinary chats know the setup too. |
