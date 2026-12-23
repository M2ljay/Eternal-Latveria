# Backups

Every night at about 3:30 the server makes one archive of everything that
can't be replaced, keeps 14 copies locally and sends a copy to Proton Drive
(included in Proton Duo, 1 TB shared). Home Assistant is told the result:
Jarvis alerts both phones if a backup fails or none has succeeded in 36 hours.

## What's in it

| Included | Not included (and why) |
|---|---|
| RomM database (full dump) | ROM library and BIOS on /mnt/storage: ~1.4 TB and rebuildable |
| RomM saves, states, uploads (`/srv/romm/assets`) | RomM metadata/artwork cache: re-downloads on scan |
| RomM config and compose file (holds DB passwords) | Home Assistant's history database: large, not needed to restore |
| All of `/srv/latveria`: HA config, HA's own backups, Zigbee network keys, `.env`, secrets | Local voice models: re-download automatically |

The archive holds passwords and the Zigbee network key. Proton Drive is
end-to-end encrypted; local copies are root-only (mode 600).

## Set up (one time, over SSH)

1. Grow the disk first if you haven't (see server.md); local copies live in `/srv/backups`.
2. Install the backup job:
   ```bash
   cd /srv/latveria
   sudo install -m 600 scripts/backup.conf.example /etc/latveria-backup.conf
   sudo cp systemd/latveria-backup.* /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now latveria-backup.timer
   sudo systemctl start latveria-backup.service      # first run now
   journalctl -u latveria-backup -n 30               # should end with "done"
   ```
   At this point backups run nightly but stay on the server.
3. Off-site copy to Proton Drive (set up on serverv3):
   - Proton Drive CLI 0.9.0, with a **headless keyring** so it can run from a
     timer with no desktop session. The keyring password is stored in
     `/etc/latveria-keyring-pass` (owned by root, mode 600).
   - Uploads go to `/my-files/Backups/serverv3` in Proton Drive.
   - The working `upload()` is in `/etc/latveria-backup.conf`.
   - PENDING: the step-by-step keyring setup, to be written up here from what
     was done on the server.
   - Remote pruning isn't set up yet (about 2 GB a year; see the backlog).

## Restore

```bash
mkdir /tmp/restore && cd /tmp/restore
zstd -dc /srv/backups/serverv3-YYYY-MM-DD.tar.zst | sudo tar -xf -
#   (use gzip -dc for a .tar.gz)
# Files come back under srv/romm/... and srv/latveria/...; copy back what you need.
# (Archives from before the folder was renamed, 2026-12-23, use its earlier name.)
# RomM database, with RomM stopped except the database container:
docker exec -i romm-db sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD"' < romm-db.sql
```

Test a restore once after setup: unpack the latest archive into /tmp and check
your saves are there. A backup nobody has restored is only a hope.
