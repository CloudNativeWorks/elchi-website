---
title: Changelog & Releases
description: "Release notes for every Elchi component (UI, backend, client, Shield, collector, AI gateway, Elchi OS), recent highlights, upgrade notes and versioning."
sidebar_position: 13
tags: [reference]
---

Elchi is a multi-component platform, and each component is released and versioned
independently. Rather than duplicate release notes here, this page points you to
the authoritative source for each component and explains how their versions relate.

## Release notes by component

Every component publishes its release notes on GitHub. The distribution mirror,
[**elchi-archive**](https://github.com/CloudNativeWorks/elchi-archive/releases), is
the single public place where installable artifacts (binaries, charts, install
scripts) are re-published for unauthenticated download.

| Component | What it is | Releases |
|---|---|---|
| **elchi** (UI) | The management console | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |
| **elchi-backend** | Controller + Control-Plane + Registry | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |
| **elchi-client** | The edge agent (bundles Shield) | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |
| **elchi-shield** | The ext_proc API-security sidecar | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |
| **elchi-collector** | The API Discovery ingest service | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |
| **elchi-ai-gateway** | The LLM gateway sidecar (with its extproc engine) | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |
| **Elchi OS** | The edge appliance image (bundles the agent, Shield and the AI gateway) | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |
| **Helm charts** | `elchi-stack`, `elchi-discovery` | [charts.elchi.io](https://charts.elchi.io/) |
| **Install scripts / mirror** | Standalone + single-host installers | [elchi-archive/releases](https://github.com/CloudNativeWorks/elchi-archive/releases) |

:::tip[Current versions at a glance]
The UI and backend version badges in the top navigation bar always show the latest
published release of each — they are read at build time from the public release
archive (`archive.elchi.io/index.json`), which is also where the installers and
the appliance pull their artifacts from.
:::

## Release highlights

Short summaries of notable feature releases, with links into the docs. The
component release notes above remain the authoritative list of versions,
fixes and upgrade steps.

### Security hardening — December 2026

Spans **elchi-backend**, the **elchi** UI, **elchi-client**, **elchi-gslb** and
the installers and Helm chart; check each component's release notes for the
exact versions.

- **Who connects.** Services, edge agents and Envoys prove who they are. After
  the upgrade Elchi only watches and lists who is not ready; you turn
  enforcement on — see [Component Identity](/administration/component-identity).
- **Stored secrets.** Tokens and passwords Elchi keeps are sealed in the
  database — see [Stored secrets](/administration/configuration-reference#stored-secrets).
- **Projects.** Every request is held to the caller's own projects, and
  commands to an edge are refused unless they are on the list of allowed ones.
- **Outbound calls and DNS nodes.** The controller no longer calls addresses on
  its own host unless you allow the port — see
  [Outbound connections](/administration/configuration-reference#outbound-connections).
  It signs its calls to GSLB nodes instead of sending the zone's secret.

**When you upgrade**

1. If controllers of different versions run side by side for a while, the oldest
   must be v1.6.17 or later. Do not edit edge settings until all are upgraded.
2. A Docker Swarm installation without a saved settings file needs all its
   options once more at the first upgrade. The installer warns about it.
3. Everybody signs in once more. Too many wrong passwords are answered with 429
   and a wait.
4. The first deployment or renewal of a listener changes its bootstrap, and its
   Envoy hot-restarts once.
5. Publish existing AI listeners once. The AI Gateway page names them.
6. Update the agents and the DNS nodes, then turn enforcement on in this order:
   services, agents, Envoys. **Until you do, a caller that knows a listener's
   name still gets its configuration, TLS keys included.**
7. Argo CD and `helm template`: name a certificate Secret in
   `global.envoy.tls.secretName` first, see
   [TLS](/installation/helm-platform/security#tls). Without it the render stops.
8. On the DNS nodes turn on `require_signing`, then change the zone's secret —
   see [DNS nodes](/gslb/nodes-coredns).
9. Shield policies in a form that is not accepted any more (a JSON object with
   the same key twice, a policy file given as an address to fetch) keep running
   and can be deployed. Correct them before the next activation: nothing can be
   activated in the project until then. The controller's start-up log names them.

**Before you go back to an older version**

- Set the three identity settings back to `observe` and turn enforcement off in
  every project.
- Standalone: go back with the **current** installer and an older
  `--backend-version`. An older installer replaces the certificate with one the
  installation's CA did not sign, and every client and proxy that checks it
  loses the connection. Before you run one, turn the certificate check off for
  every client and project, or run `sudo touch /etc/elchi/tls/.provided` on the
  first node. Keep `/etc/elchi/tls/elchi-ca.*`.
- Secrets are sealed ten minutes after every controller runs the new version.
  After that, run `elchi-unseal` first.
- Change `ELCHI_JWT_SECRET` only with
  [`elchi-reencrypt`](/administration/configuration-reference#rotate-the-jwt-secret).

### Attack tracking and the incident room — December 2026

Spans **elchi-backend** and the **elchi** UI; check each component's release
notes for the exact versions.

- **Threats.** Elchi follows attacks on each service by itself: brute force,
  scans, floods, WAF findings and more open as an attack when they rise well
  above the service's normal level, and end after ten calm minutes. Each start
  and end is audited, so a SIEM hears of it — see [Threats](/observability/threats).
- **What would stop it.** For each attack Elchi computes the Shield measures
  that would have stopped it, with what each would have cost, and opens one as
  an unsaved Shield draft.
- **Incident room.** **Investigate** on a service opens a kept record with the
  evidence Elchi read, its own summary, notes and a status; an AI brief is
  optional — see [Incidents](/observability/incidents).
- **Before you upgrade.** Tracking is on by default for every project when
  `CLICKHOUSE_URI` is set. Its thresholds and switch are in the Threats page's
  **Settings**.

### AI analyses, the page assistant and fault triage — December 2026

Spans **elchi-backend** and the **elchi** UI, with **elchi-ai-gateway** serving
the model calls; check each component's release notes for the exact versions.

- **AI through your own AI gateway.** Analyses of configuration and logs are
  answered by an AI gateway of the same project marked **Use from elchi**: keyed,
  metered, priced and limited like any other consumer, with a choice of who may
  run them. The per-project OpenRouter key is gone — see
  [AI-Powered Analysis](/administration/ai-analysis).
- **Conversations and drafts.** An analysis is a conversation with follow-up
  questions; suggested changes open in the resource's editor as unsaved drafts
  (**Open as draft**, **Create as draft**). Operator notes ("Note for AI and
  teammates") and Problems mutes tell the model what you intend.
- **The page assistant.** An **Assistant** panel on every page (⌘J / Ctrl J)
  answers about that page and proposes changes you apply; Elchi never saves,
  publishes or activates anything for it — see
  [AI Assistant](/administration/ai-assistant).
- **Builds.** Ask the assistant for a listener stack, an upstream or other
  resources: Elchi asks what is missing, composes the resources itself, shows a
  review, and runs your **Submit** as an `AI_BUILD` job that checks Envoy took
  the change.
- **Fault triage.** "Why did 5xx rise?" makes Elchi read the evidence itself
  (errors per minute from VictoriaMetrics, audited changes, NACKs, live hosts,
  access-log flags), rank the changes by three named conditions, and offer
  **Open previous version as draft** for the likely cause. The same evidence
  without a model: `POST /api/v3/ai/triage/evidence`.
- **Problems report.** New hygiene rows: an Envoy running where its service is no
  longer deployed, and endpoints drained for more than 7 days; every row about a
  resource gets **Analyze with AI** — see [Reports](/observability/reports#problems).

### Shield staging, CRS bundles, Edge Configuration and Software — December 2026

Spans **elchi-backend**, the **elchi** UI, **elchi-shield**, **elchi-client**,
**elchi-ai-gateway** and **Elchi OS**; check each component's release notes for
the exact versions.

- **Shield staging → production.** Every Shield edit goes to staging; the edges
  compare staging with production on live traffic, golden requests are checked,
  and **Activate** makes staging production, watched by a guard — see
  [Staging and Activate](/shield/staging).
- **CRS bundles.** Pin a CRS release from the Elchi archive for the whole
  project, try it on one edge first, and pass the impact gate (the ordinary
  requests the new version would block) before it rolls out — see
  [Coraza WAF](/shield/engines/coraza-waf).
- **Edge Configuration.** Manage the process config files of every edge
  (Shield, AI gateway, agent) key by key from Settings, and see what each edge
  actually has — see [Edge Configuration](/administration/edge-configuration).
- **Software rollouts.** Move Envoy, the agent, the WAF and the AI gateway to a
  version on any number of clients, Elchi OS and Linux alike, with concurrency,
  stop on failure, HA pairs one member at a time and automatic put-back — see
  [Software](/operations/software).

### Endpoint Control: a cluster with no endpoint left answers 503 — December 2026

Spans **elchi-backend** and the **elchi** UI.

- **A disable that empties a cluster now stops its traffic.** When every
  endpoint of a cluster is disabled, often its only one, the control plane
  serves that cluster with panic mode off while the disable stands. Envoy then
  answers `503` (`UH`, no healthy upstream) instead of falling back to the
  disabled hosts. The saved cluster does not change. Disabling some of a
  cluster's endpoints works as before — see
  [Endpoint disable](/automation-api/endpoints).
- **Check before you upgrade.** A disable that already empties a cluster had no
  effect on its traffic before this release, and becomes an outage after it.
  Look for the Problems row "Endpoint Control drains every endpoint of the
  cluster", or the `empty_clusters` of a disable preview, and enable those
  endpoints first if the cluster should keep serving.
- **Cluster switch.** A switch to an endpoints resource with no endpoint in
  rotation (disabled, the rest configured unhealthy) is refused (`409 all_target_endpoints_disabled`) unless
  `allow_disabled_target` is sent; the UI asks for a confirmation — see
  [Cluster endpoints switch](/automation-api/clusters).

### Upgrade notes — December 2026

Behaviour changes to know before upgrading to the December 2026 releases:

- **Shield edits no longer reach the edges on save.** Saving a policy, the
  project defaults, the CRS version or golden requests changes staging; the
  edges keep production until someone presses **Activate**. On the first use,
  production is what the edges already run, and nothing is pushed. Edges with
  elchi-shield older than v1.5.0 take production without the staging checks —
  see [Staging and Activate](/shield/staging).
- **The OpenRouter integration is removed.** On the first start, Elchi deletes
  the stored OpenRouter keys (Settings → AI) and the old AI usage statistics.
  Set up an AI gateway with **Use from elchi** to keep using AI analyses;
  OpenRouter can be one of its providers — see
  [AI-Powered Analysis](/administration/ai-analysis).
- **A disable that empties a cluster becomes an outage.** See the Endpoint
  Control highlight above, and check the Problems report before upgrading.
- **Component versions change on the Software page only.** A client's page shows
  the versions it runs but no longer changes them — see
  [Software](/operations/software).
- **Fault triage reads VictoriaMetrics.** The installers set
  `VICTORIAMETRICS_URL` on the controller; a configuration written by hand needs
  it for the metrics series — see the
  [configuration reference](/administration/configuration-reference#victoriametrics).
- **A proxy in front of Elchi must let `/api/v3/ai/` run for 200 seconds.** AI
  answers stream for up to three minutes; a shorter proxy timeout ends them with
  504 — see [How long an analysis takes](/administration/ai-analysis#how-long-an-analysis-takes).

### Edge HA Pairs — October 2026

Spans **elchi-backend**, **elchi-client**, the **elchi** UI, **elchi-proto** and
**Elchi OS**; check each component's release notes for the exact versions.

- **Active/passive VIP pairs.** Two Elchi OS appliances serve the same services
  on the same VIPs; the `elchi-ha` daemon on the boxes elects the active member,
  which holds the VIPs, and the standby takes over in about two seconds — see
  [Edge HA Pairs](/ha-pairs/overview).
- **HA mode.** A single appliance can start as a pair of one and gets its
  services mirrored to a second box when that one is added — see
  [Setting up a pair](/ha-pairs/setup).
- **Pair-aware deploys.** One deploy to both members at one VIP; on-link VIPs,
  routed VIPs through floating next-hops or BGP; standby-first restarts,
  bootstrap updates and listener upgrades — see
  [Deploying services](/ha-pairs/deploying-services).
- **Operations.** Planned and forced failover, maintenance mode, heartbeat key
  rotation, member replacement, flap suspension, standby-first OS upgrades —
  see [Failover & Maintenance](/ha-pairs/failover-and-maintenance).
- **Visibility.** HA Pairs page, pair status and roles on clients, services and
  the dashboard, `HA_ROLE_CHANGE` audit entries and `elchi_ha_*` metrics — see
  [Monitoring a pair](/ha-pairs/monitoring); `show ha` and `system ha` on the
  appliance console — see [Appliance commands](/ha-pairs/appliance-commands).
- **BFD for BGP neighbours.** A per-neighbour BFD switch lets a router drop a
  dead member's routes in about a second.
- **Shared-address fixes.** Clients serving the same address (HA pairs and BGP
  ECMP) are now tracked per client: removing one no longer clears the others'
  snapshot, and the controller keeps the shared GSLB row and OpenStack port
  while another client still uses them.

### API Discovery — October 2026

Spans **elchi-backend**, **elchi-collector**, the **elchi** UI and
**elchi-shield**; check each component's release notes for the exact versions.

- **Active vs historical findings.** Flags, PII categories and auth markers carry
  last-seen stamps; findings older than `policy.risk_active_days` (default 7)
  become historical, and lists, filters, dashboards and drift use the active
  view. `mixed_auth_schemes` (now info), `auth_inconsistent` and
  `cors_origin_reflection` (foreign origins only) are derived at read time and
  decay on their own — see [Risk Flags Reference](/api-discovery/risk-flags-reference#active-historical-and-derived-flags).
- **Active scores and a gated Security Score.** Endpoints sort and filter by
  their active threat / exposure score; the Security Score is 0–100 with an
  A–F grade and excludes pillars with insufficient data — see
  [Risk Scoring](/api-discovery/risk-scoring).
- **False-positive-first defaults.** BOLA, brute force and payment abuse need a
  failure share, path scan counts only 404/405, impossible travel needs two
  continent switches (or one onto a hosting / VPN AS), replay fingerprints only
  signed / nonce-bound requests. Collector Mongo migration 009 moves only
  untouched old defaults.
- **PII.** Turkish national id (TCKN, named or endpoint-level evidence) and
  Turkish mobile numbers; per-detector reporting switches; configurable
  credential query-parameter names — see [PII, Auth & Consumers](/api-discovery/pii-and-auth).
- **Cookie-session apps** are recognised as authenticated without cookie
  inspection, through the managed `elchi-cookie-names` filter.
- **TLS behind a proxy.** `policy.trusted_tls_proxy_cidrs` +
  `x-forwarded-proto` count proxy-terminated TLS as TLS.
- **Consumers & enumeration.** Persistent consumer records, machine vs human
  callers, new-consumer and trend signals, enumeration / scraping /
  auth-failure indicators and per-endpoint enumerators — see
  [Consumers & Enumeration](/api-discovery/consumers-and-enumeration).
- **OpenAPI specs & coverage.** Versioned spec import with listener / host /
  path scopes; documented, undocumented, unused, deprecated-in-use, parameter
  and status drift — see [OpenAPI Specs & Coverage](/api-discovery/specs-and-coverage).
- **Drift & ownership.** Daily snapshots with a change feed
  ([Drift & Snapshots](/api-discovery/drift)); ownership rules, overrides, a
  Teams tab and CSV export ([Ownership & Teams](/api-discovery/ownership-and-teams)).
- **Learned path templating.** Letter+digit ids are learned per position and
  merged into `{id}` rows, with pin / unlearn overrides — see
  [Path Normalization](/api-discovery/path-normalization#learned-templating).
- **GraphQL operations** are inventoried one row per operation from request
  metadata; collector ClickHouse migration 014 adds operation dimensions to the
  rollups, so errors and analytics split by operation.
- **Exact windows and sampling.** Error and analytics windows are exact to the
  minute; with raw sampling, event counts are weighted by `sample_weight`
  (ClickHouse migration 013).
- **Shield.** DLP `tr_national_id` and `phone` kinds (named mode by default),
  JWT / JWKS `claim_bindings`, and policy bundles that carry their own
  `files/…` data files. Deploy the new Shield before the backend that emits
  these fields.

## How the pieces are versioned

- **Components version independently.** The UI, backend, Shield, collector, and
  client each move on their own cadence. A given platform install pins a specific
  version of each (see the installer's version flags on
  [install.sh](/installation/bare-metal/install-sh) and
  [upgrade.sh](/installation/bare-metal/upgrade-sh)).
- **Shield ships with the client.** Each `elchi-client` release bundles a matching
  `elchi-shield` version, so upgrading the edge agent upgrades Shield with it (see
  [Client installation](/installation/client/installation)).
- **Envoy versions are decoupled.** Supported Envoy versions are discovered
  dynamically from the release archive, not pinned to a platform version — see
  [Versions & Upgrades](/envoy-configuration/versions-and-upgrades) for the model
  and how your resources move between them.
- **Backend release tags encode the trio.** Backend tags carry the platform,
  control-plane, and Envoy versions together (for example
  `elchi-v1.10.9-v0.15.0-envoy1.40.2`: backend v1.10.9, the go-control-plane
  v0.15.0 line, Envoy 1.40.2), so a tag tells you exactly which control-plane
  and Envoy baseline it targets. A release ships one such variant per supported
  Envoy version.

## Upgrading

- **Helm:** bump the chart/app versions and `helm upgrade` — see
  [Platform installation](/installation/helm-platform/installation).
- **Bare-metal:** [upgrade.sh](/installation/bare-metal/upgrade-sh) performs a
  version-diff upgrade across the stack.
- **Edge clients:** re-run the client installer to pick up a new agent + Shield
  bundle.

Always read the target release's notes before upgrading — breaking changes and
migration steps are called out there.
