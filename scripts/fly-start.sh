#!/bin/sh
# Starts the site on Fly with Tailscale beside it, so the board pages can reach Heher-Server, which
# is only on the tailnet.
#
# The site never waits on Tailscale: Tailscale connects in the background, and a watchdog logs it
# back in whenever it isn't connected. That matters because each machine joins as an ephemeral
# node, and the tailnet removes one that has been offline for a while, as a long-suspended machine
# is. After that the first board request can fail while it logs back in, a few seconds at most.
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
