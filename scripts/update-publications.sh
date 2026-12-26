#!/usr/bin/env bash
# Runs on the server (weekly cron job, installed by setup-server.sh).
# Fetches the publications from dblp and pushes src/data/publications.json if they changed;
# the push makes GitHub Actions rebuild and publish the site.
# Uses its own clone: local changes in it are discarded.
set -euo pipefail

FILE=src/data/publications.json

# prints "<count> <hash>" without the "fetched" timestamp, which changes on every run
summary() {
  node -e '
    const { publications: p } = JSON.parse(require("fs").readFileSync(0, "utf8"));
    console.log(p.length, require("crypto").createHash("sha256").update(JSON.stringify(p)).digest("hex"));'
}

main() {
  cd "$(dirname "$0")/.."
  echo "--- $(date '+%F %T')"
  git fetch -q origin main
  git reset -q --hard origin/main

  local old new
  old=$(git show "HEAD:$FILE" | summary)
  node scripts/fetch-dblp.mjs
  if git diff --quiet -- "$FILE"; then
    echo "ERROR: dblp could not be read" >&2
    exit 1
  fi
  new=$(summary < "$FILE")

  if [[ $old == "$new" ]]; then
    git checkout -q -- "$FILE"
    echo "no new publications"
    return
  fi
  if (( ${new% *} < ${old% *} )); then
    echo "ERROR: dblp returned ${new% *} publications instead of ${old% *}; not published." >&2
    echo "If that is right, run 'npm run dblp' and commit the file by hand." >&2
    exit 1
  fi
  git add "$FILE"
  git -c user.name="janthoma.de publications" -c user.email="noreply@janthoma.de" \
    commit -q -m "Update publications from dblp"
  git push -q origin HEAD:main
  echo "pushed: ${old% *} -> ${new% *} publications"
}

main "$@"; exit # bash has read the whole file before git replaces it
