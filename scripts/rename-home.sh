#!/usr/bin/env bash
# Gives this stack's folder on the server a new name, and everything that
# points at it: the containers, the nightly backup job, its settings and
# keyring files, and the GitHub deploy key.
#
#   sudo /srv/<folder>/scripts/rename-home.sh <new name>        # check only
#   sudo /srv/<folder>/scripts/rename-home.sh <new name> --go   # do it
#
# Without --go it changes nothing. It never deletes data: files are renamed in
# place, and no setting, password or key is printed. If a step fails, the steps
# before it are undone and the containers are started again. To go back later,
# run it again with the earlier name.
#
# Home Assistant is off for about a minute while it runs.
set -Eeuo pipefail
exec 3>&1

main() {
  NEW=${1:-}; MODE=${2:-}
  HERE=$(dirname "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")")
  PARENT=$(dirname "$HERE"); OLD=$(basename "$HERE"); THERE="$PARENT/$NEW"
  ETC=/etc; UNITS=$ETC/systemd/system; STAMPS=/var/lib/systemd/timers
  CONF_OLD=$ETC/$OLD-backup.conf;      CONF_NEW=$ETC/$NEW-backup.conf
  RING_OLD=$ETC/$OLD-keyring-pass;     RING_NEW=$ETC/$NEW-keyring-pass

  [[ $NEW =~ ^[a-z][a-z0-9-]*$ ]] || stop "usage: $0 <new name> [--go]   (lower-case letters, digits, dashes)"
  [[ -z $MODE || $MODE == --go ]] || stop "the second word can only be --go"
  [[ $EUID -eq 0 ]] || stop "run it with sudo"
  WHO=${SUDO_USER:-}
  [[ -n $WHO && $WHO != root ]] || stop "run it with sudo from your own account, not as root"
  WHO_HOME=$(getent passwd "$WHO" | cut -d: -f6)
  KEY_OLD=$WHO_HOME/.ssh/${OLD}_deploy; KEY_NEW=$WHO_HOME/.ssh/${NEW}_deploy

  check
  if [[ $MODE != --go ]]; then
    echo; echo "Nothing has been changed. To do it: sudo $HERE/scripts/rename-home.sh $NEW --go"
    return
  fi
  rename
}

stop() { echo "STOPPED, nothing changed: $1" >&2; exit 1; }
say() { echo "$*" >&3 || true; }
as_user() { runuser -u "$WHO" -- env HOME="$WHO_HOME" "$@"; }
upper() { tr 'a-z-' 'A-Z_' <<<"$1"; }
can_fetch() { as_user env GIT_TERMINAL_PROMPT=0 timeout 25 git -C "$1" ls-remote --exit-code origin HEAD >/dev/null 2>&1; }

# --- Check -------------------------------------------------------------------
check() {
  local f found=()
  [[ -f $HERE/docker-compose.yml ]] || stop "$HERE has no docker-compose.yml"
  [[ $NEW != "$OLD" ]] || stop "it is already called $NEW"
  ! mountpoint -q "$HERE" || stop "$HERE is a drive of its own"
  for f in "$THERE" "$CONF_NEW" "$RING_NEW" "$KEY_NEW" "$UNITS/$NEW-backup.service" "$UNITS/$NEW-backup.timer"; do
    [[ ! -e $f && ! -L $f ]] || stop "$f already exists"
  done
  docker info >/dev/null 2>&1 || stop "Docker isn't answering"
  if grep -qs '^ *COMPOSE_PROJECT_NAME=' "$HERE/.env"; then stop ".env sets COMPOSE_PROJECT_NAME"; fi
  docker compose --project-directory "$HERE" config -q || stop "docker-compose.yml has a problem (above)"
  if systemctl is-active --quiet "$OLD-backup.service"; then stop "a backup is running, try again when it's done"; fi

  mapfile -t RUNNING < <(docker ps --filter "label=com.docker.compose.project=$OLD" \
    --format '{{.Label "com.docker.compose.service"}}' | sort -u)
  [[ ${#RUNNING[@]} -gt 0 ]] || stop "no running containers belong to $HERE"

  # Containers outside this stack that use the folder would lose it.
  local id
  for id in $(docker ps -aq); do
    f=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}} {{.Name}}{{range .Mounts}} {{.Source}}{{end}}' "$id")
    if [[ ${f%% *} != "$OLD" && "$f " =~ \ $HERE[/\ ] ]]; then found+=("container ${f#* /}"); fi
  done
  # Anything else that names the paths this moves. Only file names are shown.
  while IFS= read -r f; do
    case $f in
      "$CONF_OLD"|"$UNITS/$OLD-backup.service"|"$UNITS/$OLD-backup.timer") ;;
      "$WHO_HOME"/.ssh/config|"$WHO_HOME"/.gitconfig|"$WHO_HOME"/.bashrc|"$WHO_HOME"/.bash_aliases|"$WHO_HOME"/.profile) ;;
      *) found+=("$f") ;;
    esac
  done < <(grep -rlIsF -D skip --exclude="${OLD}_deploy*" -e "$HERE" -e "$ETC/$OLD-" -e "${OLD}_deploy" -e "$OLD-backup" \
      "$ETC" /usr/local /var/spool/cron /root/.ssh /root/.config \
      "$WHO_HOME"/{.ssh,.config,.gitconfig,.bashrc,.bash_aliases,.profile,bin,.local/bin} \
      "$HERE"/{.env,docker-compose.override.yml} | sort -u || true)
  if [[ ${#found[@]} -gt 0 ]]; then
    printf '  %s\n' "${found[@]}" >&2
    stop "these also use the old name (above), and this script doesn't change them"
  fi

  echo "Will rename $HERE to $THERE"
  echo "  containers that run now and will again: ${RUNNING[*]}"
  for f in "$CONF_OLD" "$RING_OLD" "$UNITS/$OLD-backup.service" "$UNITS/$OLD-backup.timer" "$KEY_OLD"; do
    if [[ -e $f ]]; then echo "  also: $f"; else echo "  not here, skipped: $f"; fi
  done
}

# --- Rename ------------------------------------------------------------------
UNDO=(); FINISHED=false
back() { UNDO+=("$(printf '%q ' "$@")"); }

undo() {
  local code=$? i all=true
  trap '' INT TERM; trap - EXIT; set +e
  if ! $FINISHED; then
    say "A step didn't work (code $code). Putting everything back."
    for ((i = ${#UNDO[@]} - 1; i >= 0; i--)); do
      eval "${UNDO[i]}" >>"$LOG" 2>&1 || { all=false; say "  this didn't go back: ${UNDO[i]}"; }
    done
    if $all; then say "Everything is as it was. Details: $LOG"; else say "Details: $LOG"; fi
    exit 1
  fi
}

move() {  # from to
  if [[ -e $1 ]]; then mv -T -- "$1" "$2"; back mv -T -- "$2" "$1"; fi
}

edit() {  # file sed-expression...   keeps a copy until everything worked
  local f=$1 e args=(); shift
  [[ -f $f ]] || return 0
  for e in "$@"; do args+=(-e "$e"); done
  cp -p -- "$f" "$f.before-rename"; back mv -T -- "$f.before-rename" "$f"; COPIES+=("$f.before-rename")
  sed -i --follow-symlinks "${args[@]}" "$f"
}

start() {  # folder: the same containers as before, from the images already here
  (cd "$1" && docker compose up -d --pull never "${RUNNING[@]}")
}

rename() {
  local f paths unit timer_was_on=false fetched=false
  LOG=$(mktemp /tmp/rename-home.XXXXXX.log); COPIES=()
  can_fetch "$HERE" && fetched=true
  systemctl is-enabled --quiet "$OLD-backup.timer" && timer_was_on=true
  paths=("s#$HERE\b#$THERE#g" "s#$ETC/$OLD-#$ETC/$NEW-#g" "s#\b$OLD-backup\b#$NEW-backup#g" "s#\b${OLD}_deploy\b#${NEW}_deploy#g"
         "s#\b$(upper "$OLD")_#$(upper "$NEW")_#g")

  trap '' HUP PIPE                 # a dropped connection must not stop it halfway
  trap undo EXIT; trap 'exit 130' INT TERM

  say "Stopping the containers"
  if $timer_was_on; then
    back systemctl enable --now "$OLD-backup.timer"
    systemctl disable --now "$OLD-backup.timer" >>"$LOG" 2>&1
  fi
  back start "$HERE"
  (cd "$HERE" && COMPOSE_PROFILES='*' docker compose down) >>"$LOG" 2>&1

  say "Renaming"
  cd /
  move "$HERE" "$THERE"
  move "$CONF_OLD" "$CONF_NEW"; edit "$CONF_NEW" "${paths[@]}"
  move "$RING_OLD" "$RING_NEW"
  back systemctl daemon-reload
  for unit in service timer; do
    move "$UNITS/$OLD-backup.$unit" "$UNITS/$NEW-backup.$unit"
    edit "$UNITS/$NEW-backup.$unit" "${paths[@]}" "s#\b${OLD^}\b#${NEW^}#g"
  done
  move "$STAMPS/stamp-$OLD-backup.timer" "$STAMPS/stamp-$NEW-backup.timer"
  systemctl daemon-reload
  move "$KEY_OLD" "$KEY_NEW"; move "$KEY_OLD.pub" "$KEY_NEW.pub"
  for f in .ssh/config .gitconfig .bashrc .bash_aliases .profile; do
    if grep -qsF "$OLD" "$WHO_HOME/$f"; then edit "$WHO_HOME/$f" "${paths[@]}"; fi
  done
  edit "$THERE/.git/config" "${paths[@]}"

  say "Starting the containers"
  back env -C "$THERE" COMPOSE_PROFILES='*' docker compose down
  start "$THERE" >>"$LOG" 2>&1
  if $timer_was_on; then
    back systemctl disable --now "$NEW-backup.timer"
    systemctl enable --now "$NEW-backup.timer" >>"$LOG" 2>&1
  fi
  FINISHED=true
  rm -f -- "${COPIES[@]}"          # this script's own copies
  report "$fetched" "$timer_was_on"
}

# --- Report ------------------------------------------------------------------
report() {
  set +e
  local i s up ok=true left
  say "Waiting for Home Assistant (up to 4 minutes)"
  for ((i = 0; i < 48; i++)); do
    curl -fs -m 4 -o /dev/null "http://127.0.0.1:8123/manifest.json" && break
    sleep 5
  done
  echo
  if ((i < 48)); then echo "OK   Home Assistant answers"; else echo "LOOK Home Assistant doesn't answer yet"; ok=false; fi
  up=$(docker ps --filter "label=com.docker.compose.project=$NEW" --format '{{.Label "com.docker.compose.service"}}')
  for s in "${RUNNING[@]}"; do
    if grep -qx "$s" <<<"$up"; then echo "OK   $s is running"; else echo "LOOK $s isn't running"; ok=false; fi
  done
  if [[ $2 == true ]]; then
    if systemctl is-active --quiet "$NEW-backup.timer"; then echo "OK   the nightly backup is scheduled"; else echo "LOOK the nightly backup isn't scheduled"; ok=false; fi
  else
    echo "note the nightly backup wasn't switched on, and still isn't"
  fi
  if "$THERE/scripts/backup.sh" --check; then echo "OK   the backup finds its folder and settings"; else echo "LOOK the backup's settings, above"; ok=false; fi
  if [[ $1 == true ]]; then
    if can_fetch "$THERE"; then echo "OK   the server can still get updates from GitHub"; else echo "LOOK the server can't reach GitHub"; ok=false; fi
  else
    echo "note GitHub couldn't be reached before the rename either"
  fi
  # File names only. History, logs, backups and the record of decisions keep it.
  left=$(grep -rlIsi -D skip --exclude-dir=.git --exclude-dir=backups --exclude-dir=log --exclude='*.db*' --exclude='*.log*' \
    --exclude=decisions.md -e "$OLD" "$THERE" "$CONF_NEW" "$UNITS/$NEW-backup."* 2>/dev/null)
  if [[ -n $left ]]; then echo "note \"$OLD\" is still written in:"; sed 's/^/       /' <<<"$left"; else echo "OK   \"$OLD\" is written nowhere else in the folder"; fi
  echo
  if $ok; then echo "Done. The folder is now $THERE, so first: cd $THERE"; else echo "Renamed, but look at the lines marked LOOK."; fi
  echo "To go back: sudo $THERE/scripts/rename-home.sh $OLD --go"
}

main "$@"
exit
