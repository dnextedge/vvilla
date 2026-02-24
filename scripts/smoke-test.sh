#!/usr/bin/env bash
set -euo pipefail

API_URL="${API_URL:-http://localhost:4000}"
COMPOSE_CMD="${COMPOSE_CMD:-docker compose}"
USE_DB_LOOKUP="${USE_DB_LOOKUP:-1}"

GUEST_ID="${GUEST_ID:-}"
SHORT_LISTING_ID="${SHORT_LISTING_ID:-}"
LONG_LISTING_ID="${LONG_LISTING_ID:-}"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

pass() { printf "✅ %s\n" "$1"; }
warn() { printf "⚠️  %s\n" "$1"; }
fail() { printf "❌ %s\n" "$1"; exit 1; }

need_cmd() {
  command -v "$1" >/dev/null 2>&1 || fail "Missing required command: $1"
}

need_cmd curl
need_cmd python3

http_get() {
  local url="$1"
  local out="$2"
  local code
  code=$(curl -sS -o "$out" -w "%{http_code}" "$url" || true)
  [[ "$code" == "200" ]] || fail "GET $url failed with HTTP $code"
}

http_post_json() {
  local url="$1"
  local json="$2"
  local out="$3"
  local code
  code=$(curl -sS -o "$out" -w "%{http_code}" -X POST "$url" -H 'Content-Type: application/json' -d "$json" || true)
  [[ "$code" =~ ^2 ]] || fail "POST $url failed with HTTP $code; body: $(cat "$out")"
}

http_patch_json() {
  local url="$1"
  local json="$2"
  local out="$3"
  local code
  code=$(curl -sS -o "$out" -w "%{http_code}" -X PATCH "$url" -H 'Content-Type: application/json' -d "$json" || true)
  [[ "$code" =~ ^2 ]] || fail "PATCH $url failed with HTTP $code; body: $(cat "$out")"
}

lookup_ids_from_db() {
  if [[ "$USE_DB_LOOKUP" != "1" ]]; then
    return 0
  fi

  if ! $COMPOSE_CMD ps >/dev/null 2>&1; then
    warn "Skipping DB ID lookup: docker compose unavailable or not in a compose project"
    return 0
  fi

  local q_guest="select id from \"User\" where email='guest@vanisvilla.ng' limit 1;"
  local q_short="select id from \"Listing\" where type='SHORT_STAY' order by \"createdAt\" asc limit 1;"
  local q_long="select id from \"Listing\" where type='LONG_STAY' order by \"createdAt\" asc limit 1;"

  if [[ -z "$GUEST_ID" ]]; then
    GUEST_ID="$($COMPOSE_CMD exec -T postgres psql -U vvilla -d vvilla -At -c "$q_guest" 2>/dev/null || true)"
  fi
  if [[ -z "$SHORT_LISTING_ID" ]]; then
    SHORT_LISTING_ID="$($COMPOSE_CMD exec -T postgres psql -U vvilla -d vvilla -At -c "$q_short" 2>/dev/null || true)"
  fi
  if [[ -z "$LONG_LISTING_ID" ]]; then
    LONG_LISTING_ID="$($COMPOSE_CMD exec -T postgres psql -U vvilla -d vvilla -At -c "$q_long" 2>/dev/null || true)"
  fi
}

extract_json_field() {
  local file="$1"
  local expr="$2"
  python3 - "$file" "$expr" <<'PY'
import json,sys
path,expr=sys.argv[1],sys.argv[2]
with open(path) as f:
    data=json.load(f)
val=data
for p in expr.split('.'):
    if p:
        val=val[p]
print(val)
PY
}

assert_array_non_empty() {
  local file="$1"
  python3 - "$file" <<'PY'
import json,sys
with open(sys.argv[1]) as f:
    data=json.load(f)
if not isinstance(data,list) or not data:
    raise SystemExit(1)
print(len(data))
PY
}

echo "Running Vanis Villa smoke tests against $API_URL"

# 1) API docs
DOCS_HTML="$TMP_DIR/docs.html"
code=$(curl -sS -o "$DOCS_HTML" -w "%{http_code}" "$API_URL/docs" || true)
[[ "$code" == "200" ]] || fail "API docs unavailable at $API_URL/docs (HTTP $code)"
pass "API docs reachable"

# 2) Search short listings
SHORT_SEARCH_JSON="$TMP_DIR/short_search.json"
http_get "$API_URL/listings/search?type=SHORT_STAY" "$SHORT_SEARCH_JSON"
count=$(assert_array_non_empty "$SHORT_SEARCH_JSON")
pass "Short-stay search returned $count listing(s)"

# 3) Search long listings
LONG_SEARCH_JSON="$TMP_DIR/long_search.json"
http_get "$API_URL/listings/search?type=LONG_STAY" "$LONG_SEARCH_JSON"
count=$(assert_array_non_empty "$LONG_SEARCH_JSON")
pass "Long-stay search returned $count listing(s)"

lookup_ids_from_db

# Fallback IDs from search results
if [[ -z "$SHORT_LISTING_ID" ]]; then
  SHORT_LISTING_ID="$(python3 - "$SHORT_SEARCH_JSON" <<'PY'
import json,sys
with open(sys.argv[1]) as f:data=json.load(f)
print(data[0]['id'])
PY
)"
fi
if [[ -z "$LONG_LISTING_ID" ]]; then
  LONG_LISTING_ID="$(python3 - "$LONG_SEARCH_JSON" <<'PY'
import json,sys
with open(sys.argv[1]) as f:data=json.load(f)
print(data[0]['id'])
PY
)"
fi

if [[ -z "$GUEST_ID" ]]; then
  warn "GUEST_ID not found. Set GUEST_ID (or run docker seed) to enable booking/inquiry/payment tests."
  echo "Smoke tests completed with partial coverage."
  exit 0
fi

# 4) Create booking (short stay)
BOOKING_JSON="$TMP_DIR/booking.json"
check_in="$(date -u -d '+3 day' +%Y-%m-%dT00:00:00.000Z 2>/dev/null || python3 - <<'PY'
import datetime
print((datetime.datetime.utcnow()+datetime.timedelta(days=3)).strftime('%Y-%m-%dT00:00:00.000Z'))
PY
)"
check_out="$(date -u -d '+5 day' +%Y-%m-%dT00:00:00.000Z 2>/dev/null || python3 - <<'PY'
import datetime
print((datetime.datetime.utcnow()+datetime.timedelta(days=5)).strftime('%Y-%m-%dT00:00:00.000Z'))
PY
)"
http_post_json "$API_URL/bookings" "{\"listingId\":\"$SHORT_LISTING_ID\",\"guestId\":\"$GUEST_ID\",\"checkIn\":\"$check_in\",\"checkOut\":\"$check_out\",\"guests\":2,\"promoCode\":\"WELCOME10\",\"airportPickupRequired\":true,\"airportDetails\":\"LOS Airport arrival\"}" "$BOOKING_JSON"
BOOKING_ID="$(extract_json_field "$BOOKING_JSON" "id")"
pass "Booking created: $BOOKING_ID"

# 5) Initiate payment
PAYMENT_JSON="$TMP_DIR/payment.json"
http_post_json "$API_URL/payments/$BOOKING_ID/initiate" '{"provider":"PAYSTACK"}' "$PAYMENT_JSON"
PROVIDER_REF="$(extract_json_field "$PAYMENT_JSON" "providerRef")"
pass "Payment initiated with providerRef: $PROVIDER_REF"

# 6) Webhook success
WEBHOOK_JSON="$TMP_DIR/webhook.json"
http_post_json "$API_URL/payments/webhook" "{\"providerRef\":\"$PROVIDER_REF\",\"success\":true}" "$WEBHOOK_JSON"
pass "Payment webhook success accepted"

# 7) Long-stay inquiry
INQUIRY_JSON="$TMP_DIR/inquiry.json"
http_post_json "$API_URL/inquiries" "{\"listingId\":\"$LONG_LISTING_ID\",\"guestId\":\"$GUEST_ID\",\"message\":\"Need 12 month corporate lease\"}" "$INQUIRY_JSON"
INQUIRY_ID="$(extract_json_field "$INQUIRY_JSON" "id")"
pass "Long-stay inquiry created: $INQUIRY_ID"

# 8) Approve inquiry
APPROVAL_JSON="$TMP_DIR/approve.json"
http_patch_json "$API_URL/inquiries/$INQUIRY_ID/approve" '{"leaseUrl":"https://example.com/lease.pdf"}' "$APPROVAL_JSON"
pass "Inquiry approved"

# 9) Admin analytics
ANALYTICS_JSON="$TMP_DIR/analytics.json"
http_get "$API_URL/admin/analytics" "$ANALYTICS_JSON"
pass "Admin analytics endpoint reachable"

echo "🎉 Smoke tests completed successfully."
