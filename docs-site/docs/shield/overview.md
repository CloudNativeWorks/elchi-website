---
title: "Shield: API Security Overview"
description: "Elchi Shield is an Envoy ext_proc API-security and WAF sidecar: 12 security engines enforced on the edge host, configured by files and hot-reloaded."
sidebar_position: 1
tags: [shield, security]
---

Elchi Shield (`elchi-shield`) is a **local Envoy `ext_proc` API-security / WAF engine**. It runs as a sidecar next to Envoy on each edge host, inspects request and response headers and (optionally) bodies through an ordered, Envoy-style security filter pipeline, and returns a per-request decision: **allow**, **block** (an immediate `403`), or record-only **detect** / **shadow**.

![The Shield overview — throughput, block share and latency](/img/docs/shield-overview-light.webp#gh-light-mode-only)
![The Shield overview — throughput, block share and latency](/img/docs/shield-overview-dark.webp#gh-dark-mode-only)

Envoy streams each transaction's headers and body chunks to Shield over a local socket (Unix domain socket preferred); Shield answers with allow/block/continue verdicts before the request reaches your backend.

## Where Shield sits in the stack

Shield is strictly a **data-plane sidecar** — it never runs in the central management plane, and data-plane traffic never leaves the box:

- **Downstream → Envoy → Shield → decision.** All inspection happens locally over the `ext_proc` gRPC stream. Nothing is forwarded off-box except (optionally) redacted audit events and metrics.
- **Config arrives as files.** The management plane distributes configuration only: the edge agent (`elchi-client`) writes policy files into a watched directory (`/etc/elchi/elchi-shield/conf.d`). It never calls Shield's API per config change.
- **Hot-reloaded, atomically.** Shield watches the directory, debounces changes, and swaps in a fully validated, precompiled config snapshot with a single atomic pointer swap. **Invalid config never affects live traffic** — the last valid snapshot stays active, and the failure is logged with the offending file and field.
- **Restart-safe.** On boot, Shield reloads the last valid config from disk, and it starts safely even with no config at all (empty snapshot, default posture) rather than blackholing traffic.

## The WAF is part of Shield

Elchi's web application firewall is Shield's [Coraza engine](/shield/engines/coraza-waf): Coraza with the **OWASP Core Rule Set**: the release embedded in the Shield binary, or a CRS bundle from the Elchi archive that the project pins and the edges compile without a Shield release. A new version passes an impact check first, can be tried on one edge, and an edge whose bundle drifts is reported ([CRS version](/shield/engines/coraza-waf#changing-the-crs-version-safely)). There is no separate WAF to install or configure — you turn it on in a Shield policy (`coraza: {include_owasp: true}`), next to the other engines that policy runs, and roll it out like any other engine:

- **Per host and per route** — a strict paranoia level on a payments API, the default elsewhere, nothing at all on a health check.
- **Detect → shadow → block** — watch what the CRS would block in [Security Events](/shield/ui/security-events) before it enforces, and collect noisy rule ids into `exclude_rule_ids`.
- **One pipeline** — the CRS runs together with authentication, rate limiting, bot detection, DLP and [anomaly scoring](/shield/anomaly-scoring), so one decision covers the whole request.

## The engine catalog

Beyond built-in header/body checks (required/forbidden headers, JSON validation, sensitive-data detection), a policy can run any combination of **12 pluggable security engines**. Engines are compiled per policy, so different domains and routes can enforce different things (for example, different JWT issuers per domain).

| Category | Engine | What it does |
|---|---|---|
| **Authentication** | [JWT](/shield/engines/jwt) | Bearer-JWT validation with a static HMAC or PEM public key |
| | [JWKS](/shield/engines/jwks) | JWT validation against a JWK Set (local file or remote URL) with key rotation |
| | [API Key](/shield/engines/api-key) | SHA-256-hashed keys with scope-to-path bindings |
| | [HMAC Signing](/shield/engines/hmac-signing) | Native HMAC request signing: timestamp window, nonce replay protection, body-digest binding |
| | [HTTP Signature](/shield/engines/http-signature) | RFC 9421 HTTP Message Signatures |
| | [mTLS / XFCC](/shield/engines/mtls-xfcc) | Authentication by Envoy's forwarded mTLS client-cert identity |
| **Traffic & reputation** | [IP Reputation](/shield/engines/ip-reputation) | CIDR allow/deny, threat-intel feeds, GeoIP/ASN blocking |
| | [Rate Limit](/shield/engines/rate-limit) | Per-key token-bucket limiting (`429` + `Retry-After`) |
| | [Bot Detection](/shield/engines/bot-detection) | Layered scorer: verified crawlers, UA rules, JA3/JA4 fingerprints, header heuristics |
| **Content inspection** | [Coraza WAF](/shield/engines/coraza-waf) | Full ModSecurity-style WAF with the embedded OWASP Core Rule Set |
| | [GraphQL](/shield/engines/graphql) | Query depth/alias/field/batch limits, introspection blocking |
| | [OpenAPI Validation](/shield/engines/openapi-validation) | Positive-security validation against an OpenAPI 3.x spec |

Two content protections ride alongside the engines as built-in body checks: **DLP** (block hard secrets, redact PII in place via body mutation) and **sensitive-data detection**. Engines run in the policy's order and aggregate with "most severe wins"; scoring engines can also contribute to a per-request [anomaly score](/shield/anomaly-scoring) instead of blocking individually.

## Safety posture

Shield is built to be a safe thing to put in the request path:

- **It never crashes the process.** A panic — including one inside a third-party engine — is recovered at the stream boundary; one stream fails, all others keep serving.
- **Loopback-only by design.** Non-loopback TCP binds are refused by default; the preferred transport is a Unix domain socket, local by construction. The sidecar is never exposed externally.
- **Fail-open by default.** Each policy declares an explicit fail posture (`fail_open` / `fail_close`) for inspection errors and timeouts, and the default posture when no policy resolves is fail-open — a bug in an engine never blackholes traffic globally. (A missing or invalid credential is a normal block verdict, not an error, and blocks regardless of the posture.)
- **Resource bounds everywhere.** Header-size and body-size caps, per-policy timeouts, and a process-wide in-flight body budget; over-limit bodies are blocked, never partially inspected.

## Next steps

- [How Shield Works](/shield/how-it-works) — the request pipeline, phases, structural protections, and hot reload.
- [Get Started with Shield](/shield/getting-started) — deploy your first policy in about 10 minutes.
- [Policy Model](/shield/policies/policy-model) — hosts, routes, inheritance, and precedence.
