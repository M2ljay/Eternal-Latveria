#!/usr/bin/env bash
# Nightly backup of what can't be replaced on serverv3:
#   - RomM: database dump, saves/states/uploads (assets), config, compose file
#   - Latveria: Home Assistant config + its own backups, Zigbee network, secrets
# Not included: the ROM library and BIOS files on /mnt/storage (large, and
# rebuildable), Home Assistant's history database, downloaded voice models.
#
# Runs as root from systemd (latveria-backup.timer). Settings:
# /etc/latveria-backup.conf, named after the folder this repo is in.
# With --check it only says what it would use, and backs up nothing.
# Result is reported to Home Assistant, which alerts on failure.
set -Eeuo pipefail

STACK_DIR=$(dirname "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")")
CONF=${BACKUP_CONF:-/etc/$(basename "$STACK_DIR")-backup.conf}
# shellcheck source=/dev/null
[ -f "$CONF" ] && . "$CONF"

BACKUP_DIR=${BACKUP_DIR:-/srv/backups}
KEEP_LOCAL=${KEEP_LOCAL:-14}
ROMM_DIR=${ROMM_DIR:-/srv/romm}
ROMM_DB_CONTAINER=${ROMM_DB_CONTAINER:-romm-db}
HA_WEBHOOK=${HA_WEBHOOK:-http://127.0.0.1:8123/api/webhook/latveria-backup}
HOST_TAG=${HOST_TAG:-$(hostname -s)}

if [ "${1:-}" = --check ]; then
  echo "     backs up $STACK_DIR and $ROMM_DIR"
  [ -f "$CONF" ] || { echo "     no settings file at $CONF"; exit 1; }
  if declare -F upload >/dev/null; then echo "     copies go to Proton Drive"; else echo "     copies stay on this server"; fi
  exit 0
fi

STAMP=$(date +%F)
NAME="$HOST_TAG-$STAMP"
mkdir -p "$BACKUP_DIR"
WORK=$(mktemp -d "$BACKUP_DIR/.work.XXXXXX")

report() {  # status message size uploaded(true|false)
  local msg=${2//[\"\\]/}
  curl -fsS -m 10 -X POST -H 'Content-Type: application/json' \
    -d "{\"status\":\"$1\",\"message\":\"$msg\",\"size\":\"$3\",\"uploaded\":$4}" \
    "$HA_WEBHOOK" >/dev/null 2>&1 || echo "warning: could not reach Home Assistant" >&2
}

fail() { report fail "$1" "" false; echo "BACKUP FAILED: $1" >&2; rm -rf "$WORK"; exit 1; }
trap 'fail "step at line $LINENO exited with code $?"' ERR

echo "== RomM database"
docker exec "$ROMM_DB_CONTAINER" sh -c '
  if [ -n "$MARIADB_ROOT_PASSWORD" ]; then
    exec mariadb-dump --all-databases --single-transaction --routines --events -uroot -p"$MARIADB_ROOT_PASSWORD"
  else
    exec mariadb-dump --single-transaction --routines --events -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"
  fi' > "$WORK/romm-db.sql"
tail -n 1 "$WORK/romm-db.sql" | grep -q "Dump completed" || fail "RomM database dump is incomplete"

echo "== Archive"
if command -v zstd >/dev/null; then EXT=tar.zst; COMPRESS=(zstd -T0 -q -10); else EXT=tar.gz; COMPRESS=(gzip -6); fi
ARCHIVE="$BACKUP_DIR/$NAME.$EXT"
paths=()
for p in "$ROMM_DIR/assets" "$ROMM_DIR/config" "$ROMM_DIR/docker-compose.yml" "$STACK_DIR"; do
  [ -e "$p" ] && paths+=("${p#/}") || echo "note: $p not found, skipped"
done
tar -C / -cf - \
  --exclude="${STACK_DIR#/}/.git" \
  --exclude="${STACK_DIR#/}/homeassistant/home-assistant_v2.db*" \
  --exclude="${STACK_DIR#/}/voice" \
  --exclude="${STACK_DIR#/}/protonmail" \
  --exclude="${STACK_DIR#/}/mosquitto/log" \
  "${paths[@]}" \
  -C "$WORK" romm-db.sql \
  | "${COMPRESS[@]}" > "$ARCHIVE.partial"
mv "$ARCHIVE.partial" "$ARCHIVE"
chmod 600 "$ARCHIVE"
SIZE=$(du -h "$ARCHIVE" | cut -f1)
echo "created $ARCHIVE ($SIZE)"

echo "== Off-site upload"
UPLOADED=false
if declare -F upload >/dev/null; then
  upload "$ARCHIVE" || fail "upload to Proton Drive failed"
  UPLOADED=true
  if declare -F prune_remote >/dev/null; then prune_remote || echo "warning: remote pruning failed" >&2; fi
else
  echo "no upload() defined in $CONF: kept locally only"
fi

echo "== Keep last $KEEP_LOCAL local copies"
find "$BACKUP_DIR" -maxdepth 1 -name "$HOST_TAG-*.tar.*" -printf '%T@ %p\n' \
  | sort -rn | tail -n +"$((KEEP_LOCAL + 1))" | cut -d' ' -f2- | xargs -r rm -f --

rm -rf "$WORK"
trap - ERR
report ok "backup $NAME complete" "$SIZE" "$UPLOADED"
echo "done"
