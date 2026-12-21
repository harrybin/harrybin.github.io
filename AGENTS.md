# Project instructions

## Preview and test servers

- A preview, development, or test server is temporary and must never be exposed to the public internet unless Harry explicitly requests public exposure for that concrete run.
- Prefer a private Tailscale or local-network endpoint. Do not create account-less public tunnels such as Cloudflare Quick Tunnels or localtunnel by default.
- Every temporary server must have a hard maximum lifetime of **24 hours**. Start long-running processes with an external timeout (for example `timeout 24h ...`) rather than relying on manual cleanup.
- Every temporary server must stop no later than the next **04:00 Europe/Berlin**. When starting one, schedule a cleanup for that cutoff even if the 24-hour timeout would end later; the earlier deadline always wins.
- Before reporting a preview URL, verify that it is reachable from the intended network and that both the 24-hour limit and the 04:00 cutoff are in place.
