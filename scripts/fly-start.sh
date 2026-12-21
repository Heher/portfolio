#!/bin/sh
# Starts the site on Fly with Tailscale beside it, so the board pages can reach Heher-Server, which
# is only on the tailnet.
#
# The site never waits on Tailscale: Tailscale connects in the background, so the first board
# request after a boot can fail while it logs in, a few seconds at most. A watchdog logs it back in
# whenever tailscaled reports it isn't connected.
#
# Each machine joins as an ephemeral node, which the tailnet deletes once it has been offline for a
# while. The watchdog can't catch that: a machine resumed from suspend still reports Running after
# its node is gone. That's why prod (fly.toml) keeps its machine running, and beta
# (fly-beta.toml) stops idle machines instead of suspending them.
#
# TS_AUTHKEY (a Fly secret) is a Tailscale OAuth client secret allowed to create keys for
# tag:portfolio. A plain auth key carrying that tag works too, until it expires.
set -u

if [ -n "${TS_AUTHKEY:-}" ]; then
  auth_key="$TS_AUTHKEY"
  case "$auth_key" in
    tskey-client-*\?*) ;;
    tskey-client-*) auth_key="${auth_key}?ephemeral=true&preauthorized=true" ;;
  esac

  mkdir -p /var/run/tailscale
  # mem: state: every boot is a new ephemeral node, and nothing is written to disk.
  tailscaled --state=mem: --socket=/var/run/tailscale/tailscaled.sock >/dev/null 2>&1 &

  (
    last=''
    while :; do
      state=$(tailscale status --json --peers=false 2>/dev/null \
        | sed -n 's/.*"BackendState": *"\([A-Za-z]*\)".*/\1/p')
      if [ "$state" != "$last" ]; then
        echo "[tailscale] ${state:-waiting for tailscaled}"
        last="$state"
      fi
      case "$state" in
        '' | Running | Starting) ;;
        *)
          # Outbound only: --shields-up refuses connections from the tailnet, and Fly's DNS stays.
          tailscale up --auth-key="$auth_key" --hostname="${FLY_APP_NAME:-portfolio}" \
            --advertise-tags=tag:portfolio --accept-dns=false --shields-up --timeout=30s \
            || { echo '[tailscale] login failed; retrying in 30s'; sleep 25; }
          ;;
      esac
      sleep 5
    done
  ) &
else
  echo "[tailscale] TS_AUTHKEY isn't set, so the board pages can't reach Heher-Server"
fi

exec node --import ./instrument.server.mjs server.mjs
