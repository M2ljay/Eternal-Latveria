# Living room and dining

Open plan with the kitchen, about 25'x18'. LG C9 OLED (55") on a pole stand, the
main gaming PC (Windows, Steam Big Picture, AMD RX 9070 XT) connected to it, Quest 3, the AT&T
gateway on the TV stand (the server will sit beside it). Frigidaire
through-the-wall AC. Two sets of floor-length vertical blinds with bead chains:
the large side window and the patio door. A flush ceiling light over the
dining area (which becomes Angel's office: see `angel-office.md`); the switch
by the TV controls a wall outlet. A cat is coming soon: **a grey cat**, which is why the rug colours were chosen with
fur visibility in mind.

**Status:** planned. Sound system: open system, staged, low priority (no
budget set yet). Litter box: utility closet (see entry.md).
The dining light's switch is on the wall opposite the windows, right of the TV.

## Décor

### Furniture (confirmed)

- **Couch:** Cushie, light green, 98.5" wide.
- **Recliner:** brown.
- **Bean bags:** purple One Piece Devil Fruit (lithic.home), confirmed; an
  orange one is optional.
- **TV stand:** black glass, 3-tier, with curved wooden side legs, to be
  vinyl-wrapped matte **plum (left)** and **sage (right)**. Order swatches.

### Coffee table

- Proposed: walnut stain (repeats the recliner's brown); black is still
  acceptable. Undecided.
- **LEGO bed under the glass:** a base of Sand Green flat tiles/plates (Black
  or Dark Blue if the table stays black); a shooting star in tiles: White head,
  tail fading Medium Lavender to Dark Purple; a scatter of 1x1 round tiles
  (Medium Lavender, Dark Purple, White). Prefer flat tiles: flush, nothing to
  trap dust or cat hair. Optional One Piece easter egg. Source through LEGO
  Pick a Brick or BrickLink.

### One Piece theme

Devil Fruit bean bags (purple confirmed); custom wanted posters of Vonn and
Angel (on the purple wall, see `angel-office.md`); an optional One Piece
easter egg in the coffee table's LEGO bed.

### Rug

- **Addison Rugs "Mayfield" washable zebra print, Beige, 9x12** (Overstock
  item #46103699); check the pattern and model are the zebra when choosing the
  size. Expect ~$350-400. At 9x12 it likely needs a commercial washer.
- A thin non-slip pad underneath; keep the total height under 2 cm for the
  robot vacuum and VR.
- Beige shows grey cat fur a little more: a daily robot-vacuum pass over the
  rug while you're out.
- (A custom "Shooting Star Rug" concept exists on a design canvas; shelved.)

### Walls and accents

- **Dusty violet wall:** the dining-facing side of the TV partition (wrapping
  from the TV-wall corner) and the wall around the kitchen doorway. Stop the
  paint at the partition's outside corner; it meets the checker wall at an
  inside corner with a crisp line. Test swatches at night. **Lease check
  before painting.**
- All other walls stay white; the TV face stays white.
- **Accents:** matte black or walnut (lamp bases, frames, hardware); cream
  throws and cushions. **No gold** (Angel). The Iron Man helmet collectible:
  confirm with Angel whether it's exempt.
- **WLED idle scenes** lavender and amber; **teal is reserved for Jarvis**.

### Transition zone (meals)

- A **counter-height table with 2-3 stools** between the living and dining
  areas (walnut or matte black; stools tuck under; keep the walkway clear).
- **Pattern budget for the open space:** the zebra rug and the checker wall
  only; keep every other textile solid.

## Network (the gateway is right here)

The server, the SLZB-MR1, the TV and the PC all sit next to the gateway, so
everything important can be wired:

| Gateway port | Device |
|---|---|
| 1 | Server (USB-C Ethernet adapter) |
| 2 | SLZB-MR1 coordinator (powered by USB-C; the gateway has no PoE) |
| 3 | LG C9 (wired makes "TV on" over the network reliable) |
| 4 | Gaming PC (wired makes wake-on-LAN work) |

That fills all four ports. Add an **8-port gigabit switch** (~$25) so the sound
system and future devices have room.

**The gateway:** AT&T BGW320-505, Wi-Fi 6 (2.4 and 5 GHz, no 6 GHz), fibre
straight in through its SFP port (no separate ONT). Port 1 is 5 Gb; ports 2-4
are 1 Gb. It stays the router whatever happens to Wi-Fi later (see the
backlog's network upgrade).

**The green RJ45 wall jack by the gateway** is plugged into a gateway LAN port.
There's no matching jack anywhere in the apartment, so it most likely runs to
the building's telecom closet. Leave it as it is.

## TV and PC

- **LG C9:** Home Assistant's LG webOS integration controls it locally: power,
  volume, inputs, apps. Turn on "Mobile TV On" in the TV's settings so it can be
  switched on over the network.
- **Gaming PC (RX 9070 XT):** also the streaming host for the bedroom (Flow
  Z13 and Odin 2 Portal via Sunshine/Moonlight) and for the Steam Frame, one
  stream at a time.
- **Steam Frame streaming** goes through the Frame's own Wi-Fi 6E USB adapter
  plugged into the gaming PC, not the home Wi-Fi. Place the adapter (on a USB
  extension if needed) with a clear line of sight to the play area.
- **Gaming PC:** HASS.Agent (Windows) for status and commands; wake-on-LAN
  (enable in BIOS and the network adapter) so Jarvis can start it.
## Watching: Stremio on the PC, easy for everyone

All streaming is Stremio on the Windows PC, behind the Playhub frontend in
Steam Big Picture. Goal: anyone in the house (Angel, guests) can use it
without a keyboard. Several ways in, all working at once:

| Remote | Who it's for | How |
|---|---|---|
| **Air-mouse remote** with a USB receiver (D-pad, OK, back, volume, voice mic; e.g. WeChip/Rii models, ~$20) | Everyone | Plugs into the PC and acts as keyboard and mouse: D-pad and OK navigate Playhub and Stremio, point-and-click when needed. No setup, no batteries-and-pairing fuss. |
| Game controller (already there) | You | Big Picture and Playhub are built for it |
| **Phone remote** in Home Assistant | Anyone with the app, any OS (and the Steam Frame) | A remote card on the dashboard sending keys, play/pause and volume to the PC through HASS.Agent |
| **Voice** | Everyone | "Jarvis, pause", "volume down", "open Stremio", "turn everything off" through HASS.Agent commands and the PC's media controls |
| A Zigbee knob or button by the couch (optional) | Everyone | Turn for volume, press to pause |

The LG Magic Remote can't drive the PC directly: graphics cards don't support
HDMI-CEC, the TV-remote protocol. The air mouse is the simple answer to that.

- **Controller wake:** turning on a pad wakes the PC and the TV (`docs/controller-wake.md`).
- **"Jarvis, gaming time"** (`script.gaming_time` does the first two today): PC wakes, TV on and switched to the PC's input,
  lights to the gaming scene, AC to your gaming temperature, blinds tilt
  against glare. "Movie time" does the same for the TV's own apps.

## The TV stand

Top shelf, left to right (keep the centre low: the TV's remote sensor is
there):

| Position | What |
|---|---|
| Left end, tucked behind | SLZB-MR1 coordinator (0.5-1 m from the gateway and TV) |
| Left | Figures |
| Left of centre | Iron Man helmet "bucket" holding the Quest 3 |
| Centre | Steam Controller on a Spigen puck dock, with the LEGO 76223 Nano Gauntlet beside it |
| Right of centre | Marvel Legends Doctor Doom helmet holding the Steam Frame, its controllers flanking Doom |
| Middle shelf | 8-port switch beside the AT&T gateway |
| Floor, behind the stand (right side) | APC BE600M1 UPS: gateway, coordinator and switch on its battery outlets |

- **Steam Frame charging:** a right-angle USB-C cable from a 45 W+ USB-C PD
  charger, on a Zigbee energy-monitoring plug. When the charge draw drops,
  Jarvis announces "The Frame is fully charged" and cuts the plug, so it isn't
  held at full. The plug knows "charging" vs "full", not a percentage; for
  VR mode's battery check, a battery level from the Frame itself (go-hass-agent
  on SteamOS) is the candidate.
- **Frame controllers** run on AA batteries: use rechargeables.
- **VR mode trigger:** a Zigbee vibration sensor under Doom's base. Lifting the
  Frame off the helmet makes Jarvis offer VR mode.

## Lighting

Daylight from two big windows, but only one ceiling light (dining).

| Item | Role |
|---|---|
| Behind-TV light: WLED strip on an ESP32 controller, with **HyperHDR** on the gaming PC capturing the screen | About 3.5 m for the 55" C9 (a 5 m reel cut to fit, ~210 LEDs at 60/m). Follows the picture for everything from the PC; music-reactive (LedFx) once the sound system exists. The same controller also drives strips along the shelf back edges and **Doctor Doom's green eyes**, each its own segment. |
| **Infinity Gauntlet stones:** SMLIGHT SLWF-03 (pre-flashed WLED, screw terminals, USB-C power) with Pimoroni flexible LED wire cut into 6 pieces | One WLED segment per stone, so each stone is its own light. No soldering. |
| 2 floor lamps (one by the couch, one corner uplight) with Hue colour bulbs | Main evening light for the living area |
| Hue colour bulb in the dining ceiling fixture + Lutron Aurora on its switch | Now the light for Angel's office (see `angel-office.md`); always powered, dimmable from the wall |
| Lamp in the switched outlet by the TV, Hue bulb, Aurora or a guard on that switch | So the outlet switch can't cut power to a smart bulb |

The behind-TV sync covers the PC (the only source). The TV's own apps (Netflix
etc.) wouldn't sync; if that matters, a Hue Sync Box + Hue Bridge is the
add-on later.

## Windows and climate

- Bead-chain motors on both vertical blinds (chains confirmed). Tilt against
  glare on the OLED during the day, closed at goodnight.
- Frigidaire AC through a Broadlink RM4 Mini IR blaster (one-way control; the
  Apollo AIR-1 in this room gives the real temperature). Pre-cool before you
  get home; off when everyone leaves.
- Contact sensor on the patio door, and on the large window.

## Ground floor: security and privacy

The apartment is on the ground floor with a patio, so the doors and windows
can be reached from outside and passers-by can see in after dark.

- **Contact sensors on every door and window** (both living-room windows, the
  patio door, the bedroom window, the entry door). A cat can't open them, so
  they never false-alarm.
- **Asleep or away:** if any door or window opens, Jarvis says so out loud
  (when someone's home) and both phones get an urgent alert with a "turn all
  lights on" button. Guest mode pauses it. (`packages/openings_watch.yaml`)
- **No-drill patio door security bar** (~$25), the cheapest real upgrade for a
  sliding door. A vibration sensor on the glass can add warning of someone
  forcing it.
- **Privacy:** blinds tilt closed 15 minutes after sunset; and when nobody's
  home in the evening, living-room lights come on for a few hours so it looks
  lived-in.
- **Cat:** the existing "door left open 10 minutes" alert covers the patio
  door. Keep the patio screen closed; ground-floor cats do get out.
- **Arriving home** never triggers the alarm: when the house looks empty, it
  waits 90 seconds for a phone to report home first. If Angel is staying
  without the app, Guest mode stops her movements raising alerts.
- Camera (optional): indoors, facing the patio door from inside your own
  space. An outdoor camera on the patio needs the landlord's OK.

## Cat (arriving soon)

| Item | Role |
|---|---|
| Feeder and fountain | At the feeding station next to the kitchen bin (see kitchen.md) |
| Litter box: vibration sensor on it + AIR-1 nearby | Logs visits, reminds you to scoop after a set number, flags odour (VOC). Self-cleaning boxes are mostly cloud-only, so not the default. |
| Litter location | **Bathroom:** has an exhaust fan and easy-clean floors, but it's small and next to the washer/dryer, whose noise and vibration can put a cat off. **Front closet:** quieter and out of sight; needs the door held ajar (a no-drill door stop or latch strap) and a small purifier, since closets don't ventilate. The sensors work the same in either. |
| Purifier near the litter box: IKEA STARKVIND (Zigbee) | Second purifier for this big space; auto mode follows PM2.5 |
| Optional indoor camera with local RTSP (e.g. Reolink) | Check on the cat from any device; never pointed outside your own space |
| Presence sensors mounted high; motion-based night lights dim | So the cat doesn't trigger "someone's home" or bright lights |

Robot vacuum constraints: rugs low pile, no loop pile, total height with the
pad under ~2 cm; a daily pass over the rug while you're out. The new Mayfield
rug (~0.39") qualifies. Dock location to be decided.

## Sound system

Goal: start in the living room, expand to every room for as long as this
setup lives, controllable from every OS.

**Chosen: an open system around Music Assistant.** Low priority and staged;
no budget set yet. The Music Assistant server is already in the Docker stack
(`--profile music`), ready when the first speaker arrives.
- **Music Assistant** (free, runs in Docker on the server) is the brain: it
  plays Spotify, Apple Music, YouTube Music, Tidal, Qobuz, local files and a
  future Navidrome library to any mix of speakers, groups rooms, and lets music
  follow you from room to room using the presence sensors. Controlled from Home
  Assistant on every OS, and by voice.
- **Living room:** an AV receiver with eARC from the C9 (e.g. Denon AVR-X1800H
  or X2800H: Dolby Atmos, room correction, AirPlay 2, local Home Assistant
  integration). Start with a pair of bookshelf speakers (2.0), then add a
  centre, subwoofer, surrounds and Atmos speakers over time. On stands, no wall
  mounting.
- **Other rooms later:** WiiM streamers/amps (AirPlay 2, Chromecast, Spotify
  Connect, local integration) with speakers of your choice; the bedroom can
  start with the Voice PE's audio output into powered speakers.
- Why: mix any brands, upgrade one piece at a time, nothing cloud-dependent,
  hi-fi quality, and it moves with you.

**Music services: YouTube Music (mainly) and Apple Music.** Music Assistant has
providers for both, so playlists and libraries from each play on any speaker.
Two ways in besides Music Assistant, so music always works even if a provider
needs attention:
- **AirPlay 2** from the iPhone Air or a Mac to any speaker (Roam 2, receiver, WiiM).
- **Google Cast** from the YouTube Music app on the Z Fold, which is why
  speakers for other rooms should support **both AirPlay 2 and Google Cast**
  (WiiM devices do). The Roam 2 doesn't do Cast, but YouTube Music and Apple
  Music both work in the Sonos app as a fallback.
- YouTube doesn't offer an official API for third-party players, so Music
  Assistant's YouTube Music provider occasionally needs re-authenticating
  after YouTube changes something; Apple Music's is steadier.

Not chosen: Sonos (single brand, higher cost per room).

### Bass that respects the neighbours and survives every move

- **One sealed subwoofer** (10-12", app-based EQ; SVS SB-1000 Pro / SB-2000 Pro
  class). Sealed subs give tight bass that carries less through floors and walls
  than ported ones, and suit small rooms.
- **On an isolation platform or feet.** On the ground floor there's no unit
  below, and a slab floor carries bass less, so this mainly protects the
  neighbours beside and above.
- **Never replaced, only added to:** in a bigger home, add a second identical
  sub. Two subs give smoother bass than one bigger one, so this purchase stays
  useful in every home.
- **Quiet automatically:** the receiver's room correction and dynamic
  volume/night mode, which Home Assistant can switch on during sleep mode and
  late evenings.

## Shopping list

Local control throughout (Zigbee via the SLZB-MR1, or local Wi-Fi). Rough US
prices. Sound system listed separately (staged, low priority, not in the total).

| # | Qty | Device | Role | ~Price |
|---|---|---|---|---|
| **Network** |||||
| 1 | 1 | 8-port gigabit switch (TP-Link TL-SG108 / Netgear GS308) + short Ethernet cables | Wired server, coordinator, TV, PC, future receiver | $40 |
| **Voice, presence, controls** |||||
| 2 | 1 | Home Assistant Voice Preview Edition | Jarvis for the living/dining area | $59 |
| 3 | 1 | Aqara FP2 presence sensor (zones: couch, dining, PC/TV) | Who's where in the big room; mount high (cat) | $80 |
| 4 | 1 | Philips Hue Tap Dial switch (Zigbee) | By the couch: dial = volume, 4 buttons = scenes / pause / all off | $50 |
| 5 | 1 | Air-mouse remote with USB receiver (WeChip/Rii) | Anyone can run Playhub and Stremio | $20 |
| **Lighting** |||||
| 6 | 1 | ESP32 WLED controller + 5 m addressable strip (60/m, ~3.5 m behind the TV) + shelf strips + LEDs for Doom's eyes | Picture-synced light, shelf glow, Doom's eyes | $65 |
| 6a | 1 | SMLIGHT SLWF-03 + Pimoroni 5 m flexible LED wire | Infinity Gauntlet stones, one segment each | ~$45 (to confirm) |
| 6b | 1 | 45 W+ USB-C PD charger + right-angle USB-C cable + Zigbee energy-monitoring plug | Steam Frame charging: announce full, cut at full | $50 |
| 6c | 1 | Aqara vibration sensor | Under Doom's base: Frame lifted = offer VR mode | $20 |
| 7 | 2 | Floor lamps: one by the couch (in the switched outlet), one corner uplight | Evening light for the living area | $90 |
| 8 | 4 | Philips Hue White and Color Ambiance bulbs | 2 floor lamps + dining fixture (check how many bulbs it takes) | $140 |
| 9 | 2 | Lutron Aurora | Dining-light switch and the switched-outlet switch: always powered, dimmable | $80 |
| **Windows and security** |||||
| 10 | 2 | Zigbee bead-chain blind motors | Large window and patio door blinds (glare, sunset privacy) | $90 |
| 11 | 3 | Aqara door/window sensors | Patio door, large window, entry door | $45 |
| 12 | 1 | Aqara vibration sensor | On the patio door glass: forced-entry warning | $20 |
| 13 | 1 | No-drill patio door security bar | Physical security for the slider | $25 |
| **Climate and air** |||||
| 14 | 1 | Broadlink RM4 Mini | Controls the Frigidaire AC by IR | $25 |
| 15 | 1 | Apollo AIR-1 | CO2, PM2.5, VOC, temperature for the room; drives the purifier | $100 |
| 16 | 1 | IKEA STARKVIND purifier (Zigbee) | Living/dining air, placed near Angel's corner (craft dust, cat dander; a second one goes by the litter box) | $230 |
| **Cat** (the feeder and fountain are in the kitchen list: the station is by the kitchen bin) |||||
| 17 | 1 | Indoor camera with local RTSP (Reolink E1 Pro), optional | Check on the cat from any device; covers the patio door too | $50 |
| | | | **Total** | **~$1,325** |

**Budget version (~$1,065):** Innr bulbs, light-switch guards instead of the
Auroras, Apollo AIR-1 swapped for an IKEA VINDSTYRKA, no vibration sensor or
camera.

**Buying order:** network switch and voice/presence first (with the core
hardware), then security (sensors, bar), then lighting and blinds, then air.

### Sound system, stage one (later; not in the total)

| Device | ~Price |
|---|---|
| Denon AVR-X1800H or X2800H receiver (eARC from the C9, Atmos, room correction, AirPlay 2, local HA integration) | $700-1,000 |
| Pair of bookshelf speakers on stands (KEF, ELAC, Polk Reserve class) | $400-800 |
| Sealed subwoofer (SVS SB-1000 Pro / SB-2000 Pro class) + isolation feet | $650-1,000 |
| Later: centre, surrounds, Atmos speakers; WiiM streamers for other rooms | as you go |
