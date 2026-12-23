---
title: "Elchi Architecture: Processes, Ports, Data Flows"
sidebar_label: "Architecture"
description: "The map of the Elchi stack: the three backend processes, datastores and observability tier, the edge node, and every connection with its port and auth."
sidebar_position: 4
tags: [getting-started, architecture, reference]
---

Elchi is a **two-tier distributed system**. A **central platform** runs once — the control plane, its datastores, the observability tier, and the API-discovery collector. Every **edge node** runs Envoy plus the local agents (`elchi-client`, `elchi-shield`) and feeds telemetry back to the center.

[Core Concepts](/getting-started/concepts) is the short introduction to the three backend processes; this page is the full map — every process, every datastore, and a wire-level table of who talks to whom, on which port, with what authentication, carrying what.

## The central platform

The backend is a **three-process distributed system** (`elchi-backend`), fronted by MongoDB (the system of record) and backed by ClickHouse (API events + security audit) plus a metrics stack.

| Process | Port(s) | Owns |
|---|---|---|
| **Controller** | `8099` (REST origin, fronted by an internal Envoy on `8080`) · `50051` (gRPC) | The REST API surface (`/api/v3`, `/auth`, `/api/op`), users + RBAC, projects, MongoDB persistence, AI analysis, and WAF / GSLB / ACME management. Also runs the `CommandStream` gRPC server each edge `elchi-client` dials. |
| **Control-Plane** | `18000` (xDS) | The Envoy **ADS / VHDS** management server with snapshot caching. Edge Envoys subscribe here and apply config live, without a restart. |
| **Registry** | `9090` (gRPC) · `9091` (metrics) | Service discovery + version-routing. Controllers and control-planes register here; it routes a controller's request to the right control-plane version. |

Supporting stores and observability:

- **MongoDB** (`27017`) — the **system of record**: xDS config, users, projects, tokens, and the `api_inventory` endpoint catalog.
- **ClickHouse** (`9000` native / `8123` HTTP) — high-volume event storage: the collector's `api_events_raw` (API discovery) and Shield's security-audit events.
- **VictoriaMetrics** (`8428`) + **Grafana** (`3000`) — long-term metrics store and dashboards. The Controller also reads it for the AI assistant's fault triage.
- **OTel Collector** (`4317`/`4318` OTLP, `13133` health) — the telemetry ingest hub for Envoy stats and Shield metrics.
- **elchi-collector** (`18090` ALS gRPC, `18091` HTTP) — the passive **Envoy ALS v3** access-log sink behind [API Discovery](/api-discovery/overview).

The connection table below gives the exposure classification (loopback / internal / external) of every listener.

Every setting of the three processes (addresses, MongoDB, ClickHouse, VictoriaMetrics, the JWT secret, logging) is listed in the [Backend Configuration Reference](../administration/configuration-reference.md).

## The edge node

Every data-plane host runs the same local stack:

- **Envoy** — the data-plane proxy. Public TLS listener(s) on `443` (or `--port`); admin on `9901` (always loopback).
- **elchi-client** — the lightweight edge agent. It has **no inbound listener**; it dials **out** to the Controller's `CommandStream` (`50051`), registers the node, ships logs (Syslog / Elastic), manages BGP/FRR + networking, and runs the lifecycle commands the Controller pushes.
- **elchi-shield** — the local `ext_proc` WAF sidecar. Envoy reaches it over a **Unix domain socket** (loopback by construction); its management surface (`/healthz`, `/metrics`, `/configz`, …) is on `9001`, loopback-only unless `--allow-non-loopback`. See [Wiring Shield into Envoy](/shield/envoy-wiring).
- **Envoy → collector (ALS)** — Envoy also streams access logs to the central collector's `18090` for API discovery.

## Wire map

At a glance — the central platform, one edge node, and every connection between them:

```mermaid
flowchart LR
  Op([Operators / UI])
  subgraph Central["Central platform"]
    direction TB
    C["Controller<br/>:8099"]
    CP["Control-Plane<br/>xDS :18000"]
    R["Registry<br/>:9090"]
    COL["elchi-collector<br/>ALS :18090"]
    M[("MongoDB")]
    CH[("ClickHouse")]
    VM[("VictoriaMetrics")]
    OT["OTel Collector<br/>:4317/:4318"]
  end
  subgraph EdgeNode["Edge node"]
    direction TB
    E["Envoy"]
    CL["elchi-client"]
    S["Shield<br/>ext_proc"]
  end
  Op -->|REST / JWT| C
  C --> M
  C -->|snapshot| CP
  R -. version routing .- CP
  CP -->|xDS| E
  CL -->|CommandStream :50051| C
  C -. deploy / bootstrap / policy .-> CL
  E -->|ext_proc UDS| S
  E -->|ALS logs| COL
  COL --> CH
  COL --> M
  S -->|audit events| CH
  S -->|metrics OTLP| OT
  OT -->|remote-write| VM
  C -. fault triage reads stats .-> VM
```

**One public front door.** Externally, the whole central platform is reached through a single front Envoy TLS listener on `:443`. That one port carries the UI, the REST API, each edge client's `CommandStream` gRPC, Envoy xDS/ADS, and ALS; the registry's **ext_proc** filter inspects each incoming stream and sets the `x-target-cluster` header, which routes it to the right internal service (Controller `8099`/`50051`, Control-Plane `18000`, collector `18090`). The internal ports in the diagram and table below are therefore never internet-exposed themselves. The backends' own gRPC (`/bridge.*`) is [refused on that port](/getting-started/network-access#internal-grpc).

The table below is the exhaustive reference for the same connections. Ports are process defaults (a bare-metal systemd install remaps some). "Exposure": **loopback** (same host only), **internal** (trusted platform/edge network), **external** (client-facing).

| Protocol | Port | From → To | Auth | Carries |
|---|---|---|---|---|
| HTTPS/REST | `8099` (origin) / `8080` (Envoy front-door) | Operators, Discovery agent → Controller | JWT bearer / API token | UI + REST API (`/api/v3`, `/auth`, `/api/op`) |
| gRPC | `50051` | `elchi-client` (edge) → Controller | Client/agent token ¹ | `CommandStream` — lifecycle commands (Deploy, Bootstrap, WafVersion, Service, log/network config) |
| gRPC (xDS) | `18000` | Edge Envoy → Control-Plane | Envoy `node.id`, network-restricted ¹ | ADS / VHDS config snapshots (live, no restart) |
| gRPC | `9090` | Controller, Control-Plane → Registry | internal (network-restricted) | Register, heartbeat, snapshot-notify, version routing |
| gRPC | `18000` | Controller → Control-Plane (via Registry routing) | internal | Snapshot push |
| gRPC (ext_proc) | UDS (`/run/elchi-shield/*.sock`) | Edge Envoy → elchi-shield | Filesystem perms (loopback) | Per-request headers/body for WAF inspection → allow/block/continue |
| gRPC (ALS v3) | `18090` | Edge Envoy → elchi-collector | plain TCP, or TLS/mTLS when configured | Access logs for API discovery (`node.id` = `listener::project::ip`) |
| TCP (CH native) / HTTP | `9000` / `8123` | elchi-collector, Controller → ClickHouse | DSN credentials (`CLICKHOUSE_URI`) | `api_events_raw` writes + read-API queries; Shield audit events |
| MongoDB wire | `27017` | Controller, Control-Plane, collector → MongoDB | credentials via `MONGODB_HOSTS` / `MONGODB_USERNAME` / `MONGODB_PASSWORD` | System-of-record reads/writes; `api_inventory` |
| OTLP gRPC/HTTP | `4317` / `4318` | Envoy stats-sink, elchi-shield → OTel Collector | internal | Metrics push |
| HTTP | `8428` | OTel Collector → VictoriaMetrics | internal | Metrics remote-write |
| HTTP | `8428` | Controller → VictoriaMetrics | internal (`VICTORIAMETRICS_URL`) | Read only: the AI assistant's [fault triage](../administration/ai-assistant.md#fault-triage-why-did-5xx-rise) reads the proxies' Envoy stats (a service's errors per minute) |
| HTTP | `8053` | Controller → GSLB nodes (CoreDNS) | Signed with the zone secret | Notify-on-change (push) |
| HTTPS | `8099` (`/dns/snapshot`) | GSLB node (CoreDNS) → Controller | Signed with the zone secret (not JWT) | Zone DNS record snapshot (poll) |
| DNS UDP/TCP | `53` | Resolvers/clients → GSLB nodes (CoreDNS) | none (public authoritative) | GSLB DNS answers |
| HTTPS | `8099` (`/api/discovery`) | Discovery agent → Controller | Per-project **discovery token** | K8s cluster + endpoint sync |

¹ Neither the `CommandStream` (`50051`) nor the xDS stream (`18000`) is dialed directly by edge nodes: all edge traffic (client gRPC, xDS/ADS, ALS) arrives at the platform's public front Envoy on `:443` and is routed to these internal ports via the registry's ext_proc `x-target-cluster` header. The credential on each stream is node-identity-based; keep both ports **internal-only**, reachable solely from the front Envoy. See [Network & External Access](/getting-started/network-access).

## Node identity — `listener::project::ip` {#node-identity}

Elchi attributes every edge signal to a listener and project through a single shared convention: the **Envoy `node.id`**, formatted

```text
listener_name::project_id::listener_ip
```

(the trailing IP is optional). This one string is the canonical identity threaded across the whole edge data path:

- **elchi-shield** reads it from the ext_proc `request_attribute` Envoy sends (`request_attributes: ["xds.node.id"]`), uses the first field as the `listener` metric label, and parses `project_id` to scope audit events. See [Wiring Shield into Envoy](/shield/envoy-wiring).
- **elchi-collector** parses the same `node.id` off each ALS entry into the `project_id`, `listener_name`, and `listener_ip` columns of `api_events_raw` and the `api_inventory` unique key. See the [Collector Reference](/api-discovery/collector-reference).
- **The Registry** uses node identity for discovery and version-routing.

Because Shield's metrics/audit and the collector's inventory both key off the *same* `node.id`, a listener's WAF events and its discovered endpoints line up under one project without any extra correlation step. Set the `node.id` consistently on every edge Envoy.

## The gRPC contract — elchi-proto

The `CommandStream` and all edge agent communication share a single protobuf contract, published in **`elchi-proto`** (`github.com/CloudNativeWorks/elchi-proto`). It is consumed as a Go module (or a git submodule) so the Controller server and the `elchi-client` agent are generated from the same definitions. The `client/` package holds the service and message definitions — `client.proto` (the main service), `commands.proto` / `subcommands.proto` (command types), plus the per-subsystem messages (`register`, `identity`, `network`, `frr`, `stats`, `rsyslog`, `filebeat`, `shield`, …). Keeping the wire contract in one repo is what lets the control plane and the edge agents evolve in lockstep.

:::note
`elchi-proto` is the transport contract only. The **policy content** an edge receives (Envoy bootstrap, Envoy version, and Shield policy files) rides these messages; the message shapes live in `elchi-proto`, the semantics in the Controller and the agents.
:::

## End-to-end flows

Four representative paths tie the map together.

### a. Config change → Envoy

```mermaid
flowchart LR
  A[UI / REST] --> B[Controller]
  B -->|validate vs<br/>Envoy schemas| C[(MongoDB)]
  B -->|push snapshot| D[Control-Plane]
  D -->|ADS / VHDS xDS| E[Edge Envoy]
  E -.->|applied live, no restart| E
```

You change a resource in the UI; the Controller validates it against Envoy's protobuf schemas, writes it to MongoDB, and hands a snapshot to the Control-Plane, whose xDS stream (`:18000`) notifies every connected Envoy.

### b. Traffic → API inventory

```mermaid
flowchart LR
  Cl[Client] --> E[Edge Envoy]
  E -->|ALS v3 access log| COL[elchi-collector<br/>:18090]
  COL -->|normalize<br/>/users/123 → /users/id| N{ }
  N -->|forensic, TTL'd| CH[(ClickHouse<br/>api_events_raw)]
  N -->|endpoint catalog + risk| M[(MongoDB<br/>api_inventory)]
```

Every request Envoy serves is mirrored as an access-log entry to the collector, which normalizes the path, writes the raw event to ClickHouse, and upserts the per-operation row in the MongoDB inventory. See [API Discovery](/api-discovery/overview).

### c. Traffic → security events

```mermaid
flowchart LR
  Cl[Client] --> E[Edge Envoy]
  E -->|ext_proc UDS| S[elchi-shield]
  S -->|per-policy<br/>inspection| D{allow /<br/>block /<br/>continue}
  D --> E
  D -.->|block / detect / shadow finding| CH[(ClickHouse<br/>security audit)]
```

In parallel, Envoy consults Shield over the ext_proc socket **before** the router. Shield inspects and returns a decision; findings are written to the ClickHouse audit table (sampled for allows, always for findings). See [How Shield Works](/shield/how-it-works).

### d. GSLB DNS resolution

```mermaid
flowchart LR
  CD[CoreDNS node] -->|poll GET /dns/snapshot<br/>signed| C[Controller]
  C -->|zone records| CD
  Res[Client resolver] -->|DNS :53| CD
  C -.->|record change → notify :8053| CD
```

The GSLB CoreDNS nodes are authoritative for your zone; they poll the Controller's snapshot API on an interval and are nudged by a push notification on change. See [GSLB Nodes & CoreDNS](/gslb/nodes-coredns).

## See also

- [Core Concepts](/getting-started/concepts) — the short intro to the three processes.
- [Network & External Access](/getting-started/network-access) — the firewall checklist (egress + ingress).
- [Wiring Shield into Envoy](/shield/envoy-wiring) · [Collector Reference](/api-discovery/collector-reference) — the two edge data-path integrations.
- [Security Model](/administration/security-overview) — the platform's trust and secrets map.
