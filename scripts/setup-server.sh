#!/usr/bin/env bash
# Installs the weekly dblp update on the server. No root needed; safe to run again.
#   ssh tsg bash -s -- <owner>/<repo> < scripts/setup-server.sh
# The first run prints a deploy key. Add it to the GitHub repository with write access
# (Settings -> Deploy keys), then run this again.
set -euo pipefail

main() {
  local repo=${1:?usage: setup-server.sh <owner>/<repo>}
  local dir=$HOME/janthoma-website key=$HOME/.ssh/janthoma_website_deploy
  local hosts=$HOME/.ssh/janthoma_website_known_hosts log=$HOME/janthoma-website.log
  local cmd url=git@github.com:$repo.git

  for cmd in git node flock crontab; do
    command -v "$cmd" >/dev/null || { echo "$cmd is missing" >&2; exit 1; }
  done

  # This key can only access this one repository.
  [[ -f $key ]] || ssh-keygen -q -t ed25519 -N '' -C "tsg: janthoma.de publications" -f "$key"
  # GitHub's published host key (https://api.github.com/meta)
  echo "github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl" > "$hosts"
  local ssh="ssh -F /dev/null -i $key -o IdentitiesOnly=yes -o BatchMode=yes -o UserKnownHostsFile=$hosts"

  if ! GIT_SSH_COMMAND=$ssh git ls-remote -q "$url" HEAD >/dev/null; then
    echo "No access to $repo yet. Add this deploy key with write access, then run again:"
    cat "$key.pub"
    exit 1
  fi

  [[ -d $dir/.git ]] || GIT_SSH_COMMAND=$ssh git clone -q "$url" "$dir"
  git -C "$dir" remote set-url origin "$url"
  git -C "$dir" config core.sshCommand "$ssh"

  # Mondays 05:15. Other cron jobs are kept.
  local tag="# janthoma.de publications" old
  old=$(crontab -l 2>/dev/null || true)
  { [[ -z $old ]] || grep -vF "$tag" <<< "$old" || true
    echo "15 5 * * 1 flock -n $dir/.git/update.lock $dir/scripts/update-publications.sh >> $log 2>&1 $tag"
  } | crontab -

  "$dir/scripts/update-publications.sh"
  echo "Installed. Log: $log"
}

main "$@" < /dev/null
