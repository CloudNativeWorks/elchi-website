---
title: Background Jobs
description: "Track Elchi's background jobs (snapshots, Shield and AI gateway deploys, CRS and software rollouts, ACME, AI builds) with live logs, stuck detection, retry."
sidebar_position: 4
---

![The background jobs view](/img/docs/jobs-light.webp#gh-light-mode-only)
![The background jobs view](/img/docs/jobs-dark.webp#gh-dark-mode-only)

Long-running work runs asynchronously so the UI stays responsive. Track everything under **Jobs**, where each job carries a human-friendly ID (e.g. `EC-1`), a phase, and a live log.

| Job type | Triggered by |
| --- | --- |
| SNAPSHOT_UPDATE | Publishing resource changes to the control-plane. |
| WAF_PROPAGATION | A WAF configuration change, carried to the WASM extensions that use it. |
| SHIELD_DEPLOY | Pushing the project's Shield production configuration to its edges. |
| SHIELD_CRS_ROLLOUT | Installing a pinned CRS bundle on the edges, a one-edge CRS trial, or a reinstall of the bundle on one edge. See [Coraza WAF](/shield/engines/coraza-waf). |
| AI_GATEWAY_DEPLOY | Pushing an AI gateway configuration to its clients (a change, a manual sync, a client connecting). |
| COMPONENT_CONFIG_DEPLOY | Pushing [Edge Configuration](/administration/edge-configuration) (the agent's, Shield's or the AI gateway's process config) to clients, one at a time. |
| COMPONENT_ROLLOUT | Installing Envoy, agent, WAF or AI gateway versions on clients from [Software](/operations/software). |
| ACME_VERIFICATION | Certificate issuance / DNS-01 validation. |
| RESOURCE_UPGRADE | Migrating resources to a new Envoy version. |
| AI_BUILD | A build of the page assistant: its **Submit**. See [AI Assistant](/administration/ai-assistant#builds). |

Jobs move through `ANALYZING → PENDING → CLAIMED → RUNNING → COMPLETED/FAILED`; a job can also end `CANCELLED` or `NO_WORK_NEEDED`.

## Monitoring the job system

The Jobs view surfaces the whole async subsystem, backed by these controller endpoints:

| View | What it shows |
| --- | --- |
| **Stats** (`GET /jobs/stats`) | Aggregate counts by phase — how much work is queued, running, and failed. |
| **Workers** (`GET /jobs/workers`) | The worker-pool status — how many workers are alive and what they're claiming. |
| **Stuck jobs** (`GET /jobs/stuck`) | Jobs whose heartbeat is more than 10 minutes old — a worker died or a step hung. |
| **Retry** (`POST /jobs/:id/retry`) | Re-run a finished job (failed, completed, cancelled) from the beginning. Restricted to **Admins, Owners, or the job's creator**. |

Workers send a heartbeat every 30 seconds. A claimed or running job without one for 10 minutes is marked **FAILED**, so it can be retried. An `AI_BUILD` job goes back in the queue instead and resumes from its last step done, up to three times.

A job still in flight cannot be retried. Two job types are never retried from the Jobs page:

| Job type | Start it again from |
| --- | --- |
| COMPONENT_ROLLOUT | **Administration → Software**, which first checks that the clients are not in another running rollout (a retry would skip that check). |
| AI_BUILD | The page assistant: review what the build made, then build again. |

A healthy system shows workers alive, few or no stuck jobs, and failures clearing on retry. Persistent stuck jobs or a failing retry point at an upstream problem (control-plane unreachable, a bad config, a DNS-01 that can't validate) — open the job's live log to see the failing phase.
