# Kitchen and door screens

Two tablets, one look: black, large type, readable from across the room.

| Screen | Tablet | Shows |
|---|---|---|
| **Kitchen** | iPad (10th generation), sideways on a stand | Timers, shopping list, up to three lights, the car, what's playing, Jarvis |
| **Door** | A small tablet (8.7"), upright on the wall by the front door | When to leave, reminders, what's coming up, the car's charge |

**Never on either one:** locks, the garage or the alarm. Anyone standing there
can touch them, and those always need a tap on a phone. The cards refuse such
entities even if one is added to the lists by mistake.

## Files

| File | What |
|---|---|
| `homeassistant/dashboards/kitchen.yaml`, `door.yaml` | What each screen shows. The lines marked `# EDIT` are yours to check |
| `homeassistant/packages/screens.yaml` | Loads the screens; hiding, the PIN and guest mode for the door |
| `homeassistant/www/latveria-screens.js` | Draws both screens |

A line for something you don't have yet can stay. It appears by itself once the
thing exists.

## Setup

1. On the server, in the repo's folder: `git pull`, then
   `docker compose restart homeassistant`. It has to be a restart: Home
   Assistant only notices the new `www` folder when it starts.
2. In Home Assistant, **Settings > Devices & services > Add integration**: add
   **Shopping list**, and a **Local to-do** list named `Reminders`.
3. Check the `# EDIT` lines in the two dashboard files: your shift calendar,
   the under-cabinet light, your speakers and TV. Give the kitchen and
   living-room lights their areas, since the tiles go by room.
4. "Leave by", the car tile and the warm-up come from `packages/car.yaml`.
   Without it the screens show the calendar's start time instead, and no car.
5. Open **Kitchen screen** and **Door screen** from the sidebar on a computer to
   check them before touching the tablets.

### The kitchen iPad

1. Make it its own Home Assistant user, **not an administrator**, and sign in
   to the Home Assistant app with it over the `https://` address. The
   microphone doesn't work over plain `http://`.
2. Don't add the iPad to `notify.household`: that group gets the unlock
   confirmations.
3. Install **Voice Satellite** from **Settings > Marketplace**, name the satellite `Kitchen iPad`, and
   choose it on the iPad.
4. In Voice Satellite's settings turn on **Hide on-screen countdown** and turn
   its screensaver off, because the kitchen screen shows its own timers and has
   its own night clock. For Jarvis's look, set the theme to dark
   and paste the block at the end of this page into **Custom CSS**.
5. In the app's settings, under **Companion app > Kiosk mode**, turn it on and
   keep the screen awake, with **Kitchen screen** as the page.

### The door tablet

1. Again its own user, not an administrator.
2. Set the PIN, if you want one, in **Settings > Devices & services > Helpers >
   Door screen PIN**. Digits only. **Never put it in this repo, which is
   public.** It keeps visitors from seeing your plans, but it isn't a lock:
   anyone signed in to Home Assistant can read it. Don't reuse a PIN that
   matters.
3. Put the tablet in kiosk mode with **Door screen** as its page.

## Kitchen: what each tap does

| Touch | What happens |
|---|---|
| 1, 5, 10, 15, 30 | Starts that timer |
| A running timer | Tap pauses or resumes it. Hold cancels it |
| A shopping item | Ticks it off. **Add** types a new one |
| A light | Tap turns it on or off. Hold opens brightness and Cooking, Evening, Night |
| Car | Asks first, then warms it up through `script.car_warm_up`, which still refuses on a low charge |
| Goodnight | Runs the Goodnight routine |
| Microphone | Turns Jarvis's ears off and on. The iPad always listens for "Hey Jarvis" otherwise |
| Ask Jarvis | Same as saying "Hey Jarvis" |

During sleep mode the screen is only a dim clock. A tap wakes it for a minute.

## Door: what visitors see

Only the time, the date and the weather, whenever one of these is true:

- Someone tapped **Hide for visitors**.
- Guest mode is on.
- The front door is open (once its contact sensor is paired).
- Home Assistant is starting, or can't say.

**Show** brings everything back, after the PIN if one is set. With guest mode on
or the door open it comes back for five minutes only, and opening the door ends
that at once.

"Leave by" turns amber for the last ten minutes.

## Known limits

- **Voice Satellite 2026.9.13 can't pause or cancel a timer** by itself on Home
  Assistant 2026.12. The kitchen screen goes through Home Assistant instead,
  so its buttons work; saying it to Jarvis works too.
- Calendars are read every five minutes, so a new event can take that long.
- After changing `latveria-screens.js`, raise the `?v=` number in
  `packages/screens.yaml` and restart, or the tablets keep the old one.

## Jarvis's look for Voice Satellite

Paste into Voice Satellite's **Custom CSS**, with its default skin:

```css
#voice-satellite-ui .vs-blur-overlay { background: rgb(0 0 0 / .95) !important; }
#voice-satellite-ui .vs-blur-overlay::before {
  content: ""; position: absolute; left: 11.6vw; top: 50%;
  width: 19.2vw; height: 19.2vw; margin-top: -10.6vw;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='37 37 182 182'%3E%3Ccircle cx='128' cy='128' r='83' fill='none' stroke='%23DCE4EE' stroke-width='14.75'/%3E%3Cg fill='%2322B8FF' transform='translate(128 128) scale(1.57)'%3E%3Crect x='-27.9' y='-8' width='7.8' height='16' rx='3.9'/%3E%3Crect x='-15.9' y='-18' width='7.8' height='36' rx='3.9'/%3E%3Crect x='-3.9' y='-26' width='7.8' height='52' rx='3.9'/%3E%3Crect x='8.1' y='-18' width='7.8' height='36' rx='3.9'/%3E%3Crect x='20.1' y='-8' width='7.8' height='16' rx='3.9'/%3E%3C/g%3E%3C/svg%3E") center / contain no-repeat;
}
#voice-satellite-ui.has-images .vs-blur-overlay::before { display: none; }
#voice-satellite-ui:not(.has-images) .vs-chat-container { left: 39vw; right: 5vw; top: 32vh; bottom: auto; }
#voice-satellite-ui .vs-chat-container.announcement-mode { left: 39vw !important; width: 56vw; transform: translateY(-50%); }
#voice-satellite-ui .vs-chat-msg { max-width: 100%; }
#voice-satellite-ui .vs-chat-msg.user { color: #A3ADB8; font-size: calc(30px * var(--vs-text-scale, 1)); }
#voice-satellite-ui .vs-chat-msg.assistant,
#voice-satellite-ui .vs-chat-msg.announcement { color: #F4F7FA; font-size: calc(52px * var(--vs-text-scale, 1)); line-height: 1.2; font-weight: 600; max-height: 58vh; }
#voice-satellite-ui .vs-rainbow-bar:not(.reactive),
#voice-satellite-ui .vs-bar-fill::before,
#voice-satellite-ui .vs-bar-glow::before { background-image: linear-gradient(90deg, #0E5C80, #22B8FF, #DCE4EE, #22B8FF, #0E5C80) !important; }
#voice-satellite-ui .vs-thinking-dots span { color: #22B8FF !important; }
```

## Tests

```
pip install pytest-homeassistant-custom-component
pytest --asyncio-mode=auto tests/test_screens.py
```
