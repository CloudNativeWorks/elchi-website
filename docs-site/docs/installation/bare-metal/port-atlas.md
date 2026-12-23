---
title: "Bare-Metal Port Atlas"
sidebar_label: "Port atlas"
description: "Every port the bare-metal Elchi stack listens on, per service and per node role, and whether it binds loopback or all interfaces, for your firewall rules."
sidebar_position: 9
---

| Service | Port | Where it runs |
|---|---|---|
| Envoy public (TLS) | `0.0.0.0:443` | Every node (configurable via `--port`) |
| Envoy internal (plaintext) | `127.0.0.1:8080` | Every node — UI/API to backend |
| Envoy admin | `127.0.0.1:9901` | Every node — hardcoded loopback only |
| nginx (UI) | `0.0.0.0:8081` | Every node — SPA + config.js, fronted by Envoy |
| Registry gRPC | `0.0.0.0:1870` | Every node — HA peer set; Envoy gRPC HC picks the leader |
| Registry metrics | `:9091` | Every node — hardcoded in backend; OTel scrape target |
| Controller REST | `:1980` | Every node — singleton, uses `versions[0]` binary |
| Controller gRPC | `:1960` | Every node — singleton |
| Control-plane | `:1990, 1991, …` | Every node — one port per variant by 0-indexed list position; same variant gets same port on every node |
| OTel gRPC | `:4317` | Every node — local sink for envoy `/opentelemetry` |
| OTel HTTP | `:4318` | Every node |
| OTel health | `:13133` | Every node |
| OTel prom self-metrics | `:8888` | otelcol-contrib's built-in default — the installer does not configure OTel self-telemetry and the firewall does not open this port |
| MongoDB | `:27017` | Standalone for 1-2 VM topology, RS-3 for 3+ |
| Grafana | `0.0.0.0:3000` | M1 only — reverse-proxied at `/grafana/` |
| VictoriaMetrics | `0.0.0.0:8428` | M1 only (with `--vm=local`) |
| CoreDNS | `:53/tcp+udp` | Every node when GSLB enabled |
| CoreDNS webhook | `0.0.0.0:8053` | Any controller tells every node about a changed record (signed with the zone secret) |
| ClickHouse native | `:9000` | CH server TCP wire protocol — collector + backend connect here (`clickhouse://…:9000`). Runs on the **first 3 nodes only** (M1 standalone for 1–2 VMs; 3-member cluster for 3+). Binds `127.0.0.1` on a true single-VM install, `0.0.0.0` with 2+ VMs |
| Envoy ClickHouse proxy | `0.0.0.0:19000` | Every node when ClickHouse is local — a plain TCP proxy to the ClickHouse native port (127.0.0.1 on one VM; the three replicas, round-robin with TCP health checks, on 2+ VMs). The endpoint edge hosts give `elchi-shield`'s audit DSN (`clickhouse://elchi:<password>@<any-node>:19000/elchi`); the installer opens it on firewalld/ufw. Not TLS — keep it on a trusted network. Absent with `--no-collector` / `--clickhouse=external` |
| ClickHouse HTTP | `:8123` | CH HTTP interface; used only for the readiness `/ping` probe — collector + backend queries go over native `:9000`. First 3 nodes only |
| ClickHouse interserver | `0.0.0.0:9009` | Inter-replica replication (3+ node clusters only) |
| ClickHouse Keeper | `0.0.0.0:9181` | Embedded Raft coordination client port (3+ node clusters only) |
| ClickHouse Keeper Raft | `0.0.0.0:9234` | Keeper inter-peer Raft consensus traffic (3+ node) |
| elchi-collector gRPC | `0.0.0.0:18090` | ALS sink — Envoy data-plane proxies push Access Log Service streams here |
| elchi-collector HTTP | `0.0.0.0:18091` | Prometheus `/metrics` + health endpoint |

## Host firewall {#host-firewall}

With an active firewalld or ufw, the installer opens:

| Ports | Open to | When |
|---|---|---|
| 443 (or `--port`) | Every address | Always |
| 19000 | Every address | ClickHouse runs on the stack |
| 9000 | Every address | 2+ nodes, collector enabled |
| 53 tcp + udp | Every address | GSLB enabled |
| 27017, 1870, 1960, 1980, 1990+, 8081, 3000, 8428 | The cluster's nodes | 2+ nodes (8428: with `--vm=local`) |
| 8053 | The cluster's nodes | 2+ nodes, GSLB enabled |
| 9009, 9181, 9234 | The cluster's nodes | 3+ nodes, collector enabled |

- The node list is written again by every install, upgrade and `add-node`. Add other sources with `--cluster-sources=<ip-or-cidr,...>`; write addresses without leading zeros.
- If the firewall refuses the rule for one source, the others still get theirs, nothing is closed, and the run ends with an error that names the node and the source (exit code 3). A refused public port is reported the same way. Correct it, then run `sudo bash /opt/elchi-installer/upgrade.sh`.
- `--no-firewall` leaves the firewall to you, until `--firewall`.
- An install from an older installer keeps its wider rules until you [narrow them](/installation/bare-metal/upgrade-sh#narrow-the-firewall).
- **Without an active firewalld or ufw nothing is filtered.** Every port above that is not on `127.0.0.1` then answers on all interfaces, on one node too, and only your own network rules protect it. VictoriaMetrics (`8428`) and the backend ports ask for no login.
