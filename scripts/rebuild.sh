#!/bin/sh
# Rebuilds the local production server and restarts it on port 3171. Used while reviewing.
# Stops only the server this script started (its id is kept in .local-server.pid).
cd "$(dirname "$0")/.." || exit 1
if [ -f .local-server.pid ]; then kill "$(cat .local-server.pid)" 2>/dev/null; fi
ADAPTER=node SITE_ENV=preview npx astro build 2>&1 | grep -E "ERROR|rror:|✗|Not ready|Complete" | head -20
HOST=localhost PORT=3171 nohup node ./dist/server/entry.mjs > "${SERVER_LOG:-/dev/null}" 2>&1 &
echo $! > .local-server.pid
sleep 1.5
curl -s -o /dev/null -w "server %{http_code}\n" http://localhost:3171/
