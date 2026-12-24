---
title: "Live Traffic View for Envoy Listeners"
sidebar_label: "Live Traffic"
description: "Watch an Envoy listener live: sampled requests flow through connection managers, domains, routes and clusters to endpoints, with rates, p99 and 5xx origin."
sidebar_position: 2.5
tags: [operations]
---

**Live traffic** draws one listener as it runs. Requests come in from their sources on the left,
meet the listener as a wall, and go on through domains, routes and clusters to the endpoints. What the
listener refuses ends at the wall. Open it from a listener's menu (right click, or the operations menu in the list)
or with the **Live traffic** button on the listener page; the Envoy version is picked like any other
per-version action. The page lives at `/traffic/<listener>`.

![Live traffic — sampled requests moving through a listener, with rates per node](/img/docs/live-traffic-light.webp#gh-light-mode-only)
![Live traffic — sampled requests moving through a listener, with rates per node](/img/docs/live-traffic-dark.webp#gh-dark-mode-only)

## Where the numbers and the requests come from

| Source | What it gives | How often |
|---|---|---|
| **Metrics** | Requests a second, response classes, p99 and healthy hosts per connection manager (by `stat_prefix`) and per cluster, averaged over the last 30 s. All series are read at one moment; a shared `stat_prefix` is counted once and stale series are left out. Rates split by an estimate are marked **≈**. | every 5 s |
| **Access log** | The newest access log lines from every proxy that runs the listener (fewer per proxy when there are many). With a [filter](#filter) on, the whole log is searched for matching requests as well. Each request is placed by its route name, host and status, and stops where Envoy ended it: no route, a filter, a redirect or direct response, no healthy host, or an endpoint timeout. | every 5 s |

With an access log on the connection manager, the header reads **Metrics + sampled requests** and
each read is played back slice by slice, in the order the requests happened; the source column shows
the clients being played. At most 40 dots start each second; on a busier listener an even share of the
requests is drawn. Without an access log, the dots follow the measured rates and
stop at the clusters — nothing is invented for routes or endpoints. Add an access log to the
connection manager to see real requests.

A TCP proxy listener shows new connections a second and bytes from the proxy's metrics; TCP has no
requests or status codes.

## Reading the map

| Element | Meaning |
|---|---|
| **Summary row** | Requests a second (with a trend), errors (4xx + 5xx), requests **answered by Shield** (blocks and rate limits), p99 latency with p50 / p90, open connections, and how many proxies answered. |
| **Per client** | The same numbers for each client that runs the listener. **Show only this client** narrows the map to it. |
| **Wall** | The listener. Each connection manager (or TCP proxy) has its own part of it, under a card with its rate, errors, Shield and certificate details. A request that is refused there — by Shield, a rate limit, RBAC, JWT — bursts where the way to its domain meets the wall, with its status and reason (`× 403 sql injection`); the same reason again is counted. One whose domain is not known hits a bare part of the wall. |
| **Ribbons** | The ways between the cards: as wide as their share of the traffic, coloured by the answers of the stage they lead to. Click one for the requests that went that way. |
| **Dots** | One request each: blue up to the wall, then in the colour of its answer. A dot waits at the last stage, longer for a slower answer. A 4xx or 5xx bursts at the card it ended at. An answer that was replaced on the way back (Shield's response checks) returns to the wall. |
| **Nodes** | Each node shows its rate and, for clusters, p99 and healthy hosts. A bar under the node splits it by response class. A cluster in trouble also lists its upstream pressure in a few words, worst first (hosts ejected, timeouts, upstream resets, connect fails, overflow, retries) and is tinted lightly when hosts are ejected or timeouts, resets, connect fails and overflow together reach 1 % of its requests. |
| **Colours** | Answers are coloured by class: 2xx, 3xx, 4xx, 5xx; in the bars, what Shield answered is blue. A node is tinted where the 5xx came from — the upstream, or the stage that answered — from 2 % and stronger from 10 %. |
| **Folded nodes** | Quiet nodes fold into **+N more**; expand them to see them (up to 60). |
| **Shield** | When Shield inspects the listener, its blocks are matched to requests by request id and marked on the map (owners and admins). |

## Node detail

Click a node — a domain, route, cluster or endpoint — for a side panel with its rate, latency
percentiles, bytes, response classes, healthy hosts and the **recent sampled requests** that went
through it. For a cluster it also lists the upstream pressure counters, per second (hover a name for
its meaning):

| Counter | Meaning (Envoy stat) |
|---|---|
| **Timeouts** | The route timeout passed before the upstream answered; Envoy answered 504 (`upstream_rq_timeout`). |
| **Upstream resets** | The upstream reset the request stream — a backend crash, restart or protocol error (`upstream_rq_rx_reset`). |
| **Cancelled** | Envoy dropped the request to the upstream, mostly because the client went away; not a fault of the backend (`upstream_rq_tx_reset`). |
| **Connect fails** | Connections to the upstream that failed or timed out (`upstream_cx_connect_fail` / `_timeout`, the larger of the two). |
| **Overflow** | Requests refused by the circuit breaker — pending queue or retry budget full (`upstream_rq_pending_overflow` + `upstream_rq_retry_overflow`). |
| **Retries** | Requests sent again by the retry policy (`upstream_rq_retry`). |

Ejected hosts are shown next to **Hosts** (*N healthy of M, K ejected*). A listener node that serves
TLS lists each **Certificate** with its days left and the **Handshake errors** rate. Each request links to **Logs**; **Follow this request on the map** highlights its path.
A selected source stays drawn while its panel is open.

![Live traffic — the detail panel of a cluster with the latest requests through it](/img/docs/live-traffic-node-light.webp#gh-light-mode-only)
![Live traffic — the detail panel of a cluster with the latest requests through it](/img/docs/live-traffic-node-dark.webp#gh-dark-mode-only)

## Filter

**Add filter** narrows the map to the requests you want to see:

| Field | Matches | Example |
|---|---|---|
| **Domain** | The host of the request, without its port | `shop.example.com`, `*.example.com` |
| **Path** | The path, without the query string | `/v1/orders`, `/v1/*` |
| **Source IP** | The first `X-Forwarded-For` address, else the peer | `203.0.113.42`, `10.0.1.*` |
| **Cluster** | The upstream cluster | `orders`, `orders-*` |
| **Endpoint IP** | The upstream host, with or without its port | `10.0.2.22`, `10.0.2.22:8080` |

- A value matches the whole field; `*` stands for any text. Several values in one filter mean any of them.
- With two or more filters, **All** keeps requests that match every one, **Any** those that match at least one.
- Only matching requests move. Cards and ribbons none of them went through are dimmed and stay in place;
  the others show how many matched. **The rates stay those of all traffic.**
- The whole access log is searched, not only the newest lines, so a rare client shows up on a busy
  listener. With **Any**, the values are looked up in turn: a match can take up to about 15 s to appear.
  A filter holds at most 6 values, which keeps the search light on the proxies.
- The filter is in the page address: copy the link to share it.
- **Filter by this**, in the panel of a source, domain, cluster or endpoint, adds it to the filter.
- **Search** narrows further by any text (`503`, `shield`, `GET`), among the requests already read.

Filters need an access log that writes the field; the page says so when it does not.

## Controls

| Control | What it does |
|---|---|
| **Add filter**, **Search** | Keep only matching requests, see [Filter](#filter). |
| **Replay slider** | Goes back to a moment of the last 5 minutes: the 30 s before it, its rates, and its sampled requests played once more. **Live** returns to now. |
| **Only with traffic** | Hides domains, routes, clusters and endpoints that carried no request. |
| **Pause** | Stops reading and playing. The page also idles when nothing moves, when the tab is hidden or the map is off screen, and with reduced motion the ribbons, numbers and filter work without moving dots. |
| **Present** | Fills the screen with the view, for a wall screen. **Esc** goes back. |
| **On the map** | The strip under the map: when the moving requests happened, by class. |

## Notes the page shows

- **Not deployed** — the listener runs on no client yet, so there is nothing to show.
- **No HTTP** — the listener has neither an HTTP connection manager nor a TCP proxy.
- **No access log** — rates come from metrics and stop at the clusters.
- **No requests in the last 30 s** — the rates are 30 s averages and are still coming down.
- Replay stops 15 s after the last new request.
