#!/usr/bin/env bash
# Show whether Vite, API proxy, and optional LaunchAgent are up.
set -uo pipefail

LABEL="com.melinkedindownloader.dev"
UID_NUM="$(id -u)"
DOMAIN="gui/${UID_NUM}/${LABEL}"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  meLinkedInDownloader — status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if curl -sf --connect-timeout 2 "http://127.0.0.1:3020/" >/dev/null 2>&1; then
  echo "  App (3020):      UP   → http://127.0.0.1:3020/"
else
  echo "  App (3020):      DOWN"
fi

if curl -sf --connect-timeout 2 "http://127.0.0.1:3020/api/health" >/dev/null 2>&1; then
  echo "  API (3020):      UP   → http://127.0.0.1:3020/api/health  (production mode)"
elif curl -sf --connect-timeout 2 "http://127.0.0.1:3021/api/health" >/dev/null 2>&1; then
  echo "  API (3021):      UP   → http://127.0.0.1:3021/api/health  (dev mode)"
else
  echo "  API:             DOWN"
fi

echo ""
PLIST="${HOME}/Library/LaunchAgents/${LABEL}.plist"
SVC_ROOT=""
if [[ -f "${PLIST}" ]]; then
  SVC_SCRIPT="$(/usr/libexec/PlistBuddy -c 'Print :ProgramArguments:1' "${PLIST}" 2>/dev/null || true)"
  if [[ -n "${SVC_SCRIPT}" ]]; then
    PLIST_REPO="$(dirname "$(dirname "${SVC_SCRIPT}")")"
    if [[ -d "${PLIST_REPO}" ]]; then
      SVC_ROOT="$(cd "${PLIST_REPO}" && pwd -P)"
    else
      SVC_ROOT="${PLIST_REPO}"
    fi
  fi
fi

if launchctl print "${DOMAIN}" &>/dev/null; then
  echo "  LaunchAgent:     LOADED (${LABEL})"
  echo "  Logs: ~/Library/Logs/melinkedindownloader/"
  if [[ -n "${SVC_ROOT}" ]]; then
    echo "  Service repo:    ${SVC_ROOT}"
    if [[ ! -d "${SVC_ROOT}" ]]; then
      echo "  ⚠ That path is missing — launchd will retry; fix the path or reinstall the agent."
    fi
  fi
  if [[ -n "${INIT_CWD:-}" ]]; then
    THIS_REPO="$(cd "${INIT_CWD}" && pwd -P)"
    if [[ -n "${SVC_ROOT}" && "${THIS_REPO}" != "${SVC_ROOT}" ]]; then
      echo ""
      echo "  ⚠ You ran this from a different folder than the LaunchAgent uses."
      echo "      npm run dev:status was started in: ${THIS_REPO}"
      echo "      Background service runs from:     ${SVC_ROOT}"
      echo "    To auto-start THIS copy, reinstall from here:"
      echo "      npm run install:service        (Vite + API, dev)"
      echo "      npm run install:prod-service   (built dist on :3020)"
    fi
  fi
else
  echo "  LaunchAgent:     not loaded (run npm run install:service to auto-start)"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
