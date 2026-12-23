# The server: Minisforum V3 ("serverv3")

Ubuntu Server 26.04, Ryzen 7 8840U, 32 GB RAM, Wi-Fi only, at 192.168.1.109.
RomM already runs there on port 8080. Plenty of power for this stack.

## Before installing Latveria (one-time, ~10 min)

All commands over SSH on the server.

1. **Give the system disk its space back.** The root volume is 100 GB with
   ~850 GB unallocated. Grow it (safe online, no reboot):
   ```bash
   sudo lvextend -l +100%FREE -r /dev/ubuntu-vg/ubuntu-lv
   df -h /
   ```
2. **Bluetooth** (the AX210 has it; Home Assistant can then see Bluetooth
   sensors and track phones):
   ```bash
   sudo apt install -y bluez
   sudo systemctl enable --now bluetooth
   ```
3. **Clone onto the internal SSD**, not the external drive:
   ```bash
   sudo mkdir -p /srv/latveria && sudo chown "$USER": /srv/latveria
   git clone https://github.com/M2ljay/Eternal-Latveria.git /srv/latveria
   ```
   Then continue with Phase 1 in setup.md from inside `/srv/latveria`.
   The server pulls updates with a read-only GitHub deploy key
   (`~/.ssh/latveria_deploy`), so it can fetch but never push.

The folder's name is also the name of the containers' project, the backup job
and the key above. To change it, run `sudo scripts/rename-home.sh <new name>`
from the folder: it checks first and changes nothing until you add `--go`.

## Wi-Fi only: what it means

- Home Assistant works fine over Wi-Fi, and the Zigbee coordinator plugs into
  the AT&T gateway, so the Zigbee network doesn't depend on the server's Wi-Fi.
- Still recommended: a **USB-C Ethernet adapter** (~$15) and a cable to the
  gateway, if the server can sit near it. The house brain then never drops off
  Wi-Fi. `70-wired.yaml` in netplan already covers a USB adapter.
- Keep the gateway's "Private fixed" allocation for .109, and add one for the
  Zigbee coordinator too.

## Remote access and HTTPS (phones away from home, Steam Frame)

Tailscale gives every device a private, encrypted path to the server from
anywhere, and Tailscale Serve adds a real HTTPS address. HTTPS matters: without
it, browsers refuse microphone access, so you couldn't talk to Jarvis from the
Steam Frame's browser.

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
sudo tailscale serve --bg 8123      # Home Assistant at https://serverv3.<your-tailnet>.ts.net
```

(Enable HTTPS certificates once in the Tailscale admin console under DNS if
prompted.) Install Tailscale on the Fold, the iPhone and the Steam Frame, then
use `https://serverv3.<your-tailnet>.ts.net` as Home Assistant's address
everywhere. RomM is reachable the same way at `http://serverv3:8080`.

## Backups

Set up in [backups.md](backups.md): nightly, RomM + Home Assistant, local
copies plus Proton Drive, with Jarvis alerting on failure.

## Using the tablet's own screen (idea for later)

The V3 has a touchscreen. It could show the Home Assistant dashboard as a
kiosk (a minimal Wayland kiosk with Chromium) and wake when someone walks up.
Worth it only if the server lives somewhere you'd see it.
