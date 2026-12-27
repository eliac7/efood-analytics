# e-food probe (`GET /api/debug/efood-probe`)

A temporary diagnostic endpoint that sends a fixed matrix of requests to e-food
and reports what each one came back as. It exists to answer one question
precisely: **what exactly is Cloudflare blocking from this host — the IP, the
path, the method, the headers, the body, or the HTTP version?**

## Enabling it

The route is a plain 404 unless `PROBE_TOKEN` is set, so it can never be
exposed by accident:

1. Set `PROBE_TOKEN` to a long random string (Render → Environment → add
   secret).
2. Deploy this branch.
3. Call it with the token in a header (prefer the header over `?token=` so the
   secret does not end up in access logs):

```powershell
$h = @{ 'x-probe-token' = $env:PROBE_TOKEN }
(Invoke-WebRequest -Uri "https://<your-render-service>/api/debug/efood-probe" -Headers $h -TimeoutSec 180).Content |
  ConvertFrom-Json |
  Select-Object commit, node, egressIp, durationMs,
    @{n='cases';e={$_.cases | Select-Object id, status, verdict, transport, elapsedMs}} |
  Format-List
```

Locally, from a residential IP (useful as the comparison baseline):

```powershell
$env:PROBE_TOKEN = "local-probe-test"
npm run dev --prefix backend
# then call http://localhost:5000/api/debug/efood-probe with the header above
```

## Running a subset

A full run makes 18 sequential requests (about 10–25 s normally, up to ~2 min
if e-food stops responding) and sends **one** fake login attempt with a
non-existent account. The `login-post-curl` case shells out to the system
`curl` (bundled in Render's build image and in Windows 10+); if it is missing
that one case reports `network-error` with `ENOENT` and nothing else breaks. To re-test only the interesting cases:

```
GET /api/debug/efood-probe?cases=login-post-browser,login-post-fake-creds,missing-path-post
```

Valid ids: `egress-ip`, `account-baseline`, `login-get`, `login-post-minimal`,
`login-post-browser`, `login-post-fake-creds`, `login-post-form`,
`login-post-repeat`, `login-path-trailing-slash`, `login-path-double-slash`,
`login-path-dot-segment`, `login-path-encoded`, `login-path-case`,
`missing-path-post`, `www-home-get`, `www-login-post`, `login-post-http2`,
`login-post-curl`. An unknown id returns 400 plus the list of valid ids.

## The cases

| id | isolates |
| --- | --- |
| `egress-ip` | which IP the host egresses with |
| `account-baseline` | a GET that already works from Render (control group) |
| `login-get` | the login **path** without the POST method |
| `login-post-minimal` | POST login with only `Content-Type` + `User-Agent` |
| `login-post-browser` | the exact headers production sends (no credentials) |
| `login-post-fake-creds` | production shape with a non-existent account |
| `login-post-form` | `application/x-www-form-urlencoded` content type |
| `login-post-repeat` | whether a first success is followed by a ban (rate trigger) |
| `login-path-trailing-slash` | `/user/login/` — literal-path WAF match |
| `login-path-double-slash` | `/user//login` |
| `login-path-dot-segment` | `/user/./login` |
| `login-path-encoded` | `/user/%6Cogin` — percent-encoding evasion |
| `login-path-case` | `/user/Login` — case sensitivity |
| `missing-path-post` | a POST to a path e-food does not have (path-specific rules) |
| `www-home-get` | the `www.e-food.gr` host instead of `api.` |
| `www-login-post` | the older `www` login endpoint |
| `login-post-http2` | HTTP/1.1 vs HTTP/2 (browsers use HTTP/2) |
| `login-post-curl` | system `curl` vs Node — different TLS/JA3 fingerprint |

## Reading the results

`verdict` is derived from status, `server`, `cf-mitigated` and the body:

| verdict | meaning |
| --- | --- |
| `json` | e-food's own origin answered — the request passed Cloudflare |
| `cloudflare-block` | "Sorry, you have been blocked" (error 1020) |
| `cloudflare-challenge` | "Just a moment…" / `cf-mitigated: challenge` |
| `cloudflare-other` | other Cloudflare HTML error (403/503/522…) |
| `redirect` | 3xx — `headers.location` shows where |
| `html` / `empty` / `other` | non-Cloudflare response, inspect `bodySnippet` |
| `network-error` | timeout/DNS/connect failure, see `error` |

Interpretation guide:

- **Everything blocked, including `account-baseline`** → the IP is banned
  outright; no header or library trick helps, the egress has to change.
- **Only `/user/login` POSTs blocked, other cases pass** → a WAF rule scoped to
  that path/method. Then the fix is either passing whatever it requires
  (`cf_clearance` from a solved challenge) or egressing the login from
  somewhere the rule allows.
- **`login-post-minimal` passes but `login-post-browser` is blocked** → the
  spoofed browser headers (`Origin`, `X-core-*`, `sec-ch-ua`) are what trips it;
  drop them.
- **`login-post-http2` differs from the HTTP/1.1 cases** → transport
  fingerprinting matters, so a TLS/HTTP2-impersonating client
  (`curl-impersonate`, `tls-client`) is worth trying before a full browser.
- **`cloudflare-challenge` instead of `cloudflare-block`** → a JS challenge,
  which a real browser (Playwright/FlareSolverr) can solve; a hard block cannot
  be solved by anything.
- **`login-post-repeat` succeeds then fails** → rate-triggered; slow down or
  batch.

## Removing it

Delete `backend/routes/api/debug.ts`, `backend/services/efoodProbe.ts`,
`backend/test/efood-probe.test.ts`, the `debug` import/mount in
`backend/routes/index.ts`, and `debugRouter` in `backend/types.ts` — plus the
`PROBE_TOKEN` environment variable.
