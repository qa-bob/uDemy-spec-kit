# Token mint: end-to-end JWT curl recipe for hand probes

Use this to get a real access token and poke an endpoint by hand: check a contract, reproduce a bug, see what an error body looks like before writing a test. Automated specs get tokens from the `getToken()` helper instead (see `.claude/pattern/helpers.pattern.ts`), which uses the same flow.

## Safety first

- Tokens are credentials. **Never** paste one into chat, Jira, GitHub, a commit, a test file or a log.
- Values come from environment variables. Don't type secrets on the command line, where they end up in shell history.
- Hand probes run against **test/dev environments only**, never production, unless the user explicitly says otherwise.
- Claude: never read `.env` and never `echo`/print `$TOKEN`. Ask the user to export the variables in their own shell if they aren't set. Print only status codes, claim names and expiry, never the token itself.

## Variables

| Var | Example | Notes |
|---|---|---|
| `AUTH_TOKEN_URL` | `https://auth.dev.example.com/oauth/token` | token endpoint |
| `AUTH_CLIENT_ID` | `qa-api-tests` | |
| `AUTH_CLIENT_SECRET` | *(secret)* | |
| `AUTH_AUDIENCE` | `https://api.dev.example.com` | if the provider needs one |
| `AUTH_SCOPE` | `widgets:read widgets:write` | optional |
| `API_BASE_URL` | `https://api.dev.example.com` | API under test |
| `E2E_USERNAME` / `E2E_PASSWORD` | | user flow only, if the provider allows password grant |

Load them in your own terminal: `set -a; source .env; set +a`

## 1. Mint

**Client credentials** (service-to-service; the default for API tests):

```bash
TOKEN=$(curl -fsS -X POST "$AUTH_TOKEN_URL" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data-urlencode "grant_type=client_credentials" \
  --data-urlencode "client_id=$AUTH_CLIENT_ID" \
  --data-urlencode "client_secret=$AUTH_CLIENT_SECRET" \
  ${AUTH_AUDIENCE:+--data-urlencode "audience=$AUTH_AUDIENCE"} \
  ${AUTH_SCOPE:+--data-urlencode "scope=$AUTH_SCOPE"} \
  | jq -r '.access_token // empty')

[ -n "$TOKEN" ] && echo "token minted (${#TOKEN} chars)" || echo "mint FAILED"
```

**Password grant** (a real user's permissions; only if your identity provider still allows it):

```bash
TOKEN=$(curl -fsS -X POST "$AUTH_TOKEN_URL" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data-urlencode "grant_type=password" \
  --data-urlencode "client_id=$AUTH_CLIENT_ID" \
  --data-urlencode "client_secret=$AUTH_CLIENT_SECRET" \
  --data-urlencode "username=$E2E_USERNAME" \
  --data-urlencode "password=$E2E_PASSWORD" \
  ${AUTH_SCOPE:+--data-urlencode "scope=$AUTH_SCOPE"} \
  | jq -r '.access_token // empty')
```

If the mint fails, rerun without `| jq ...` and `-f` to see the provider's error (usually `invalid_client`, `invalid_scope` or a wrong audience).

## 2. Inspect the claims (not the token)

```bash
jwt_claims() {
  local p; p=$(printf '%s' "$1" | cut -d. -f2 | tr '_-' '/+')
  while [ $(( ${#p} % 4 )) -ne 0 ]; do p="$p="; done
  printf '%s' "$p" | base64 -d 2>/dev/null | jq '{iss, aud, sub, scope, scp, roles, exp, exp_utc: (.exp|todate)}'
}
jwt_claims "$TOKEN"
```

Check `aud` matches the API, `scope`/`roles` include what the operation needs, and `exp` is in the future. Decoding doesn't verify the signature, so this is for inspection only.

## 3. Probe

```bash
# Happy path: status, headers and body
curl -sS -i "$API_BASE_URL/widgets?page=1&pageSize=5" \
  -H "Authorization: Bearer $TOKEN" -H "Accept: application/json"

# Status code only
curl -sS -o /dev/null -w '%{http_code}\n' "$API_BASE_URL/widgets/$(uuidgen)" \
  -H "Authorization: Bearer $TOKEN"

# POST with a body; pretty-print the response
curl -sS -X POST "$API_BASE_URL/widgets" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"probe-widget","priceCents":100}' | jq .

# Auth negatives (see negative-patterns.md)
curl -sS -o /dev/null -w 'no token: %{http_code}\n'  "$API_BASE_URL/widgets"
curl -sS -o /dev/null -w 'garbage:  %{http_code}\n'  "$API_BASE_URL/widgets" -H "Authorization: Bearer not.a.jwt"
curl -sS -o /dev/null -w 'tampered: %{http_code}\n'  "$API_BASE_URL/widgets" -H "Authorization: Bearer ${TOKEN%?}x"

# SSE endpoint: -N disables buffering (see sse-streaming.md)
curl -sS -N "$API_BASE_URL/widgets/events" \
  -H "Authorization: Bearer $TOKEN" -H "Accept: text/event-stream" --max-time 15
```

## 4. Clean up

```bash
unset TOKEN
```

Delete anything you created during the probe. Anything you learned that should stay true goes into a spec, not a note.
