---
title: "Attack Tracking (Threats)"
sidebar_label: "Threats"
description: "elchi follows attacks on each service by itself: it opens an attack when a kind of suspicious traffic rises well above the service's normal level, ends it after ten calm minutes, shows where it came from and computes the Shield measures that would stop it."
sidebar_position: 2.9
tags: [operations, security]
---

**Observability → Threats** lists the attacks elchi followed by itself. A background tracker on the controller
reads, every minute, the suspicious traffic the collector (API discovery) and Shield record for each listener.
It opens an **attack** when one kind of that traffic rises well above the listener's normal level. It ends the
attack after ten calm minutes. Nobody has to ask.

An attack is **one listener and one kind**. When a scan and a brute force hit the same service at the same
time, they are two attacks.

:::info What it needs
The tracker runs when ClickHouse is configured (`CLICKHOUSE_URI`). It follows the listeners that have
**API discovery** (access logs to the collector) or **Shield** on. A listener with neither is not followed, and
the list does not say so: an empty list means no attack on the services that are followed.

Sources are the client addresses Envoy reports. Behind a load balancer they are right only when the listener
uses the client's address (`use_remote_address` and the trusted hops); otherwise every request seems to come
from the balancer. See [Production checklist](/administration/production-checklist).
:::

## Kinds

| Kind | What counts |
|---|---|
| **Brute force** | Repeated failed sign-ins (401/403 on credential submissions), as the collector flags them: 10 or more from one consumer, or 20 or more from one anonymous IP that are at least half of its attempts. |
| **Scan** | Probing for paths: 20 or more 404/405 answers a minute from one anonymous source (IP and user agent) that are at least half of what it sent; scanner user agents; paths that exist only to be probed (`.env`, `.git`); Shield bot blocks. A request with a consumer, a known crawler and a monitor are never counted as a scan. |
| **Flood** | More requests than allowed: Shield rate-limit blocks (and the collector's rate flags where they are on). A client over a per-tenant quota counts too. |
| **Bad credentials** | Requests Shield refused for a missing or wrong API key, JWT or signature. A key rotation or an identity provider outage shows here too. |
| **Enumeration** | A consumer walking many object ids with refusals among them (BOLA), and anonymous requests that succeeded on a privileged surface such as admin or data export (BFLA). |
| **Threat intelligence** | Sources on a threat feed, and Shield IP reputation blocks. |
| **Account abuse** | The same signed request accepted again (replay), and one consumer on two continents (impossible travel). |
| **WAF** | Shield WAF (Coraza / OWASP CRS) findings, blocked or let through in detect mode. |

## When an attack opens and ends

For every listener and kind, the tracker learns the normal level: a baseline per minute, and the kind's
normal share of the listener's requests. Both start from the median of a 30-minute warm-up, then follow the
traffic slowly. Minutes of an open attack never feed them, so an attack cannot make itself look normal.

- **Opens** when the count reaches the larger of a floor (10 a minute; 20 for brute force) and **3 ×** the
  baseline for 2 minutes in a row (1 minute for a flood), and its share of the listener's requests is at least
  **2 ×** the normal share. A count that rose only with the traffic (a campaign, a busy hour: the same share)
  opens nothing.
- **Ends** after **10** minutes below the larger of half the floor and 1.5 × the baseline. The attack ends at
  its last hot minute. Its requests are those up to that minute: the calm minutes after it are not counted.
- Turning the tracker or a kind off in **Settings** ends its open attacks at their last hot minute.

The tracker reads closed minutes, 2 minutes behind the clock. It catches up after a restart (up to an hour).
With several controllers, one of them runs it (a lease). That controller keeps the state in memory and
stores only what decides an attack every minute; the baselines are stored about every 10 minutes.

Measured on one project with 1000 listeners (20 requests a minute each, 8 kinds) on ClickHouse 24.8:

| Work | Time |
|---|---|
| A minute's pass: ClickHouse read (3 closed minutes, every listener) | about 60 ms |
| A minute's pass: state in MongoDB | about 25 ms, about 800 writes |
| Catching up an hour | about 250 ms |
| An attack's sources, paths, samples; a source's day of history | 10–50 ms each |

Each start and end is written to the **audit log** as `ATTACK_STARTED` / `ATTACK_ENDED` (user `system`), so the
[syslog forwarder](./audit-and-syslog.md#attacks-and-incidents) carries them to your SIEM. elchi sends no e-mail
or chat message itself. The header shows a badge while an attack is
going on.

## Settings and roles

**Settings** on the Threats page holds the project's thresholds: tracking on or off, how many times the normal
level a minute must reach (3 by default), how many calm minutes end an attack (10), and per kind whether it is
followed, its floor and its start minutes. A change applies from the next minute and is audited as
`THREAT_SETTINGS`. The settings and the attacks are not part of a project
[backup](/administration/backup-restore).

| | Viewer, Editor | Admin, Owner |
|---|---|---|
| See attacks | Of the listeners they may read | Every one of the project |
| Change the settings, calibrate | No | Yes |
| Open a measure as a Shield draft | No | Yes |

## The attack page

| Part | What it shows |
|---|---|
| **Status** | *Active*, *Calming down* (no hot minute lately: it ends after the calm minutes, in case it comes back) or *Ended*. The duration runs to the last hot minute. |
| **Requests a minute** | Per minute: requests that reached the upstream and requests Shield blocked, with the threshold that opened the attack and the normal level. |
| **Reached the upstream** | The share Shield did not stop. A warning shows when more than half of it got through. |
| **What would stop it** | elchi's measures (below), each with what it would have stopped and what it would cost. |
| **The AI's reading** | On a button: a model explains the attack and ranks elchi's measures (below). |
| **Where it came from** | The sources: requests, busiest minute, blocked, answers (2xx/4xx/5xx), client family, country, consumer. |
| **What it hit** | The paths and hosts. |
| **Shield's rules on it** | The rules Shield decided with, and their OWASP CRS family (942 SQL injection, 941 XSS, …). |
| **Sample requests** | Up to 50 of its requests. Each has a **Trace** link to its request in Logs. |

The sources, paths and samples are read when the attack opens, every 5 minutes while it runs, and once after it
ends. They are kept with the attack, so the page still shows them after ClickHouse's 7 days. Attacks are kept
for 180 days.

## What would stop it

elchi computes the measures from the attack's own requests and the same sources' and path's other traffic.
A measure the evidence does not support is shown as **not recommended**, with the reason. When Shield already
blocked 95 % or more of the attack, no measure is offered.

| Measure | Shield setting | Offered when |
|---|---|---|
| **Deny the sources** | `ip_reputation.deny_cidrs` | A source sent at least 5 % of the attack. A source whose other traffic is more than 20 % of its requests, or that serves 3 or more consumers, is left out: it may be a NAT, a proxy or a real user. Private addresses are flagged. |
| **Rate-limit each IP on the attacked path** | `rate_limit` (key `ip`) on a route for the path | Brute force, flood, enumeration, account abuse. The limit is twice the busiest minute any other IP had on that path the day before (at least 5 a minute), with a burst of at least 5 so a person can retry. It is offered only when the attack's top source was faster than the limit. What it would have stopped counts the limit and burst every source keeps every minute the attack ran. When no other client used the path, the risk is *medium*: the limit is not weighed against real use. |
| **Deny the scanners' user agents** | `bot.user_agent.deny_substrings` | Scanner products that got through Shield, by the product name their User-Agent header carries (`sqlmap/`, `Nikto/`). A scanner whose header carries no such name is left out, and crawlers and link previews are never denied by name. A scanner you run yourself is stopped too. |
| **Block mode on the route** | `mode: block` | WAF findings that passed in detect or shadow mode (risk: check the rules' hits for false positives first). |

**Open as Shield draft** (Owners and Admins) opens the measure in the Shield policy editor as an
**unsaved** change. It goes into the policy whose domain covers the attacked host. elchi never creates a policy
from an attack: when no policy covers the host, or a policy cannot be read, no draft is opened.

Shield **replaces** an `engines` block at each scope (it does not merge it), so the draft copies the engines
already in effect there and adds the measure:

- A rate limit or block mode goes on a route for the attacked path and method. A new route starts from a copy
  of the policy of the route that takes the request today, so the WAF and other engines stay. An existing
  per-IP limit keeps its settings (the header it reads the client from).
- A host-wide measure goes into every engines block of the domain.

The summary says what was copied: later changes of the defaults or of that route do not reach the copy.

elchi refuses a draft, with the reason, when it cannot show the draft is safe:

- the path is excluded by any policy;
- the route that takes the request has header, content-type or case conditions;
- a new regex route could take other paths (another regex route in the domain, or a more specific route under
  the same path);
- a rate limit with another key (host, header) is in effect;
- the request runs in detect, shadow or off mode, or its request pipeline is set by hand: the measure would
  not stop anything;
- the path has a part that is not an id, or the method is not one Shield routes take.

The editor's simulator then checks that the measure reaches the attacked request. Use **Check** to validate
the draft with elchi-shield's own validator, then **Save to staging**. Production changes only when you
**Activate** the set (see [Staging](../shield/staging.md)).

## The AI's reading

With an AI gateway marked **Use from elchi** for the project, **Ask the AI** has a model explain the attack:
- a headline;
- findings that cite the sources, paths, rules and measures;
- next steps.

The model may rank elchi's measures and explain them. It cannot add a measure of its own or change their
parameters, and every id it cites must be in the attack's evidence. The reading is kept with the attack and
audited as `AI_ATTACK_BRIEF`. Without a gateway the page works the same, without this panel.

## In the incident room

When you **Investigate** a service, the [incident room](./incidents.md) lists the attacks that overlap its
window under **Attacks on this service**.

elchi's summary names an attack that began within 10 minutes before the rise or ran across it. It links the
attack and offers a step to it: the step goes to the attack whose requests reached the upstream most. An
attack is named beside the cause; it never changes the verdict.

## API

| Method | Path | |
|---|---|---|
| GET | `/api/v3/threats/attacks?project=&status=active\|ended&listener=` | Attacks the caller may read (listener rights). |
| GET | `/api/v3/threats/attacks/:id?project=` | One attack with its minutes, sources, samples and measures. |
| GET | `/api/v3/threats/active?project=` | How many are going on. |
| GET / PUT | `/api/v3/threats/settings?project=` | The project's tracker settings: on/off, per-kind floor, factor, quiet minutes (PUT: Owner/Admin, audited). |
| GET | `/api/v3/threats/calibrate?project=&listener=&days=` | One listener's per-kind per-minute distributions over up to 7 days, to set the thresholds (Owner/Admin). |
| POST | `/api/v3/ai/attacks/:id/brief` | The AI's reading (streams with `Accept: text/event-stream`). |
