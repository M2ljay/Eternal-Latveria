# Decisions

Why the setup is the way it is. Newest first. Add an entry whenever a choice is
made that someone (or a future Claude session) might otherwise undo.

| Date | Decision | Why |
|---|---|---|
| 2026-12-21 | Writer agent moved from Opus 5.5 to Opus 5.6 (`claude-opus-5-6`); effort Low and no tools stay. The voice agent stays on Haiku 5.5 | User's choice: keep to the newest version within the same model family. Same price. Set in the Home Assistant UI, not in YAML. |
| 2026-12-10 | The home is named Latveria; Jarvis is the assistant that runs it, not the home's name (reverses the earlier plan to run everything under the Jarvis name and logo) | The home needed its own identity, separate from its steward. |
| 2026-12-21 | Controllers wake the gaming PC and the TV through Home Assistant and Wake-on-LAN, not through Windows | The PC's Bluetooth can't wake it (Windows greys the option out); the network can. |
| 2026-12-21 | One original ESP32 listens for every Bluetooth pad under the PC's own Bluetooth address, instead of a DualSense-only board plus a listener on the server | A pad that's paired to the PC calls the PC's address, and ordinary Bluetooth scans can miss that. The board also keeps working without the server's Bluetooth. |
| 2026-12-10 | Homes are "Latveria Mark I", "Latveria Mark II" and so on; this apartment is Latveria Mark I | Keeps the suit-mark numbering under the new name. |
| 2026-12-22 | Car automations (`packages/car.yaml`): no plug-in reminder, only a low-charge one; the warm-up stands down when the charge is low and stops if the car hasn't left | There's no charger at home, so heating uses the car's own battery. |
| 2026-12-22 | The car's thresholds and work schedule are helpers with no `initial:`, set in the UI: an exception to "Helper values are set in package YAML" | The repo is public and the schedule is private; without `initial:` the values survive restarts. |
| 2026-12-10 | Repository renamed from M2ljay/Aincrad to M2ljay/Eternal-Latveria; Aincrad is now only the VR branch of the Eternal family | Ends the overlap between the home and VR names. |
| 2026-12-23 | Core's TV shows only entities with the Core label. Locks, the garage and the alarm are confirmed only by a tap on a phone (script.core_phone_confirm); unlocking and opening go through request_unlock, never Core or voice | Vonn's yes to the Core 2.4.0 review (Jarvis Home tiles); security stays where it can be confirmed. |
| 2026-12-10 | Eternal family branches: Core, Aincrad (VR), Sunny, Netrunner, Jarvis and Latveria; Latveria and Jarvis are separate branches | Family hierarchy, recorded in the Core guide. |
| 2026-12-10 | The travel branch is Sunny (Eternal Sunny), renamed from Log Pose; it covers everything on the go, including the AYN Thor and AYN Portal handhelds, and keeps the Log Pose logo | Log Pose stays as its symbol and One Piece tie. |
| 2026-11-23 | Bathroom décor theme: Van Gogh x Samurai Champloo ("ukiyo-e meets brushstrokes meets beats"); device plan unchanged | User's choice. |
| 2026-11-23 | SAO naming in the UI: home = "Mark I" / "Town of Beginnings"; server = "CARDINAL"; VR session scene = "Link start" (ends with "LOG OUT") | Household theme for the HUD and scenes. |
| 2026-11-23 | Angel has a cat allergy (planning constraint): the bedroom door stays closed with a fan in the bedroom; washable rugs; HEPA filtration where useful | Keeps the bedroom as low-allergen as possible. |
| 2026-11-23 | Interior door sensors (bedroom, bathroom, fridge) carry the Home Assistant label "interior" and are excluded from security alerts, "left open" checks and status reports | A closed bedroom door with a contact sensor would otherwise raise the asleep/away alarm on every night-time trip. |
| 2026-11-23 | Feature walls: dusty violet (not pink-leaning mauve, not grey-mauve) on the dining-facing side of the TV partition and the kitchen-doorway wall; black-and-white checker (peel-and-stick) on the back wall of the dining area. All other walls stay white (current colour); the TV face stays white | Living-room palette. Lease check before painting. |
| 2026-11-23 | The dining area by the patio door becomes Angel's office / chill / crafting / content space. Meals move to a counter-height table with 2-3 stools in the transition between living and dining | Angel's space. |
| 2026-11-23 | A Japanese-style folding screen marks the start of Angel's office (freestanding, cat-proof panels) | Divides without fixing anything to the walls. |
| 2026-11-22 | Living-room palette: green leads (couch), brown/walnut anchors (recliner, table), purple accents (bean bag, wall, TV panel), cream softens, matte black frames (TV stand, hardware). No gold anywhere (Angel). Orange bean bag optional | Household palette. |
| 2026-11-22 | Living-room rug: Addison Rugs "Mayfield" washable zebra print (Overstock item #46103699), Beige, 9x12. Tonal, low (~0.39"), robot-vacuum and VR friendly | Supersedes all earlier rug shortlists; the custom shooting-star rug is shelved. |
| 2026-11-22 | TV stand: keep the black glass stand; vinyl-wrap the curved wooden side legs plum (left) and sage (right), matte | Supersedes the Switch red/blue and plum/gold ideas. |
| 2026-11-22 | Bedroom desk audio: WiiM Amp (standard, not Pro: the Amp Pro lacks AirPlay) + ELAC Debut 3.0 DB63 passive speakers | Jarvis must speak in the bedroom with the Z13 off (official local WiiM integration); AirPlay 2 for iOS. Supersedes the Edifier M60 / KEF LSX II LT recommendations. |
| 2026-11-22 | Bedroom desk speakers are 2.0; neighbours only a minor consideration (sub optional later) | |
| 2026-11-22 | Homes are named as suit marks: apartment 1 = "Mark I", the next home = "Mark II" | Household naming. |
| 2026-11-22 | Bedroom: no separate TV. Main desk screen: LG 42" OLED TV on a heavy-duty clamp arm, swivels toward the bed; side: Sceptre 24" vertical on its own arm for chat. 120 Hz everywhere | The desk is used more than a bedroom TV; the OLED doubles as one (LG webOS integration). Static content kept off the OLED. 32" main as fallback if 42" is too close. |
| 2026-11-22 | Flow Z13 cabling: 240 W charger, HDMI 2.1 to the OLED, USB4 to the Anker A83C3 dock, USB4 to the Sceptre via USB-C to DP | No dock upgrade needed. |
| 2026-11-22 | Heavy games streamed from the living-room PC (RX 9070 XT) with Sunshine + Moonlight to the Flow and the Odin 2 Portal; Steam Link as the simpler option | One stream at a time (bedroom or Steam Frame). |
| 2026-11-22 | Bedroom network: test Wi-Fi first; if it struggles, MoCA 2.5 over the bedroom coax (Wi-Fi 7 AP + Flow dock); flat Ethernet as fallback | Cheapest path that only spends money if the test fails. |
| 2026-11-22 | Steam Frame streams through its own Wi-Fi 6E adapter on the gaming PC, not the home Wi-Fi | The BGW320 has no 6 GHz; keeps VR traffic off the home network. |
| 2026-11-22 | Closet: white smart bulb in the ceiling dome on a motion sensor; Spider-Man accent from a short WLED strip under the top shelf (red/blue on entry, then soft glow or off) | Replaces the colour-bulb approach: proper working light plus a separate accent. |
| 2026-11-22 | Bedroom furniture is temporary: furniture-mounted lights use removable mounts; replacements must allow robot-vacuum clearance (or close to the floor), rear cable space, and open backs | Planned replacement. |
| 2026-12-23 | Kitchen display: the spare iPad (10th generation) in the Home Assistant app's kiosk mode, with Voice Satellite so Jarvis can listen and talk there. Replaces the Samsung Galaxy Tab A11+ (2026-11-22) | It's already here, and it may also stand in for the kitchen's Voice PE. |
| 2026-12-23 | A second small tablet on the wall by the front door shows the schedule and reminders. Visitors see only the time and weather: hidden by a tap, by guest mode, whenever the front door is open, and whenever Home Assistant isn't sure | That wall is the first thing a visitor sees. |
| 2026-12-23 | No locks, garage or alarm on the kitchen or door screen, even as a shortcut to the phone confirmation (`docs/screens.md`) | Anyone standing there can touch them. |
| 2026-12-23 | Both screens are one hand-written card file (`www/latveria-screens.js`) with no add-on cards | Nothing to install or keep updated, and both share one look. |
| 2026-11-22 | UPS: one APC BE600M1 on the floor behind the TV stand, right side. Battery outlets: AT&T gateway (fibre built in, no separate ONT), SLZB-MR1, 8-port switch | Keeps the network, Zigbee and Jarvis's link up through short cuts. The V3's charger stays on a wall outlet: its ACAD status is the power-cut signal. |
| 2026-11-22 | Placement: coordinator on the TV stand's top shelf, left end (0.5-1 m from gateway and TV); switch beside the gateway on the middle shelf | Short cables; the coordinator kept a little away from the TV and gateway for a clean Zigbee signal. |
| 2026-11-22 | Bedroom cooling: no portable AC (window off-limits). A floor fan in the bedroom doorway on a Zigbee plug carries the living-room AC's air; no automated heating | Replaces the earlier portable-AC decision. |
| 2026-11-22 | Commute by car to work; leave-by reminders with a 5-minute buffer from Waze travel time; work address added by Vonn as a Zone | Work-hours source still open (backlog). |
| 2026-11-22 | Morning brief: weather, the Remember calendar, bills due within 3 days (Bills calendar, brief only), overnight report (backup, power cuts, anything open/unlocked once sensors exist) | User's choice. |
| 2026-11-22 | Walk-in closet: Spider-Man themed. Colour bulb: normal white light plus a brief red/blue accent on entry | Décor theme. |
| 2026-11-22 | Steam Frame: rests on the Doctor Doom helmet, charged through a 45 W+ PD charger on a Zigbee energy plug (announce full, cut at full; the plug sees charging vs full, not a percentage); a vibration sensor under Doom offers VR mode when it's lifted | Ties the Frame into Jarvis without new hardware on the Frame itself. |
| 2026-11-22 | Living-room WLED: one controller for the behind-TV strip (~3.5 m for the 55" C9), shelf back edges and Doom's eyes; Infinity Gauntlet stones on their own SMLIGHT SLWF-03 with Pimoroni LED wire, one segment per stone, no soldering | Themed lighting from two controllers. |
| 2026-11-22 | V3 battery capped at 80% in the BIOS | Linux has no charge threshold for this device. Check it again after any BIOS update or reset to defaults. |
| 2026-11-22 | Power-cut detection from the V3's charger (`/sys/class/power_supply/ACAD/online`); the V3 stays on a wall outlet, not the UPS | The charger going offline is the power-cut signal; on the UPS it would never drop. The V3's own battery carries it through outages. |
| 2026-11-22 | Server pulls the repo with a read-only deploy key (`~/.ssh/aincrad_deploy`) | The server can fetch updates but never push. |
| 2026-11-22 | Jarvis agent: Haiku 5.5, effort Low, web search on, web fetch and code execution off. Writer: Opus 5.5, effort Low, no tools | Fast, cheap voice replies with live answers; the writer only composes from data it's given. |
| 2026-11-22 | Jarvis uses only the Google calendar "Remember" (`calendar.remember`) | User's choice. |
| 2026-11-22 | Proton Drive CLI 0.9.0 with a headless keyring; password in `/etc/aincrad-keyring-pass` (root, 600); uploads to `/my-files/Backups/serverv3` | Lets the nightly backup upload from a systemd timer with no desktop session. |
| 2026-11-22 | Home Assistant reverse-proxy trust set in the UI (Settings > System > Network), not YAML | The YAML `http:` proxy options are deprecated since 2026.8. |
| 2026-11-22 | Helper values are set in package YAML, not the UI | `initial:` overrides UI changes at every restart. |
| 2026-11-21 | Self-cleaning litter box: Litter-Robot 4 | Best Home Assistant integration of any self-cleaning box (visits, drawer, faults, cat weight). Cloud exception: no self-cleaning box is local, and it keeps working offline. |
| 2026-11-21 | Buying order: comfort and entertainment first; cat and safety phases last | User's priority. |
| 2026-11-21 | Litter box in the utility closet (door held ajar, VINDSTYRKA inside, STARKVIND in the hallway) | Quieter than the bathroom (washer/dryer), keeps dust and odour away from the shower; away from the feeding station. Breaker panel kept clear. |
| 2026-11-21 | Patio left out of the plan (sitting space); only its door is secured | User's choice. |
| 2026-11-21 | Music: YouTube Music and Apple Music through Music Assistant; new speakers must support both AirPlay 2 and Google Cast | Household services. Cast lets the Fold's YouTube Music app play directly; AirPlay covers the iPhone and Macs; both are fallbacks if a Music Assistant provider needs attention. |
| 2026-11-21 | Shower music: Sonos Roam 2 in the bathroom, driven by Music Assistant; the bathroom is the sound system's first stage | Shower music is a must. Waterproof + Wi-Fi streaming is rare; the Roam 2 is the standout. A single wet-room exception to "no Sonos", not an ecosystem commitment. |
| 2026-11-21 | Ground floor: contact sensors on every door/window; alerts when asleep or away; blinds close after sunset | Reachable from outside and visible to passers-by. Contact sensors only, so the cat can't cause false alarms. |
| 2026-11-21 | Sound: open system around Music Assistant; receiver in the living room, WiiM elsewhere; staged, low priority | Expandable forever, mix-and-match brands, local, every OS. Sonos rejected for single-brand lock-in. |
| 2026-11-21 | Subwoofer: one sealed sub on isolation, add an identical second in a bigger home | Neighbour-friendly; never needs replacing when moving. |
| 2026-11-21 | Stremio/Playhub on the PC driven by an air-mouse remote, phone remote (HASS.Agent) and voice | Easy for everyone; GPUs lack HDMI-CEC so the TV remote can't drive the PC. |
| 2026-11-21 | Bulbs: Philips Hue White and Color Ambiance, paired directly to Zigbee2MQTT (no Hue Bridge) | Best colour and very smooth low-end dimming (matters for the wake-up fade), reliable Zigbee repeaters, firmware updates through Zigbee2MQTT, long-lived ecosystem. Innr is the budget alternative. A Hue Bridge can be added later for Hue Sync/Matter without replacing bulbs. |
| 2026-11-21 | Every device must be controllable from iOS, Android, Windows, Linux and macOS | Through Home Assistant locally; Apple Home via HomeKit Bridge, Google Home via a Matter bridge. See `docs/platforms.md`. |
| 2026-11-21 | Wake-up light keys off a house alarm (any device, or voice) as well as the Fold's | iPhones don't expose their alarm time to Home Assistant. |
| 2026-11-21 | Bedroom upgrades: FP2 zones, colour bulbs, WLED, Midea Wi-Fi AC, Apollo AIR-1 (CO2), Cube | Tech-loving household; two-way local control over IR; CO2 matters in a closed bedroom. Budget version documented alongside. |
| 2026-11-21 | Coordinator: SMLIGHT SLZB-MR1 (Zigbee + Thread) instead of SLZB-06M | Zigbee has the device catalogue today; Thread is where IKEA, Aqara and Eve are heading. One device covers both, no rebuild later. Zigbee on the CC2652P7 (Zigbee2MQTT `zstack`), Thread on the EFR32. |
| 2026-11-21 | Zigbee is the backbone; Thread/Matter added per device as needed | Wider and cheaper device choice, finer control through Zigbee2MQTT, no extra border router to run until a Thread-only device arrives. |
| 2026-11-21 | Docs organised per home (`docs/homes/<home>/`) | This setup is meant to move between homes and grow; config stays generic, home-specific plans stay in their folder. |
| 2026-11-21 | Bedroom heating/cooling: portable AC with heat pump | Horizontal sliding window rules out U-shaped units; portable is cheaper than a casement unit and also heats. |
| 2026-11-21 | Bedroom: dark until 11am, then daylight | Bedtime ~4am; Angel likes natural light. Motorised blackout curtain + blind tilt motor instead of blackout film. |
| 2026-11-21 | Routines follow sleep mode, not clock times | Bedtime around 4am and variable wake times. |
| 2026-11-21 | Heat treated as building-controlled; Jarvis logs cold spells | Hot-water baseboard on the building boiler; no heating circuit in the unit's panel. |
| 2026-11-21 | Voice agent on Claude Haiku 5.5, writer on Claude Opus 5.5 | Speed and cost for frequent voice commands; quality for the few daily written messages. |
| 2026-11-21 | Speech recognition and voice run locally (Whisper, Piper `en_GB-alan`) | Free, private; the server's Ryzen 8840U handles it. |
| 2026-11-21 | Backups nightly to local disk + Proton Drive | Proton Duo already paid for (1 TB); official Proton Drive CLI on Linux. Upload command to be confirmed on the server. |
| 2026-11-21 | Stay on Proton Mail | Bridge (included in Duo) gives important-sender alerts; Claude can't read Proton mail directly, accepted. |
| 2026-11-21 | Home Assistant in Docker on the existing RomM server | Ubuntu + Docker already running; 32 GB RAM and Ryzen 8840U are ample. |
| 2026-11-21 | Renter-friendly hardware only while renting | No rewiring or drilling; originals kept in a labelled box. |
| 2026-11-21 | Security actions need phone confirmation | Voice alone never unlocks, opens or disarms anything. |
