---
title: "Shield Security Events Feed"
sidebar_label: "Security Events"
description: "The per-event feed of what Shield blocks and detects across a project's Envoy edges, stored in ClickHouse: filters, facets and the redaction model."
sidebar_position: 3
---

**Shield → Security Events** is a project-scoped, filterable feed of the individual audit events Shield's edges emit — every block, detect-mode and shadow-mode finding, every enforced DLP redaction, plus a sample of allowed traffic. Events flow from each edge sidecar to the **central ClickHouse** table (`elchi_shield_audit`) and are served to the UI through the backend (`/api/v3/shield/events`). The tab is gated to **Admin** and **Owner** roles.

Where the [Overview dashboard](/shield/ui/overview-dashboard) shows rates and trends, this feed answers the forensic question: *which request, on which edge, was blocked by which engine and rule, and why*.

## What an event contains — and what it never contains

Each row carries the event metadata only: timestamp, action, severity, engine, rule id, policy id, method, host, path, response status code, the edge identity (instance, node id, listener), request id (Envoy `x-request-id`), processing phase and direction, the active config version, and a short reason string.

Edges running **elchi-shield 1.2.0 or newer** add the **scoring trail** of the Coraza WAF: for a CRS decision the `rule_id` is only the blocking-evaluation rule (`949110` inbound, `959100` outbound — "anomaly score exceeded"), so the event also lists **which rules filled the score** — each with its id, message template, severity, the points it added, how many variables it matched, its paranoia level and rule file — plus the request's **anomaly score** and the **threshold** in force. The trail is rule metadata only; the matched data (the payload) is never exported. Allowed requests carry it too: a request that scored 3 against a threshold of 5 is recorded as `allow` with its rule and `3/5`.

Edges running **elchi-shield 1.3 or newer** also name **what each rule matched** — the variable, never its value: `ARGS:id`, `ARGS:json.user.password`, `REQUEST_HEADERS:user-agent`. A name that could itself carry data is cut back: a `*_NAMES` collection keeps only the collection (there the "key" is the matched content, e.g. a payload sent as a parameter name), and a key that is not name-shaped (letters, digits, `_ . - [ ]`, at most 64 characters, at least one letter) or that looks like an email, a card number or a token becomes `*` (`ARGS:*`). At most 8 names per rule.

**Allow requests like this…** on a blocked request turns a false positive into a fix. A CRS block is a sum: every rule that added points has to skip what it matched, or the next such request is blocked again. The dialog therefore picks all of them, each with the fields it matched, and tells you whether such a request would then pass:

- **What**: untick a rule or a field that should stay checked. An entry of a list (`json.messages.1.content`) covers every entry of that list. When the event names no field a rule can skip, the whole rule is turned off on that path. A rule that enforces a [policy setting](/shield/engines/coraza-waf#crs-policy-settings) (a content type, a method, a file extension) says which setting to change instead.
- **Where**: exactly the event's path; when a part of it is one object's id (`/api/orders/1842`), every path starting with what comes before it (`/api/orders/`); or everywhere. The whole rule can only be turned off on a path.

The policy whose WAF decided the event opens with the [rule exceptions](/shield/engines/coraza-waf#rule-exceptions) added to that WAF — the route's, the domain's or the project defaults' — unsaved: review it, save to staging, activate. An exception the policy already has is not added twice. If the policy changed since the event (the route or the WAF is gone), the dialog says so instead. **Add exception…** on one matched rule opens the same dialog with only that rule picked.

There is no such button for a rule that refuses a request by itself (`200002`: a body that is not valid JSON or XML): the client has to send a valid body.

:::info[The redaction model]
Audit events **never contain header or body values** — no tokens, cookies, payloads, or query strings. The **path is stored query-stripped**, and engine reason strings are structured descriptions, never request content. The client is recorded as a **network, never an address**: `203.0.113.0/24`, or a `/48` for IPv6 (elchi-shield after 1.6.2). What lands in ClickHouse is enough to attribute and investigate a finding, and nothing that leaks the request itself.
:::

Two things to remember when reading counts:

- **Findings are always audited** — every block, detect and shadow event is recorded; redact events (enforced DLP redactions) are capped per edge at 50/s by default, as a redacting route rewrites every matching response.
- **Allowed traffic is sampled** (per-policy `sampling_rate`, 5% by default, plus an optional global cap), so `allow` rows are a sample, not a total. Use the [Overview dashboard](/shield/ui/overview-dashboard) or Prometheus metrics for exact request tallies.
- Rows expire from ClickHouse by TTL (7 days by default) — see [Metrics, Audit & Health](/shield/observability) for the schema and retention.

## Filters

The filter bar drives both the feed and the summary, server-side:

- **Time range** — quick relative ranges from *Last 15 minutes* to *Last 30 days*, or a custom range with times. A relative range is **live**: Refresh (and the Live auto-refresh) slides the window forward to "now". Manually editing the range pins it, and refreshes re-query the same fixed window.
- **Engine** — one of the engines that produced findings (the dropdown is built from real data in the window; e.g. `coraza`, `jwt`, `bot`, `ratelimit`, `ipreputation`, `dlp`, `body_size`, `body_decode`, `anomaly`, …).
- **Action** — `block`, `detect`, `shadow`, `redact` (a [DLP](/shield/policies/dlp) redaction in block mode: the request was allowed with the named kind masked; shield v1.3.2+), or `allow`.
- **Severity** — `critical`, `high`, `medium`, `low`, `info`.
- **Edge (node)** — a specific edge's node id.
- **Findings only** — on by default: keeps blocks, detections and shadow findings and — on edges that record the scoring trail — the **allowed requests that scored under the threshold** (they are findings too); the clean, sampled allow stream is hidden. Switch it off to see that stream.
- **Rule** — set by clicking a rule in the **Top rules** card (or the `rule=` query parameter): events *involving* that rule, i.e. rows whose `rule_id` it is **or** whose scoring trail contains it — so `942100` finds the CRS blocks it scored in, whose `rule_id` is `949110`.
- **Domain** — set by a rule count in the WAF Studio (or the `pol=` query parameter, the domain's hosts joined by `,` followed by `|`): the events the domain's policies decided, its routes included. Remove it with its chip.
- **Quick search** — a client-side filter on host / path / request id, applied to the currently loaded page only (paging is collapsed while a search is active).

Draft filter edits are applied with **Apply** (the button lights up when the draft differs from what's active); **Clear** returns to the defaults.

## Summary, chart, and facets

Above the feed:

- **Summary cards** — Total, Blocked, Detected, Shadow and Redacted counts for the filtered window, computed server-side from `engine × action × severity` groups over the same filter as the feed (so the total is exact, not an estimate).
- **Activity over time** — a stacked area chart with one series per action, bucketed over the window.
- **Top engines** — the engines producing the most events in the window.
- **Top rules** — the rules behind the window's decisions, ranked by the events they took part in: for the WAF the CRS rules that filled the anomaly score (from the scoring trail), for the other engines their rule id. Click a rule to filter the feed on it. Empty until the edges run shield 1.2.0+.

The engine and edge dropdowns are **facets**: they list the distinct values actually present in the selected time window, so you never filter on an engine that produced nothing.

## The feed

The table pages 50 events at a time, newest first: time, action, severity, engine, the request (`method host+path`, and `from` the client's network), status code, reason (with the rule id in the tooltip; on a trail-carrying event a chip such as `3 rules · 25/5` — rules that scored, score over threshold), and the edge. Expanding a row reveals the remaining fields — request id, client network, policy id, rule id, node id, listener, instance, phase, direction, config version, and the full reason — each copyable for cross-referencing with edge logs (the request id matches the `request_id` in Shield's per-request decision log).

**One network on every 429?** Then Shield most likely sees your load balancer instead of your clients, and they all share one rate limit. Set `xff_num_trusted_hops` on the listener's HTTP Connection Manager to the number of proxies in front — see [Rate limiting](/shield/engines/rate-limit).

The expanded row also shows **Matched rules** when the edge recorded them:

- a header `score N / threshold M`; `under threshold` on an allowed request that scored, or `blocked directly by rule <id> (no anomaly score)` when a rule denied on its own (for example `200002`, Coraza's "Failed to parse request body" — a `deny` that writes no score, so the total can be `0/5` on a block);
- one line per rule: id, severity, the points it added (`+10 (×2)` when the rule matched two variables — the CRS scores once per matched variable, so the lines add up to the score), paranoia level, message and file; a `deny` badge instead of points for a rule that blocked directly;
- `no CRS rule matched` on a clean, sampled allow; `not recorded by this edge (shield < 1.2.0)` for rows written by older edges.

- **Live** — a toggle that auto-refreshes every **15 seconds** while the tab is visible, sliding a relative window forward each tick.
- **CSV** — exports the filtered result set (up to 500 rows) client-side, with the trail as `matched_rule_ids` (`;`-separated), `anomaly_score` and `anomaly_threshold` columns, and `client_net`. Only the redacted fields are exported, and cells are neutralized against spreadsheet formula injection.

## When to use it vs the Overview dashboard

Reach for **Security Events** when you have a *what happened* question: verifying that a new policy blocks the right things, tracing a user-reported 403 by request id, reviewing what a shadow-mode policy would have blocked before enforcing it, or pulling evidence for an incident. Reach for the **[Overview dashboard](/shield/ui/overview-dashboard)** when you have a *how much / how healthy* question — rates, latency, and edge health. The two are designed as a pair: spot the spike on Overview, explain it here.

To see attacks rather than single events (when one began and ended, its sources, how much reached the upstream and what would stop it), open **[Threats](/observability/threats)**.
