#!/usr/bin/env bash
# Step 8 — frontend automated checks (run from frontend repo root)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_URL="${BACKEND_URL:-http://localhost:8080}"
FAILURES=0

red() { printf '\033[31m%s\033[0m\n' "$*"; }
green() { printf '\033[32m%s\033[0m\n' "$*"; }
section() { printf '\n\033[1m== %s ==\033[0m\n' "$*"; }

fail() {
  red "FAIL: $*"
  FAILURES=$((FAILURES + 1))
}

pass() {
  green "PASS: $*"
}

section "Frontend env"
if [[ -f "$ROOT/.env.local" ]]; then
  if grep -q 'APP_DATA_MODE=api' "$ROOT/.env.local" 2>/dev/null; then
    pass "APP_DATA_MODE=api in .env.local"
  else
    fail ".env.local exists but APP_DATA_MODE is not api (required for integration QA)"
  fi
else
  fail "Missing .env.local — copy from .env.example and set APP_DATA_MODE=api"
fi

section "Frontend lint"
if (cd "$ROOT" && npm run lint); then
  pass "npm run lint"
else
  fail "npm run lint"
fi

section "Frontend production build (required)"
if (cd "$ROOT" && npm run build); then
  pass "npm run build"
else
  fail "npm run build"
fi

section "Live API smoke (optional — requires running backend)"
if curl -sf "${BACKEND_URL}/health" >/dev/null 2>&1; then
  pass "GET ${BACKEND_URL}/health"
  STATUS_NO_AUTH=$(curl -s -o /dev/null -w '%{http_code}' "${BACKEND_URL}/api/v1/credentials?page=1&page_size=1" || true)
  if [[ "$STATUS_NO_AUTH" == "401" ]]; then
    pass "Protected credentials list returns 401 without token"
  else
    fail "Expected 401 without token on /api/v1/credentials, got ${STATUS_NO_AUTH}"
  fi
else
  printf 'SKIP: Backend not reachable at %s (start backend repo: make run)\n' "$BACKEND_URL"
fi

section "Summary"
if [[ "$FAILURES" -eq 0 ]]; then
  green "Frontend automated checks passed."
  printf 'For backend tests, run ./scripts/qa-verify.sh in the backend repo.\n'
  printf 'Manual E2E: docs/QA_CHECKLIST.md\n'
  exit 0
fi

red "${FAILURES} check(s) failed. See docs/QA_CHECKLIST.md for full manual QA."
exit 1
