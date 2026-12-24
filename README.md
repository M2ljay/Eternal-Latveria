# Latveria

A home assistant with Claude as the brain: smart-home control, voice around the
house and on both phones, calendar, and daily routines.

```
 Z Fold 8 / iPhone Air / Steam Frame   Voice speakers   Claude Desktop (MCP)
         \                          |                        /
          \                         v                       /
           +------------->  Home Assistant  <--------------+
                       (on the RomM box, Docker)
                          |        |        \
                 Claude API     Zigbee2MQTT   Google Calendar / Proton Bridge
             (home + writer      (SLZB-MR1:
                                         Zigbee + Thread)
                agents)             |
                              lights, plugs, sensors, locks
```

**Why this shape:** Home Assistant is always on and runs everything locally, so
lights and alerts keep working if the internet drops. Claude handles anything
that needs understanding: voice requests, your schedule, writing the morning
brief. Security actions (unlock, garage, alarm) always need a tap on your phone.

## What's here

| Path | What |
|---|---|
| `docker-compose.yml` | Home Assistant, MQTT, Zigbee2MQTT, Matter, optional Proton Bridge |
| `homeassistant/packages/` | Routines, assistant tools, security rules, phone/calendar settings |
| `assistant/` | Instructions for the two Home Assistant Claude agents, the account persona and the claude.ai "Jarvis" Project |
| `docs/homes/` | One folder per home ("Latveria Mark I" = `apartment-1`); start with `apartment-1/summary.md` (totals, buying order) |
| `docs/dashboard.md` | The Jarvis HUD dashboard: mockup link, boards, look |
| `docs/controller-wake.md` | Turning on a game controller wakes the PC and the TV |
| `docs/platforms.md` | Using the house from iOS, Android, Windows, Linux, macOS, SteamOS |
| `docs/core-hub.md` | Core's Jarvis hub on the TV: the Core label, and the phone confirm for locks, the garage and the alarm |
| `docs/core-anywhere.md` | Asking Core from anywhere: Jarvis opens games, pauses, sets the volume and searches on the TV |
| `docs/handoff.md` | Where things stand right now and what's next |
| `docs/backlog.md` | Open questions and ideas not yet decided |
| `docs/decisions.md` | Why things are the way they are |
| `docs/moving.md` | Taking the whole setup to a new home |
| `docs/thread.md` | Turning on Thread/Matter devices when the first one arrives |
| `docs/screens.md` | The kitchen iPad and the door tablet: setup, and what each tap does |
| `docs/shopping-list.md` | What to buy, core first |
| `docs/setup.md` | Phase-by-phase setup |
| `docs/backups.md` | Nightly backups of RomM and Home Assistant to Proton Drive |
| `docs/server.md` | The Minisforum V3 server: prep, Wi-Fi, remote access, backups |
| `scripts/check-host.sh` | Checks whether a machine can run this |
| `scripts/rename-home.sh` | Renames the server folder and all that points at it; checks first, and can go back |

## Jarvis

Wake word "Hey Jarvis", a British voice, and a composed butler personality with
dry wit (all in `assistant/`). Beyond answering, it:

- **Speaks first**: welcomes you home with what's coming up and anything left
  open; gives a spoken heads-up before events and offers to help.
- **Knows the room**: talks only where someone is (motion/presence per room).
- **Follows up**: after a heads-up it listens for your answer, no wake word needed.
- **Remembers**: "Jarvis, remember I like the bedroom at 19 degrees." Stored
  in a to-do list you can read and edit.
- **Follows your sleep, not a clock**: "Goodnight" starts sleep mode (silence, dark,
  blinds closed); "Good morning" ends it with the brief. Built for a ~4am bedtime.

## What it does once set up

- "Turn the living room down to 30%", "Is the back door shut?", "What's on my
  calendar tomorrow?", "Goodnight". Spoken to a speaker or your phone.
- Morning brief on both phones: today's events, weather, one practical note.
- 15-minute reminder before each calendar event.
- Everyone leaves: lights off, alert if anything is open or unlocked, one-tap "lock all".
- Door left open 10 minutes: alert.
- Optional: alerts for mail from important senders in Proton.
- Car: a low-charge reminder, a warm cabin before work, and lights on when it
  gets home after dark (`packages/car.yaml`).
- Logs cold spells (heat is building-controlled) as evidence for the landlord.
- Watches the server: RomM down, disks nearly full, CPU running hot.
- Nightly backups of RomM and Home Assistant to Proton Drive, with an alert if one fails.

## Limits

- Claude can't make or take phone calls.
- Locks, garage and alarm are never controlled by voice alone, by design.
- The Claude API is billed per use, separate from a Claude.ai subscription.
