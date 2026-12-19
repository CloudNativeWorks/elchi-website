---
title: "Incident Room"
sidebar_label: "Incidents"
description: "Investigate a failing service: elchi reads the evidence itself (error share and its onset, the changes before it, upstream hosts, refused configurations, access lines, Shield, API discovery, attacks), writes its own summary, and optionally an AI brief that cites only that evidence."
sidebar_position: 2.8
tags: [operations]
---

**Investigate** on a listener or service opens its **incident room** (`/incidents/:id`). elchi reads the
evidence itself, and the room keeps it as a record with notes and a status. There is one open incident per
service: Investigate on a service that already has one opens that one.

**Investigate** is on the service page, in the menu of a listener (the list and the editor), on a failing
service in the dashboard's **Service Health**, and on an attack. **Observability → Incidents** lists them all.

## What elchi reads

The window is the last hour by default, at most 6 hours back. elchi reads:

| Evidence | From |
|---|---|
| The **5xx (or 4xx) share** per minute and its **onset** | The proxies' stats (VictoriaMetrics, `VICTORIAMETRICS_URL`); the collector's events when metrics are not configured |
| **Where it fails**: the cluster, route, response flag or client that carries the rise | The same series, by part |
| **What changed** before the onset, with the revision to roll back to | The audit log: changes of the resources that reach the service |
| **Upstream hosts** and their health, and **refused configurations** (NACKs) | The service's clients and Envoy |
| **Failing access lines**: their codes, response flags, upstreams | The service's access logs, on the clients |
| **Shield**: blocks per minute before and after, the rules, the upstream 5xx Shield answered with 403 | Shield's audit in ClickHouse |
| **Endpoints the rise is on** | API discovery |
| **Attacks on this service** that overlap the window | elchi's [attack tracker](./threats.md) |

**What elchi could read** lists each source as read or not, and why. A missing source is shown, never
guessed.

## The verdict and elchi's summary

elchi scores the changes by three tests:

- the change reaches the service;
- it came 10 minutes or less before the onset;
- it fits what is seen.

The verdict is **change** (with its confidence), **upstream** (no change explains it: the upstream fails),
**no rise** or **too little traffic**. A change that was not shortly before the onset is never the verdict.

elchi writes its own summary from this evidence: a headline, findings that cite the evidence, and next steps
that open the right page. The room works fully without AI.

An attack that began within 10 minutes before the rise, or ran across it, is named as a finding. It is never
the verdict.

## The AI brief

With an AI gateway marked **Use from elchi**, a model writes the brief:

- a headline;
- a timeline;
- findings;
- next steps;
- what it could not know.

The brief streams while it is written. Every id it cites (`change:N`, `flag:UF`, `attack:<id>`, …) must exist
in the evidence, and anything else is dropped. When the brief does not cite elchi's first-ranked change, elchi
adds a note naming it. The brief starts by itself when there is a rise to explain. Refreshing the evidence
makes it stale. It is audited as `AI_INCIDENT_BRIEF`.

## Working in the room

- **Drag on the chart** to pick a range: the logs below follow it.
- **Refresh** reads the evidence again, up to now.
- **Log** keeps notes and the incident's events: opened, refreshed, brief, note, resolved, reopened.
- **Resolve** with a resolution, or reopen. Resolved incidents are kept for 180 days.
- A suspect change with a revision offers **Open previous version as draft**. Nothing is saved or published
  until you do it.

## Who may do what

| | |
|---|---|
| Open, refresh, add a note, ask for the AI brief | Anyone who may read the service (the gateway may ask for a higher role) |
| Resolve or reopen | Editor and above |
| See a change in **What changed** | Owners and Admins see every change and who made it; others see only changes to resources they can read |

Each step is audited: `INCIDENT_OPEN`, `INCIDENT_REFRESH`, `INCIDENT_NOTE`, `INCIDENT_RESOLVE`,
`INCIDENT_REOPEN`, `AI_INCIDENT_BRIEF`. An incident keeps at most 200 notes. Incidents are not part of a project
[backup](/administration/backup-restore).

## API

| Method | Path | |
|---|---|---|
| POST | `/api/v3/incidents?project=` `{service, version?, symptom?, since?, until?, new?}` | Open (or get the open one). |
| GET | `/api/v3/incidents?project=&status=&service=` | The project's incidents. |
| GET | `/api/v3/incidents/:id?project=` | One incident with its evidence. |
| POST | `/api/v3/incidents/:id/refresh?project=` | Read the evidence again. |
| POST | `/api/v3/incidents/:id/notes?project=` `{text}` | Add a note. |
| PATCH | `/api/v3/incidents/:id?project=` `{status, resolution?}` | Resolve or reopen. |
| POST | `/api/v3/ai/incidents/:id/brief` | The AI brief (streams with `Accept: text/event-stream`). |
