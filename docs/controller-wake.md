# Controller wake

Turn on a controller, and the gaming PC and the TV wake up, like a console.

The PC's own Bluetooth sleeps with the PC, so something else has to hear the
controller: a small ESP32 board that answers to the PC's Bluetooth address
while the PC is asleep. It tells Home Assistant, which sends the wake signals.
The board never pairs with a controller or changes its pairing.

## Which controllers work

| Controller | How it should behave |
|---|---|
| DualSense | Press PS to wake the PC. If the light goes out before Windows is up, press PS once more to connect. |
| Xbox Series | Turn it on once; it keeps calling until the PC is up. |
| 8BitDo Pro 3 | Works when it's paired to the PC over Bluetooth (D mode), not through its USB adapter. |
| 8BitDo N64 | Works if it's paired to the PC over Bluetooth, not through a USB adapter. |
| 8BitDo Leverless Arcade, 8BitDo GameCube pad | Can't work: they only use Bluetooth with a Switch. On a PC they talk to their own USB adapter. |
| Steam Controller (2026) | Not through its puck. May work if it's paired to the PC over Bluetooth. |
| Wii Remotes (DolphinBar) | Can't work: they pair with the DolphinBar. |

Read from the makers' pages and other people's projects; none of it has been
tried in this house yet.

## Part 1: one button for both (no new hardware)

1. In Home Assistant, open each Wake on LAN button's settings (the cog) and set
   its entity ID to `button.wake_gaming_pc` and `button.wake_living_room_tv`.
2. On the server:
   ```bash
   cd /srv/aincrad
   git pull
   docker compose pull homeassistant
   docker compose up -d homeassistant
   ```
3. Put the PC to sleep and turn the TV off. After a minute, run **Gaming time**
   (Settings > Automations & scenes > Scripts). Both should wake.

## Part 2: let the board see when the PC is on

1. In the AT&T gateway, give the gaming PC a fixed address ("Private fixed").
2. On the PC, open Command Prompt **as administrator** and allow pings from
   home:
   ```bat
   netsh advfirewall firewall add rule name="Ping from home" protocol=icmpv4:8,any dir=in action=allow remoteip=localsubnet
   ```
3. Find the PC's Bluetooth address: run `getmac /v` and copy the physical
   address on the Bluetooth line. (Also in Device Manager > Bluetooth > the
   Intel adapter > Advanced.)

## Part 3: the board

Buy one **ESP32-WROOM-32 development board** with a USB port (often sold as
"ESP32 DevKit" or "ESP32-DevKitC"). The C3, C6, S2 and S3 versions can't hear a
DualSense. It needs a USB cable that carries data, and no soldering.

1. Plug the board into a computer and open <https://web.esphome.io> in Chrome or
   Edge.
2. Choose **Connect** and pick the port that appears. No port: try another
   cable, then the USB driver for the chip printed next to the board's USB
   socket (CP2102 or CH340).
3. Install the file `controller-wake.factory.bin`. If it won't start, hold the
   board's **BOOT** button while it connects.
4. When it's done, set the Wi-Fi from the same page. The board needs the
   2.4 GHz network.
5. Home Assistant finds **Controller Wake** under Settings > Devices & services.
   Add it.
6. On its device page, fill in **PC Bluetooth address** and **PC IP address**.
   It restarts once, and **Status** should then read "PC is on".
7. Move it near the couch or TV on any USB charger that stays on. Not a USB port
   on the PC or TV: those lose power when they sleep.

To build the file yourself: `esphome compile controller-wake.yaml` in
`esphome/` (ESPHome 2026.12 or later).

## Part 4: test

Put the PC to sleep and wait until **Status** reads "Listening for controllers"
(under a minute).

1. Turn on each controller in turn. The PC and TV should wake.
2. Put the PC to sleep with a controller still on. Nothing should wake.
3. Plug a controller in to charge. Nothing should wake.

If something wakes the PC that shouldn't, copy its address from **Last device
heard** into **Ignored devices**. To stop it all for a while, turn on
**Controller wake paused**.

## Trying the Xbox pad without the board

The server's own Bluetooth might hear it. A pad paired to the PC may call only
the PC's address, and then the server can't, so check before setting it up:

1. After Part 1, see whether Settings > Devices & services lists **Bluetooth**.
   If not, run the Bluetooth step in [server.md](server.md) and restart Home
   Assistant.
2. Put the PC to sleep, open Bluetooth's **Advertisement monitor** and turn the
   pad on. If no Xbox controller shows up, wait for the board.
3. If it does, add the **Ping** integration for the PC and set its entity ID to
   `binary_sensor.gaming_pc`, then put the pad's address in the helper
   **Controllers the server listens for**.

Once the board is in, empty that helper.

## If it doesn't work

- **The PC wakes by itself right after sleeping:** raise **Pause after PC
  sleeps** on the board.
- **Status stays on "PC is on" while the PC sleeps:** something still answers at
  that address; check the PC's IP.
- **Status stays on "Listening" while the PC is on:** the ping rule in Part 2 is
  missing.
- **A controller isn't heard:** look at **Last device heard**. If the pad shows
  there as "LE gamepad nearby", add its address to **Extra controllers**.

## Moving

Nothing is tied to this home except the PC's IP address on the board's page and
its Wi-Fi, which is set again over USB.

## Credits

The DualSense part comes from
[esphome-gamepad-wake](https://github.com/lNikazzzl/esphome-gamepad-wake) (MIT).
