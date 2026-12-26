---
title: "Backend Configuration Reference"
sidebar_label: "Configuration Reference"
description: "Every elchi-backend configuration key: what it does, its default, and how the Docker, standalone and Helm installers set it, plus safe JWT secret rotation."
sidebar_position: 11.5
tags: [administration, reference, installation]
---

The three backend processes (registry, controller, control plane) are one binary, `elchi-backend`, and read one YAML file:

```bash
elchi-backend elchi-controller --config config-prod.yaml
```

Every key below is a top-level key of that file, except `LOGGING`, `ACME` and `CA_PROVIDERS`, which are nested. Each backend variant (one per Envoy version) has its own file. The installers write it for you:

| Installer | The file | Values come from |
|---|---|---|
| Docker (single host or Swarm) | `/etc/elchi/config/config-prod-<variant>.yaml`, written by `deploy/docker/lib/render.sh` | [install flags](../installation/docker-swarm/flags.md) and `/etc/elchi/secrets` |
| Standalone (bare metal) | `/etc/elchi/<variant>/config-prod.yaml`, written by `deploy/standalone/lib/backend.sh` | [install.sh flags](../installation/bare-metal/install-sh.md) and `/etc/elchi/secrets.env` |
| Helm (`elchi-stack`) | The `config-prod.yaml` key of the backend's config Secret (`templates/secrets.yaml`) | [chart values](../installation/helm-platform/configuration.md), `global.*` |

Change a value through the installer's flag or the chart value where one exists, so the next install or upgrade keeps it. A key that is empty or missing takes the default in the tables.

## Addresses and Envoy versions

| Key | What it does | Default | Installers |
|---|---|---|---|
| `ELCHI_ADDRESS` | The stack's public address: what browsers, edges and the controller use to reach it. | none | Docker, standalone: `--main-address`. Helm: `global.mainAddress`. |
| `ELCHI_PORT` | The public port at that address. | none | Docker, standalone: `--port` (443). Helm: `global.port`, else derived from the gateway Service. |
| `ELCHI_TLS_ENABLED` | `"true"` when the public port serves TLS. The controller then dials the control plane over TLS, and the seeded `elchi-control-plane` cluster uses TLS. | `false` | Docker, standalone: `true` (Docker: `false` on port 80). Helm: `global.tlsEnabled` (`false`). |
| `ELCHI_VERSIONS` | The Envoy versions this installation serves, as a list (`['v1.39.4', 'v1.40.2']`). A new project gets its default resources in each. | none | Docker, standalone: one entry per backend variant. Helm: the `envoyX.Y.Z` part of each `global.versions[].tag`. |
| `ELCHI_INTERNAL_COMMUNICATION` | `"true"`: the backends call each other at `ELCHI_INTERNAL_ADDRESS_PORT` in plain text, instead of going out to `ELCHI_ADDRESS:ELCHI_PORT` and back. Keep it `"true"`: the public port refuses these calls ([`/bridge.*`](/getting-started/network-access#internal-grpc)). | `false` | All: `true`, whatever `--internal-communication` or `global.internalCommunication` says. |
| `ELCHI_INTERNAL_ADDRESS_PORT` | That internal address. | none | Standalone: `127.0.0.1:8080`. Docker: `elchi-envoy:8080`. Helm: `envoy-internal.<namespace>:8080`. |
| `ELCHI_NAMESPACE` | The Kubernetes namespace, used to name the controllers' services on Kubernetes. | none | Docker, standalone: `elchi-stack`. Helm: the release namespace. |
| `ELCHI_CORS_ALLOWED_ORIGINS` | Origins allowed to call the API from a browser. If the UI is served from another origin than the API, set the UI's origin here: with `*` a browser does not send the sign-in's cookies, so the protections that recognise a known browser do not work. Both must be on the same site (`ui.example.com` and `api.example.com`). | `*` | Docker, standalone: `*`. Helm: `global.cors.allowedOrigins` (`*`). |

## Outbound connections {#outbound-connections}

The controller connects to addresses people enter: an OpenStack auth URL, an LDAP or syslog server, an AI gateway's own address, a GSLB node, a probed service. It resolves the name and refuses the connection when the address is its own host (loopback), link-local, a cloud metadata service, unspecified or multicast. On the host's own network addresses it refuses the ports of elchi's own services, MongoDB, ClickHouse and VictoriaMetrics; the others there, such as the gateway on 443, are allowed. Private networks are allowed.

| Key | What it does | Default | Installers |
|---|---|---|---|
| `ELCHI_OUTBOUND_LOOPBACK_PORTS` | Ports on the controller's own host it may connect to all the same, comma separated (`8389,5000`). Needed only when such a service runs beside the controller on another than its standard port: LDAP (`389`, `636`, `3268`, `3269`), syslog (`514`, `601`, `1514`, `5140`, `5514`, `6514`) and a GSLB node (`8053`) work without it. A refused connection names this key. | none | Docker, standalone: `--outbound-loopback-ports`. Helm: `global.outboundLoopbackPorts`. |
| `ELCHI_TRUSTED_PROXIES` | The other direction: whose `X-Forwarded-For` is taken for a client's address, in the audit log and for the sign-in delays. `auto` is the front Envoy of the installation. With a load balancer before it, add its address (`auto,203.0.113.7`), or every client has the load balancer's address. `none` trusts nobody. | `auto` | Docker, standalone: `--trusted-proxies`; the nodes' own addresses are added. Helm: `global.trustedProxies`. |
| `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` | Environment variables of the controller process: its HTTP requests to these addresses go through that proxy. LDAP, syslog and health probes do not. | none | Not set by an installer. |

With a proxy, the controller first resolves the name itself and refuses the addresses above. A name that only the proxy can resolve is left to it, over `https` with a verified certificate and through a proxy on another host; otherwise it is refused. An allowed service on its own host is asked directly, never through the proxy. The proxy then resolves the name again, and may get another answer. **Make the proxy refuse** loopback, link-local (`169.254.0.0/16`, `fe80::/10`) and your cloud's metadata addresses as destinations, after it resolved the name.

## Who may connect

| Key | What it does | Default | Installers |
|---|---|---|---|
| `ELCHI_SERVICE_AUTH`, `ELCHI_AGENT_AUTH`, `ELCHI_XDS_AUTH` | Whether a service, an edge agent or an Envoy that does not prove who it is gets in: `observe`, `warn` or `enforce`. See [Component Identity](./component-identity.md). | `observe` | Docker, standalone: `--service-auth`, `--agent-auth`, `--proxy-auth`. Helm: `global.auth.*`. |
| `ELCHI_JWT_SECRET_PREVIOUS` | The secret before a rotation, for the services' calls and what is still sealed with it, while they are restarted one after another. It opens no session. [Remove it afterwards](#rotate-the-jwt-secret). | none | Docker, standalone: set by the rotation, removed by its [last step](#rotate-the-jwt-secret). Helm: `global.jwt.previousSecret`. |
| `CONTROLLER_GRPC_LISTEN` | The addresses the agents' gRPC server listens on (`<IP>:<port>`, comma separated). It has no TLS of its own; the front Envoy has. | every interface | Standalone: narrowed with `--no-direct-agents`. Docker, Helm: every interface of the container; the port is not published. |

## Stored secrets {#stored-secrets}

Secrets Elchi has to read back (cloud, LDAP, DNS and syslog credentials, two-factor secrets, registration and discovery tokens) are sealed in MongoDB with `ELCHI_JWT_SECRET`. Sessions are stored as digests. Sealing starts by itself 10 minutes after the last controller of an older version is gone.

| When | Run on a node, with the backend's config file |
|---|---|
| You change `ELCHI_JWT_SECRET` | `elchi-backend elchi-reencrypt`, before you restart with the new secret. Without it the sealed values are lost. |
| You go back to an older version, once values are sealed | `elchi-backend elchi-unseal`, then start the older version within its hold time. Everybody signs in once more. |
| An Owner lost the second factor and the backup codes | `elchi-backend elchi-account --username <name> --remove-otp` |
| An account is held off after wrong passwords | `elchi-backend elchi-account --username <name>`, or wait: there is no permanent lock. |

## Ports, identities and the registry

| Key | What it does | Default | Installers |
|---|---|---|---|
| `CONTROLLER_PORT` | The controller's REST port. | `8099` | Set per node by Docker and standalone. Helm: default. |
| `CONTROLLER_GRPC_PORT` | The controller's gRPC port for clients. | `50051` | As above. |
| `CONTROL_PLANE_PORT` | The control plane's xDS port. | `18000` | Set per variant by Docker and standalone. Helm: default. |
| `REGISTRY_ADDRESS` | Where the controller and control plane reach the registry. | none | Standalone: `127.0.0.1` (the node's own front Envoy). Docker: `elchi-envoy`. Helm: `elchi-registry.<namespace>.svc.<clusterDomain>`. |
| `REGISTRY_PORT` | The registry's port, and the port the others dial it on. | `9090` | Docker, standalone: the front Envoy's internal listener (`8080`). Helm: the registry Service port. |
| `REGISTRY_TLS_ENABLED` | Dial the registry with TLS (system trust store). It does not make the registry listen on TLS. | `false` | Docker, standalone: `false`. Helm: default. |
| `CONTROLLER_ID`, `CONTROL_PLANE_ID` | Override the identity a controller or control plane registers with. Needed only for several of them on one host. | Kubernetes: the pod name. Elsewhere: `<hostname>-controller`, `<hostname>-controlplane-<envoy version>` | Left empty. |
| `REGISTRY_LEADER_LOCK_TTL`, `REGISTRY_LEADER_RENEWAL_INTERVAL`, `REGISTRY_SNAPSHOT_INTERVAL`, `REGISTRY_SNAPSHOT_POLL_INTERVAL` | Registry leader election and state snapshots. See [Registry & HA](./registry-and-ha.md). | `30s`, `10s`, `5m`, `30s` | Left empty. |

## Sessions and the JWT secret

| Key | What it does | Default | Installers |
|---|---|---|---|
| `ELCHI_JWT_SECRET` | Signs sessions, and seals the licence key, ACME account keys and DNS credentials, HA pair heartbeat keys, AI gateway provider credentials and "Use from elchi" keys, and the edges' config secrets. At least 32 characters: the controller does not start without it. | none | Generated at install. Standalone: `/etc/elchi/secrets.env`. Docker: `/etc/elchi/secrets`. Helm: `global.jwt.secret` (empty: generated once and kept). |
| `ELCHI_JWT_ACCESS_TOKEN_DURATION` | How long an access token lasts. | `15m` | `1h`. Helm: `global.jwt.accessTokenDuration`. |
| `ELCHI_JWT_REFRESH_TOKEN_DURATION` | How long a refresh token lasts. | `7d` | `5h`. Helm: `global.jwt.refreshTokenDuration`. |

### Rotate `ELCHI_JWT_SECRET` safely {#rotate-the-jwt-secret}

Changing the secret logs every user out. It also leaves everything it sealed unreadable, unless it is re-encrypted first: the licence turns inactive, ACME accounts and DNS credentials are lost, every HA pair can no longer be managed, and AI gateway provider keys and "Use from elchi" keys must be entered again. Re-encrypt **before** the processes restart with the new secret:

```bash
ELCHI_REENCRYPT_OLD_SECRET=<old> ELCHI_REENCRYPT_NEW_SECRET=<new> \
  elchi-backend elchi-reencrypt --config config-prod.yaml
```

- It works on MongoDB only, so it can run while the stack is up. Pass the secrets in the environment (`--old-secret` and `--new-secret` exist too, but would show in the process list). Without a new secret, the config file's `ELCHI_JWT_SECRET` is used.
- A value that already opens with the new secret is left alone, so it can be run again.
- `--dry-run` reports what would change; `--check` reports what the config's secret can read. Neither writes.
- Exit status `0`: done. `1`: failed, or a write did not go through (run it again). `2`: some values open with neither secret; they were already unreadable and stay as they are.

Then put the new secret in `ELCHI_JWT_SECRET` and the old one in `ELCHI_JWT_SECRET_PREVIOUS`, restart every backend process, and when all of them are up again run the command once more, for what one of them stored with the old secret until its restart. Only then remove the old one. **Until you do, the services still accept calls made with the old secret**, so a leaked one stays useful.

| Installer | Rotate | When every service is up again |
|---|---|---|
| Standalone | `elchi-stack rotate-secret jwt` | `elchi-stack rotate-secret jwt-finish` |
| Docker Swarm | `install.sh --rotate-jwt` | `install.sh --rotate-jwt-finish` |
| Helm | re-encrypt in a controller pod (`./elchi-backend elchi-reencrypt`), then `helm upgrade` with `global.jwt.secret` (new) and `global.jwt.previousSecret` (old) | re-encrypt once more, then `helm upgrade` with `global.jwt.previousSecret: ""` |

The first two re-encrypt by themselves, in both steps, and change or remove a secret only when that succeeded.

## MongoDB

| Key | What it does | Default | Installers |
|---|---|---|---|
| `MONGODB_HOSTS` | Comma-separated hosts; a host without a port takes `MONGODB_PORT`. | none | Local MongoDB: the stack's nodes. External: `--mongo-hosts`. Helm: `mongodb-service.<namespace>` or `global.mongodb.hosts`. |
| `MONGODB_PORT` | The port for hosts given without one. | `27017` | `27017` (standalone: `--mongo-port`). Helm: `global.mongodb.port`. |
| `MONGODB_USERNAME`, `MONGODB_PASSWORD` | Credentials. | none | Generated for a local MongoDB; `--mongo-username`, `--mongo-password` for an external one. Helm: `global.mongodb.username` and the chart's Secret. |
| `MONGODB_DATABASE` | The database. | none | `elchi` (`--mongo-database`). Helm: `global.mongodb.database` (`elchi`). |
| `MONGODB_SCHEME` | `mongodb`, or `mongodb+srv` for an SRV record (the port is then not added). | `mongodb` | `mongodb` (standalone: `--mongo-scheme`). Helm: `global.mongodb.scheme`. |
| `MONGODB_REPLICASET` | The replica set name. | none | Docker local: `elchi-rs`. Standalone: set for a cluster. Helm: `global.mongodb.replicaset`. |
| `MONGODB_TIMEOUTMS` | The connect timeout (`connectTimeoutMS`). | driver default | `9000` (standalone: `--mongo-timeout-ms`). Helm: `5000` built in, `global.mongodb.timeoutMs` external. |
| `MONGODB_SERVER_SELECTION_TIMEOUTMS` | How long one operation waits for a usable server while MongoDB is unreachable. | `5000`; `15000` with a replica set or SRV | Left empty. |
| `MONGODB_TLS_ENABLED` | TLS to MongoDB. | off | `false` (standalone: `--mongo-tls`). Helm: `global.mongodb.tlsEnabled`. |
| `MONGODB_AUTH_SOURCE` | The authentication database. | none | `admin` (standalone: `--mongo-auth-source`). Helm: `global.mongodb.authSource`. |
| `MONGODB_AUTH_MECHANISM` | The authentication mechanism. | driver default | Local MongoDB: `SCRAM-SHA-1`. External: the driver's choice (standalone: `--mongo-auth-mechanism`). Helm: `global.mongodb.authMechanism`. |

## ClickHouse

The controller reads the collector's events and Shield's audit from ClickHouse. With it set, the controller also runs [attack tracking](/observability/threats) for every project. An empty `CLICKHOUSE_URI` turns those features off (their endpoints answer 503); the controller still starts.

| Key | What it does | Default | Installers |
|---|---|---|---|
| `CLICKHOUSE_URI` | `clickhouse://user:password@host:9000/database`. | empty (off) | Set with the collector (`--no-collector` leaves it empty); `--clickhouse-uri` for an external one. Helm: built in with `global.installClickhouse`, else `global.clickhouse.hosts`. |
| `CLICKHOUSE_DATABASE` | The database. | `elchi` | `elchi`. Helm: `global.clickhouse.database`. |
| `CLICKHOUSE_TABLE` | The collector's raw events table. | `api_events_raw` | Same. Helm: `global.clickhouse.table`. |
| `CLICKHOUSE_ROLLUP_1M`, `CLICKHOUSE_ROLLUP_1H`, `CLICKHOUSE_ROLLUP_1D` | The collector's rollup tables. | `api_events_1m`, `api_events_1h`, `api_events_1d` | Same. |
| `CLICKHOUSE_SHIELD_TABLE` | The table Shield's audit exporter writes to. | `elchi_shield_audit` | Left empty. |
| `CLICKHOUSE_SHIELD_USE_ROLLUP` | Read Shield's per-minute rollup (`<shield table>_1m`) for wide windows. Turn it on only after the rollup has collected for the audit retention window. | `false` | Left empty. |
| `CLICKHOUSE_CONNECT_TIMEOUT_SEC`, `CLICKHOUSE_QUERY_TIMEOUT_SEC` | Timeouts. | `5`, `30` | Same. |
| `CLICKHOUSE_MAX_OPEN_CONNS`, `CLICKHOUSE_MAX_IDLE_CONNS`, `CLICKHOUSE_CONN_MAX_LIFETIME_MIN` | The connection pool. | `50`, `20`, `60` | Same. |

### The edges' ClickHouse

The `CLICKHOUSE_EDGE_*` keys describe the ClickHouse the edges' sidecars write to (Shield audit, AI gateway usage and request log), as the edges reach it, with a least-privilege user. The UI offers them as the **Stack default** DSN in [Edge Configuration](./edge-configuration.md), and the controller pushes them to the edges; the password leaves the controller only in that push. An empty host means no default: the UI asks for a DSN.

| Key | What it does | Installers |
|---|---|---|
| `CLICKHOUSE_EDGE_HOST_PORT` | `host:port` of ClickHouse's native port, as the edges reach it. | Standalone: `<main address>:19000` (the front door's proxy) with a local ClickHouse. Docker: `<main address>:9000`. Helm: `global.clickhouse.edge.hostPort`, else `<mainAddress>:<ClickHouse NodePort>`. Empty with an external ClickHouse. |
| `CLICKHOUSE_EDGE_DATABASE` | The database. | `elchi`. |
| `CLICKHOUSE_EDGE_USER`, `CLICKHOUSE_EDGE_PASSWORD` | The edge user. | `elchi_edge`, a generated password. Helm: `global.clickhouse.edge.user` and `.password`. |
| `CLICKHOUSE_EDGE_TLS` | TLS from the edges. | `false`. Helm: `global.clickhouse.edge.tls`. |

## VictoriaMetrics {#victoriametrics}

| Key | What it does | Default | Installers |
|---|---|---|---|
| `VICTORIAMETRICS_URL` | The VictoriaMetrics holding the proxies' Envoy stats. The AI assistant's [fault triage](./ai-assistant.md#fault-triage-why-did-5xx-rise) reads a service's errors per minute there. | empty: triage says metrics are not configured | Standalone: `http://127.0.0.1:8428` on the first node, the first node's host name on the others. Docker: the stack's VictoriaMetrics service on `8428`. External (`--vm=external --vm-endpoint=…`): that endpoint. Helm: `http://victoriametrics.<namespace>:8428` with `global.installVictoriaMetrics`, else `global.victoriametrics.endpoint`. |

## Logging

```yaml
LOGGING:
  level: info        # debug | info | warn | error
  format: text       # text | json
  output_path: stdout
```

`level` must be a valid level: a process does not start with an empty or unknown one. An `output_path` other than `stdout` is a file; its directory is created. The installers write `info`, `text` and `stdout`; Docker and standalone take `--log-level`, Helm `elchi-backend.config.logging.level` and `.formatter`.

## ACME and certificate authorities

`ACME` (`enabled`, `default_environment`: `staging` or `production`, `default_ca_provider`: `letsencrypt` or `google`) and `CA_PROVIDERS` (each provider's directory URLs per environment, rate limits, whether it needs EAB) configure [certificate automation](../traffic-and-certificates/acme/overview.md). Every installer writes ACME on, `production`, `letsencrypt`, with Let's Encrypt and Google Trust Services as providers.

## Process environment variables

These are read from the process environment, not from the file.

| Variable | What it does | Default |
|---|---|---|
| `ARCHIVE_INDEX_URL` | The release index the controller reads (Envoy versions, components, CRS bundles). Set it for a mirror. | `https://archive.elchi.io/index.json` |
| `SHIELD_CRS_PULL_INTERVAL` | How often the controller asks the edges for their CRS state. | `5m` |
| `SHIELD_CRS_PREFETCH_INTERVAL` | How often each controller prefetches the pinned CRS bundles. | `15m` |
| `SHIELD_CRS_STALE_AFTER` | How old an edge's CRS check may be before its state is unknown. | `15m` |
| `ELCHI_ENABLE_PPROF` | `true` serves Go profiling at `/debug/pprof/`. Never in production. | off |
| `ELCHI_REENCRYPT_OLD_SECRET`, `ELCHI_REENCRYPT_NEW_SECRET` | The secrets of [`elchi-reencrypt`](#rotate-the-jwt-secret). | none |

Durations take Go's form (`90s`, `5m`) or a number of seconds.
