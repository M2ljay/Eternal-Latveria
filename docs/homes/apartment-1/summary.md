# Mark I (apartment 1): summary and buying order

Everything planned, room by room. Detailed plans in `rooms/`.

## Dashboard

The Jarvis HUD mockup (boards for the kitchen tablet, phone and Steam Frame)
is described in `docs/dashboard.md`; next step is building the Home Assistant
theme and cards.

## Totals

| Area | Full | Budget | Plan |
|---|---|---|---|
| Foundation (SLZB-MR1 coordinator, USB-C Ethernet adapter, APC BE600M1 UPS) | $166 | $166 | `docs/shopping-list.md` |
| Bedroom (incl. doorway fan, purifier; desk screens not included) | $1,190 | $950 | `rooms/bedroom.md` |
| Living room and dining (incl. network switch, purifier, camera, Frame charging, Gauntlet) | $1,325 | $1,065 | `rooms/living-room.md` |
| Kitchen (incl. cat feeding station, wall tablet) | $955 | $575 | `rooms/kitchen.md` |
| Bathroom and laundry (incl. shower music) | $650 | $615 | `rooms/bathroom.md` |
| Angel's office (dining area) | not yet costed | | `rooms/angel-office.md` |
| Entry and closets (incl. Litter-Robot 4) | $1,045 | $1,015 | `rooms/entry.md` |
| **Total** | **~$5,330** | **~$4,385** | |

Not included: the sound system's later stages (receiver, speakers, sub:
~$1,750-2,800 to start), an optional smart lock, houseplant sensors.

Running costs: Claude API about $3-5 a month (Haiku voice, Opus writer);
Proton Duo already paid; Tailscale, Home Assistant, Music Assistant and all
local voice software free.

## Buying order

Each phase works on its own. Spread it out however suits.

| Phase | What | ~Cost | Notes |
|---|---|---|---|
| **1. Foundation** | SLZB-MR1, USB-C Ethernet adapter, 8-port switch, living-room Voice PE, APC BE600M1 UPS | ~$266 | Brings Jarvis online; everything else plugs into this |
| **2. Shower music** | Sonos Roam 2, bathroom Voice PE, Music Assistant switched on | ~$240 | A must |
| **3. Bedroom** | Lighting, FP2, buttons, blackout curtain + motor, blind motor, AIR-1, purifier | ~$1,000 | Sleep and daily comfort |
| **4. Living room** | Lighting and TV sync, FP2, Tap Dial, air mouse, blinds, IR blaster, AIR-1, purifier | ~$900 | Evenings, gaming, films |
| **5. Kitchen and bathroom** | Lights, motion, appliance plugs, dishwasher sensor, fan Bot, toe-kick light | ~$550 | Everyday convenience |
| **6. Bedroom airflow** | Doorway floor fan + Zigbee plug (before summer) | ~$50 | No bedroom AC: the window is off-limits |
| **7. Extras** | Kitchen tablet, kitchen Voice PE, Cube, scale, SwitchBot coffee Bot, camera | ~$500 | When it's fun |
| **8. Sound system** | Receiver, bookshelf pair, sealed sub | ~$1,750+ | Staged |
| **9. Cat** | Litter-Robot 4, feeder, fountain kit, VINDSTYRKA, hallway STARKVIND, latch | ~$1,180 | Smart extras; the cat needs only ordinary bowls and a litter box on day one. Check houseplants against the ASPCA list before arrival regardless. |
| **10. Safety** | Leak sensors, door/window contacts, Zigbee smoke alarm, patio door bar, freezer probe, front-door vibration sensor | ~$350 | The landlord's smoke alarms cover the basics meanwhile; the ground-floor alerts and leak alarms start working once these arrive |

## Software, alongside phase 1 (free)

1. Server prep (`docs/server.md`): grow the disk, Bluetooth, clone to `/srv/latveria`.
2. Home Assistant up (`docs/setup.md`), Anthropic agents, local voice.
3. Backups (`docs/backups.md`), then the Proton Drive upload once `proton-drive --help` is shared.
4. Tailscale on the server, both phones and the Steam Frame.
5. Home Assistant app on both phones; HASS.Agent on the gaming PC and the Flow Z13.
