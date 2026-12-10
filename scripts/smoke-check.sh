#!/usr/bin/env bash
# Smoke-check a deployed site: every live page, a static asset, and the email
# demo's form action (with an invalid address, so no email is ever sent).
#
# Usage: scripts/smoke-check.sh https://jh-portfolio-beta.fly.dev
#
# Keep PAGES in step with app/routes.ts.

set -u

BASE="${1:?usage: smoke-check.sh <base-url>}"
BASE="${BASE%/}"

PAGES=(
  /
  /demos/tables
  /demos/onboarding
  /demos/product-page
  /demos/email-template
  /demos/tv-guide
  /demos/dashboard
  /board
  /board/clock
  /board/flights
  /board/spotify
  /board/messages
  /images/header.webp
)

failures=0
summary="${GITHUB_STEP_SUMMARY:-/dev/null}"
echo "### Smoke check: $BASE" >> "$summary"

report() {
  # $1 = ok|fail, $2 = label, $3 = detail
  if [ "$1" = ok ]; then
    echo "ok    $2 ($3)"
    echo "- ✅ \`$2\` $3" >> "$summary"
  else
    echo "FAIL  $2 ($3)"
    echo "- ❌ \`$2\` $3" >> "$summary"
    failures=$((failures + 1))
  fi
}

# Retries cover a machine that is still waking up; a 4xx is never retried.
fetch() {
  curl -s --max-time 30 --retry 3 --retry-delay 5 --retry-all-errors "$@"
}

for path in "${PAGES[@]}"; do
  status=$(fetch -o /dev/null -w '%{http_code}' "$BASE$path")
  if [ "$status" = 200 ]; then
    report ok "GET $path" "$status"
  else
    report fail "GET $path" "$status"
  fi
done

# The form action must get past React Router's origin check (Origin is the
# public https URL, as a browser sends it) and run: an invalid address makes
# the action return ok: false without sending anything.
body=$(fetch -w '\n%{http_code}' -X POST "$BASE/demos/email-template.data" \
  -H "Origin: $BASE" --data-urlencode "email=smoke-check-not-an-email")
status="${body##*$'\n'}"
if [ "$status" = 200 ] && printf '%s' "$body" | grep -q '"ok",false'; then
  report ok "POST /demos/email-template.data" "$status, action ran"
else
  report fail "POST /demos/email-template.data" "$status, expected 200 with ok: false"
fi

if [ "$failures" -gt 0 ]; then
  echo "$failures check(s) failed"
  exit 1
fi
echo "All checks passed"
