# Kitchen

Galley behind the TV wall, open to the dining area at one end. GE dishwasher
(mechanical dial), electric coil range, top-freezer fridge, sink with a pendant
light above it, a flush ceiling light where the kitchen meets the dining area,
a ceiling exhaust vent. On the counter: Ninja DualBrew coffee maker, Ninja
CREAMi. On the rack in the dining corner: microwave, air fryer, blender, juicer.

Confirmed: the wall switch hidden behind the tall rack runs the flush ceiling
light. Still to check: the pendant takes a standard bulb. Cooking: a few times
a week. The cat's feeding station goes next to the kitchen bin, at the
hallway end of the kitchen. A Zevo plug-in insect trap under the left cabinet
(fruit flies and fungus gnats).

## Lighting

| Item | Role |
|---|---|
| Hue White and Color bulb in the sink pendant (check it fits the shade; a smaller Hue bulb if not) | Task light over the sink |
| 2 Hue colour bulbs in the flush ceiling light | Main kitchen/dining-edge light |
| Switch guard on the switch behind the rack + **Hue Smart Button** stuck on the wall at the kitchen entrance | The hidden switch stays on forever; the button (and voice, and motion) does the switching |
| Under-cabinet light strips (WLED, in aluminium channels) under both upper-cabinet runs | Bright worktop light; dims warm at night |
| Aqara P1 motion sensor | Lights on as you walk in: full brightness by day, 15% warm during sleep mode |

## Safety

- **Leak sensors** under the sink and beside the dishwasher.
- **Zigbee smoke alarm** (Heiman or Frient) in the dining corner, *in addition*
  to the landlord's alarms (never instead). On smoke: every light to full,
  AC and fans off, Jarvis speaks, critical alert to both phones.
- **Range left on:** a coil range on a 240 V circuit can't be monitored without
  electrical work, so a temperature sensor on the wall beside it watches for
  heat. Hot for 20 minutes with nobody in the kitchen: Jarvis asks.
  Imperfect but useful.
- **Freezer:** a Zigbee temperature sensor with an external probe (probe in
  the freezer, sensor and battery outside). Alert if it warms past 15°F for 20
  minutes (door ajar, power cut).
- **Fridge door** contact sensor (already in the apartment plan): reminder
  after 3 minutes.

## Appliances

- **Coffee:** the Ninja DualBrew needs a button press, so a smart plug alone
  can't start it. An energy-monitoring plug tells Jarvis when brewing finishes
  ("Your coffee is ready", in whichever room you're in). For remote starts, a
  **SwitchBot Bot** (a small Bluetooth button-presser) can press brew once
  it's prepped: "Jarvis, start the coffee".
- **Air fryer (Dreo ChefMaker):** Dreo's control is cloud-only, so its
  cooking programmes and probe stay in the Dreo app. An energy-monitoring plug
  rated 15 A tells Jarvis when it finishes: "The air fryer has finished",
  announced where you are.
- **Dishwasher:** vibration sensor on the side panel: "The dishwasher has
  finished", and a clean/dirty status on the dashboard until the door is
  opened.
- Fridge stays off smart plugs (too easy to switch off by accident); the
  freezer probe covers it.

## Cat feeding station (next to the kitchen bin)

| Item | Role |
|---|---|
| Aqara Pet Feeder C1 (Zigbee) | Scheduled meals, "has the cat been fed?", missed-meal and low-food alerts |
| Water fountain + Zigbee smart plug + leak sensor under it | Runtime and filter reminders, spill alert |

Leave a little space between the bowls and the bin: a closed-lid pedal bin
(as you have) keeps the cat out of it, but food next to rubbish draws fruit
flies. Keep the fountain where splashes land on the floor, not the wall.

## Gnats (fruit flies and fungus gnats)

The Zevo trap catches adults; these steps stop the breeding:
- **Fruit flies:** ripe fruit into the fridge, bin and recycling emptied more
  often and rinsed; a small cup of cider vinegar with a drop of dish soap
  catches the rest.
- **Fungus gnats:** they breed in damp houseplant soil. Let the top inch dry
  out between waterings, water from below where possible, and add BTI
  ("mosquito bits") to the watering can for a few weeks; it kills the larvae
  and is harmless to people and pets.
- **Tech help (optional):** Zigbee soil-moisture sensors in the pots (~$15
  each) tell Jarvis when a plant actually needs water, which ends
  overwatering, the main cause of fungus gnats.
- **Before the cat arrives:** check every houseplant against the ASPCA's
  toxic-plant list. Lilies are dangerous to cats even in small amounts;
  pothos, snake plants and several other common ones are toxic too.

The Zevo is pet-safe (light and a sticky pad, no insecticide), so it can stay.

## Kitchen display

The spare **iPad (10th generation)** on a stand on the counter, running the Home
Assistant app in kiosk mode with the kitchen screen: timers, the shopping
list, lights, the car, what's playing, and Jarvis. Setup and what each tap
does: `docs/screens.md`.

- With **Voice Satellite**, the iPad also listens for "Hey Jarvis". If it hears
  well enough over the cooking, the second Voice PE below isn't needed.
- The iPad (10th generation) has no 80% charge limit of its own. A smart plug
  can do that job later.
- Not on this screen, by design: locks, the garage and the alarm.

## Voice

Hands-busy cooking is where voice earns its keep: timers ("Jarvis, ten
minutes on the pasta"), the shopping list ("add eggs"), conversions, music. The
living-room speaker may carry around the wall; a dedicated Voice PE on the end
of the counter makes it reliable.

## Shopping list

| # | Qty | Device | Role | ~Price |
|---|---|---|---|---|
| 1 | 1 | Home Assistant Voice Preview Edition (only if the iPad doesn't hear well enough) | Kitchen voice: timers, list, music | $59 |
| 2 | 1 | Aqara Motion Sensor P1 | Lights on entry; range-safety and presence | $25 |
| 3 | 3 | Philips Hue White and Color Ambiance bulbs | Pendant (check fit) + flush light (2) | $105 |
| 4 | 1 | ESP32 WLED controller + strips + aluminium channels | Under both upper-cabinet runs | $60 |
| 5 | 1 | Switch guard + Philips Hue Smart Button | Hidden switch stays on; button at the entrance | $33 |
| 6 | 2 | Aqara water leak sensors | Under sink, beside dishwasher | $36 |
| 7 | 1 | Aqara door/window sensor | Fridge door; label it `interior` | $15 |
| 8 | 1 | Zigbee temperature sensor with external probe | Freezer | $20 |
| 9 | 1 | Zigbee temperature sensor (Aqara / Third Reality) | Beside the range (heat watch) | $15 |
| 10 | 1 | Zigbee smoke alarm (Heiman / Frient) | Smoke to phones, lights, AC off | $45 |
| 11 | 1 | Aqara vibration sensor | Dishwasher finished / door opened | $20 |
| 12 | 2 | Third Reality Zigbee smart plugs (energy monitoring) | Coffee maker, air fryer | $30 |
| 13 | 1 | SwitchBot Bot + ESP32 Bluetooth proxy (optional) | "Start the coffee"; the proxy extends the server's Bluetooth to the kitchen | $45 |
| 15 | 1 | Aqara Pet Feeder C1 (Zigbee) | Cat station: scheduled meals and alerts | $110 |
| 16 | 1 | Cat water fountain + Zigbee smart plug + Aqara leak sensor | Cat station: filter reminders, spill alert | $65 |
| 14 | 1 | Tablet stand for the spare iPad | Kitchen screen (`docs/screens.md`) | $20 |
| | | | **Total** | **~$705** (including the cat station) |

**Budget version (~$600):** no second Voice PE, no SwitchBot Bot.

## Routines (in `packages/kitchen.yaml`)

| Routine | What happens |
|---|---|
| Walk in | Lights on (15% warm in sleep mode); off 5 minutes after you leave |
| Coffee / air fryer done | Announced in the room you're in |
| Dishwasher done | Announced; "clean" shown until the door is opened |
| Freezer warming | Phones alerted (time-sensitive) |
| Range unattended | Jarvis asks; phones alerted |
| Smoke | All lights full, AC and fans off, spoken warning, critical alert |
