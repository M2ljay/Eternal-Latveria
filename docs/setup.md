# Setup, step by step

Do the phases in order. Each one is usable on its own.

## Phase 0: prepare the server (10 min)

Already confirmed: the server is Linux with Docker, so the stack runs as-is.
Do the one-time steps in [server.md](server.md) (grow the disk, Bluetooth,
clone to `/srv/latveria`), then go to Phase 1.

<details><summary>Checking a different machine</summary>


Copy this repo to the box and run `./scripts/check-host.sh`. Send the output to
Claude. It shows whether the box can run the stack beside RomM:

- **Linux with Docker:** works as-is, this repo is written for that.
- **Unraid / TrueNAS / Proxmox:** better to run Home Assistant OS in a VM (it
  adds one-click add-ons and backups). The configs here still apply.
- **Windows or macOS with Docker Desktop:** host networking doesn't work
  properly there. Run Home Assistant OS in a VM instead.
- Needs roughly 2 GB free RAM and 20 GB disk.

</details>

## Phase 1: the hub (30 min)

```bash
cd /srv/latveria
cp .env.example .env                       # fill in TZ, MQTT password, coordinator IP
cp homeassistant/secrets.yaml.example homeassistant/secrets.yaml
docker compose run --rm mosquitto mosquitto_passwd -c -b /mosquitto/config/passwd "$MQTT_USER" "$MQTT_PASSWORD"
#   (or replace the two variables with the values from .env)
sudo chown -R 1883:1883 mosquitto/          # Mosquitto runs as uid 1883 and must own its files

# Until the SLZB-MR1 arrives, start only the services that don't need it
# (Zigbee2MQTT would fail without a coordinator):
docker compose up -d homeassistant mosquitto matter-server
docker compose up -d whisper piper          # local voice (naming them enables their profile)
# Once the coordinator is set up: docker compose up -d
```

1. Open `http://<box-ip>:8123` and create your Home Assistant account.
2. Settings > Devices & services > Add: **MQTT** (host `127.0.0.1`, port 1883,
   the MQTT login from `.env`) and **Matter** (`ws://localhost:5580/ws`).
3. Plug the SLZB-MR1 into the router, give it a fixed IP, check in its web
   dashboard that the Zigbee radio is in coordinator mode, put its address in
   `.env`, then `docker compose restart zigbee2mqtt`. The Zigbee2MQTT UI is at
   `http://<box-ip>:8099`.

## Phase 2: Claude as the brain (15 min)

1. Create an API key at console.anthropic.com (Billing: this is pay-per-use,
   separate from a Claude.ai subscription. Voice commands typically cost a
   fraction of a cent each).
   In the Console, set a monthly **spend limit** and decide on auto-reload, so
   costs can never surprise you. Check Usage after the first week.
2. Settings > Devices & services > Add > **Anthropic**, paste the key.
3. Add two agents (conversation subentries):
   - **Jarvis**: model `claude-haiku-5-5` (fast replies, about 0.2¢ per
     command), effort Low, web search on, web fetch and code execution off,
     "Control Home Assistant" ON, instructions from
     `assistant/home-agent-prompt.md`.
   - **Jarvis (writer)** (`conversation.jarvis_writer`): model
     `claude-opus-5-6` (better writing; runs only a few times a day), effort
     Low, no tools, control OFF, instructions from
     `assistant/writer-agent-prompt.md`. Put its entity ID in the
     "Claude writer agent" helper.
4. Settings > Voice assistants > Add assistant named **Jarvis**:
   - Conversation agent: **Jarvis**. Turn on "Prefer handling commands locally"
     so simple things ("lights off") are instant and free; Claude handles the rest.
   - Speech: run the local voice containers
     (`docker compose --profile voice up -d`), add the Wyoming Protocol
     integration for each (127.0.0.1:10300 and 127.0.0.1:10200), and choose
     them here. Free, private, British voice (Piper `en_GB-alan`). Home
     Assistant Cloud's en-GB voices (e.g. Ryan) are the paid alternative.
   - Wake word: on each Voice speaker's device page set the wake word to
     **Hey Jarvis** (built in, runs on the speaker itself).
   - Make it the preferred assistant.
5. Settings > Voice assistants > **Expose**: expose lights, switches, climate,
   sensors and the scripts `agenda`, `house_status`, `announce`, `goodnight`, `good_morning`, `set_wake_alarm`, `leaving_home`,
   `request_unlock`. **Do not expose locks, garage doors or alarm panels.**

### Making it feel like Jarvis (after Phase 2)

1. Settings > Areas: put each speaker and each motion/presence sensor in its
   room. That's how Jarvis knows where to speak.
2. Add a **Local To-do** list called "Jarvis memory" (that's its long-term
   memory; you can read and edit it in the To-do panel).
3. Edit `packages/jarvis.yaml`: your person entities in "welcome home", your
   calendar in "heads-up", and set the fallback quiet hours + how you want to be addressed
   in the package YAML (see "Helpers" under Day-to-day).
4. Expose `jarvis_speak`, `jarvis_remember`, `jarvis_recall` to the assistant.

## Phase 3: your devices (10 min each)

Install the **Home Assistant** app and the **Claude** app on both phones.
Home Assistant gives you Jarvis and the house; the Claude app gives you full
Claude conversations (with the Jarvis persona from your profile settings).
Each phone also becomes a presence tracker and a notification target.

After logging in to Home Assistant on each phone, edit
`homeassistant/packages/hub_settings.yaml` with the phone's `mobile_app_...`
name (Settings > Devices & services > Mobile App), then Developer tools >
YAML > Reload all. Under Settings > People, attach both phones to you.

### Galaxy Z Fold 8

- Make Jarvis the phone's assistant: Settings > Apps > Choose default apps >
  Digital assistant app > Home Assistant. Then a long-press of the side key
  (Settings > Advanced features > Side button > Press and hold > Digital
  assistant) talks to Jarvis instead of Bixby/Gemini.
- Add a Home Assistant dashboard widget to the cover screen for one-tap
  lights and status; the inner screen fits the full dashboard.
- Allow the Home Assistant app unrestricted battery use (Settings > Apps >
  Home Assistant > Battery), or Samsung's battery saving can delay presence
  and notifications.

### iPhone Air

- Action Button: Settings > Action Button > Shortcut > "Assist" (from the Home
  Assistant app). Press and hold, speak, Jarvis answers.
- Siri: rename that shortcut "Jarvis" and "Hey Siri, Jarvis" opens it.
- Allow Location "Always" with Precise Location for reliable welcome-home.
- Unlock confirmations use Face ID, so a stolen-but-locked phone can't open the door.

### Steam Frame

The Frame runs SteamOS, so it uses the browser rather than phone apps:

- **Jarvis and the house:** open Home Assistant at its HTTPS address (needs
  Tailscale Serve, see server.md) and pin it. The Assist button in the top
  bar lets you talk to Jarvis through the headset microphone.
- **Full Claude chats:** claude.ai in the same browser.
- Install Tailscale on the Frame if you'll use it away from home.
- A Steam Frame has no Home Assistant app, so it doesn't get notifications or
  track presence; the phones handle that.

## Phase 4: calendar (15 min)

1. Settings > Devices & services > Add > **Google Calendar** (it walks you
   through creating Google OAuth credentials). When creating the OAuth client
   in Google Cloud, choose **Web application** and add
   `https://my.home-assistant.io/redirect/oauth` as an authorized redirect
   URI; the sign-in fails without it. Jarvis uses only the calendar
   "Remember" (`calendar.remember`).
2. Find your calendar's entity ID (e.g. `calendar.yourname_gmail_com`) and put
   it in the **Main calendar entity** helper and in `hub_event_reminder` in
   `packages/routines.yaml`.
3. Also connect **Google Calendar** in the Claude app (Settings > Connectors)
   so you can plan your schedule with Claude directly, outside the home.

## Phase 5: Proton Mail (optional, paid Proton plan)

Proton has no API for third parties; Proton Bridge is the supported way in.

```bash
docker compose run --rm protonmail-bridge init   # log in, then type `info` for the IMAP password
docker compose --profile email up -d
```

Then follow the steps at the top of `homeassistant/packages/email.yaml.disabled`.
Claude in the Claude app can't read Proton mail directly; this only gets
important-sender alerts to your phone and the house.

## Phase 6: Claude Desktop / Claude Code controlling the house (optional)

Settings > Devices & services > Add > **Model Context Protocol Server**. Then in
Claude Desktop add Home Assistant as an MCP server (URL
`http://<box-ip>:8123/api/mcp`, with a long-lived access token from your HA
profile). Claude can then see every exposed device and help you build and
debug automations by talking to you.

## Day-to-day

- **Helpers** (times, temperatures, names, how Jarvis addresses people): set
  their values in the package YAML files under `homeassistant/packages/`, then
  Developer tools > YAML > reload. Their `initial:` values override UI changes
  at every restart, so a change made only in Settings > Helpers won't last.
  The car's helpers (`car.yaml`) are the exception: they have no `initial:`, so
  set them in Settings > Helpers.
  (On/off toggles like guest mode can be flipped in the UI for the moment.)
- The day follows **sleep mode**: "Goodnight" turns it on, "Good morning" turns it off
  and brings the morning brief. Quiet hours follow it too (fallback window in `jarvis.yaml`).
- Guest mode / vacation mode: toggles in Helpers, pause the presence and brief
  automations.
- After editing YAML: Developer tools > YAML > check configuration, then reload.
