---
title: "AI Assistant, Builds and Fault Triage"
sidebar_label: "AI Assistant"
description: "The page assistant on every Elchi page: questions about the page, changes opened as drafts, builds run as jobs, fault triage from evidence, operator notes."
sidebar_position: 4.5
tags: [administration, ai]
---

The **Assistant** is a panel next to every page of Elchi. It answers questions about the page you are on, proposes changes that you apply, builds resources when you ask, and investigates faults ("why did 5xx rise?") from evidence Elchi reads itself.

It is answered by the same project AI gateway as the [AI analyses](./ai-analysis.md). **Elchi never saves, publishes, activates, starts or confirms anything for the assistant.** A change it proposes lands unsaved in the page's editor, dialog or form, and you decide what happens next.

## Before you start

- A project [AI gateway](../ai-gateway/overview.md) marked **Use from elchi**, with a consumer key and a default model. The setup is the same as for the analyses: see [Set up a gateway for Elchi](./ai-analysis.md#set-up-a-gateway-for-elchi).
- The gateway's **Who may run analyses** choice applies to the assistant too: every member, Editors and above, or Admins and Owners only. Owners and Admins always may. A gateway your role does not reach is shown in the picker as such, and a question sent to it is refused (403).
- Every question is a paid call under the gateway's consumer key. Its usage shows on the gateway's **Usage** page under that consumer.

## Open the assistant

Press **Assistant** in the header, or **⌘J** (macOS) / **Ctrl J**. The panel docks at the right of the page and stays open while you move between pages; the browser remembers whether it was open.

| Part | What it does |
|---|---|
| Header | The page the assistant answers about. **+** (*New conversation on this page*) starts over; **×** closes the panel. |
| Gateway and model | The gateways and models you may use. Only models the gateway's consumer key may ask are offered, as in the analyzer. |
| Suggested questions | Shown before the first question. A click puts the question in the box. On a Shield policy page the suggestions are about its engines and WAF settings. |
| **Include page data** | Sends what you see on the page with each question (see below). |
| **Examples** | Questions to start from, for the page you are on. A new conversation shows them at once. A click puts one in the box for you to change and send. |
| Question box | Up to 2,000 characters. **Enter** sends, **Shift+Enter** adds a line, **Stop** ends an answer. |

To review one resource in depth, use the **AI configuration analyzer** (`/ai-analyzer`). The panel links to it.

### Include page data

With **Include page data** ticked, the text, tables and chart values on the page are captured when you send and go with the question. Each question then shows *with page data · N KB*. **View** opens *What goes with your question*: every part of what would be sent now (what you are editing, your selection, the page data, what elchi looks up itself). In WAF Studio the page data is WAF Studio's, not the policy page's behind it.

- Passwords, keys, tokens, open dialogs and fields a page marks private stay in your browser.
- The **Profile** and **Settings** pages are never sent.
- At most 48 KB is sent. Elchi redacts it again before the AI sees it.
- The choice is kept for the browser session.

### Conversations and limits

- Each page has its own conversation, and each record of a page too (another GSLB record starts its own). The panel keeps them while the app is open: leave a page and come back, and its conversation is there.
- A question about something a page names (a Shield rule's **Explain…**, an event) starts a new conversation.
- At most 20 questions per conversation. Then the box asks you to start a new one.
- The limits of the analyses apply: at most two questions running per user and four per controller (a third gets 429), and one answer at a time per conversation.
- Elchi keeps a conversation for a day after its last question, for the user who started it only. Assistant conversations are not listed under **Recent analyses**.
- Pages for Owners and Admins only (Settings, Registry) and the Shield policy pages are answered for Owners and Admins only.

## What the assistant may propose

An answer is text, and it can carry:

- **Steps**: where to go and what to do in Elchi.
- **It needs to know**: what the assistant could not find out.
- **Choose**: questions with options. Where the options are things in your project (clients, Envoy versions, secrets, clusters…), Elchi fills them from what you may read; the model's own options are dropped. **Send answers** sends your choices. An answer that is a secret stays in your browser; the model only reads `<provided>`.
- **Proposed changes**: one card per change, with Elchi's own note *Proposed: nothing changes until you apply a card below, and on the page you still review and confirm it.*

### Proposed changes

Each card is checked on the page before you can apply it: you see the difference, its warnings, or *Cannot be applied as written* with the reasons. What **Apply** does depends on the page:

| Page | What applying does |
|---|---|
| Resource editors and create pages | Opens the change as an AI draft in the editor (below). |
| Shield policy editor | Changes the editor's copy, one undo step. Owners and Admins only. |
| [WAF Studio](/shield/engines/coraza-waf#the-assistant-in-waf-studio) | Changes the studio's draft: a setting, a rule exception, or a custom rule that was tried on the WAF engine first. Owners and Admins only. |
| Endpoint Control, Cluster Endpoints, IP Addresses | Opens the page's own dialog, filled in. You confirm it there. |
| Forms (GSLB record, certificate request, AI gateway, consumer) | Fills one field, checked by the form's own rules. Never a key, a credential or a provider. |
| Software | Fills the plan. **Start** stays yours. |

Each page says which role may apply its changes. Without that role the card says *Your role may not apply changes on this page: someone who may can apply it.*

### AI drafts in the editor

A change to a resource opens in its editor with a banner: *AI draft: N fields changed*, the changed fields, and *Nothing is saved yet: review it, then Save & Publish* (**Create** for a new resource). **Discard** goes back to the stored resource. A draft made for an older revision of the resource is not applied; the banner says so and asks you to ask again.

Before a draft opens, Elchi merges it into the resource and checks it:

- it must validate as the Envoy type of the resource (*Envoy would reject this change: …* otherwise);
- it may not add `@type`, write inline configuration where Elchi stores a reference, or set a field the Elchi editor does not offer;
- a referenced resource that does not exist is a warning, not a refusal.

The same drafts open from the analyses' **Open as draft** and **Create as draft** buttons. Viewers do not get them: they cannot change resources.

## Builds

Ask the assistant to make something, and Elchi builds it. The model only fills in a typed description of what you want. Elchi asks what is missing, makes every resource itself from shapes proven to work, and shows you a review. A build can be:

- a listener stack: listener, HTTP connection manager, route, cluster and endpoints (or a weighted split across several clusters, new or existing), TLS with an existing Secret, basic auth or local rate limit filters, an access log, Shield;
- an upstream alone: a cluster with its endpoints;
- resources of any type Elchi offers, except listeners, bootstraps and secrets;
- filters added to an existing listener, inserted before the router of its connection managers.

What a build cannot hold (another route action such as retries or added headers, a path sent to another cluster, a filter it does not offer: JWT, CORS, compression) the assistant leaves out and says so, with the page where you add it after **Submit**. It never says such a thing is prepared. If the model still writes a build Elchi refuses, the answer says that nothing was prepared.

### The review

When nothing is missing, **Review the build** lists every step:

- **Rename** a resource, or **Show YAML** to read it.
- **Not ready** lists what blocks the build (a name taken, a question still open, an Envoy version this installation does not serve).
- A basic auth password is typed here. It is hashed in your browser; neither Elchi nor the AI sees it.
- For a change to an existing listener, **Publish now** decides whether it goes live. It is off by default: the change is saved and the proxies keep their configuration until you **Save & Publish** the connection manager.
- Deploying is optional. Leave the client or the IP address empty and the build creates the resources only; deploy them later from their service page. With both given, **Deploy now** in the review turns the deploy off again, for example when another service already holds the address.
- **Submit** starts the build.

Who may do what:

| Role | Build |
|---|---|
| Viewer | Cannot create resources. |
| Editor | Creates the resources; an Owner or Admin deploys them. |
| Owner, Admin | Creates, installs the Envoy version on the clients where it is missing, and deploys. |

### The run

A build runs as an `AI_BUILD` job on the [Jobs](../observability/background-jobs.md) page; the review links to it and follows its steps.

- The resources are made in order. If one fails, the ones made by this run are removed again. A change to an existing listener puts its connection managers back.
- After a push, the last step is **Check that Envoy took it**. It watches the listener's proxies for about 20 seconds. A configuration they refused since the run started makes the run partial; when no proxy reports, the step says so and never reports success. A change that was only saved is not checked.
- If the controller running it stops, the build is resumed from the last step done, on any controller, at most three times.
- An `AI_BUILD` job cannot be retried from the Jobs page. Review what it made, then build again from the assistant.

## Fault triage: "why did 5xx rise?"

Ask about a fault on any page: *why is billing returning 503?*, *why did 5xx rise on checkout?* The assistant names the service, the time window and the symptom. Elchi then reads the evidence itself (*Reading the evidence: errors per minute, changes, proxies, access lines…*), shows it, and only then asks the model to explain it.

### What Elchi reads

| Source | What it gives |
|---|---|
| **Metrics** (VictoriaMetrics) | The share of failing requests per minute, from the proxies' Envoy stats (the series the metrics pages show; Elchi's own clusters are left out). When VictoriaMetrics is not configured, the collector's ClickHouse events are read instead. |
| **Onset** | When the rise began. A single bad minute is noise; a growing rise is dated from its start. Where it rose: by cluster, route and client. |
| **Changes** | The audit log from 30 minutes before the window to its end: publishes, saves, deploys, endpoint drains, cluster switches, each with how it relates to the service. For a published resource, the listener revision before the change, found by content. |
| **Refused configurations** | NACKs from the proxies, tied to the publish before them. |
| **Live hosts** | The upstream hosts' health now, asked from up to three clients that run the service. |
| **Shield** | Its blocks per minute on the listener before and after the onset, the rules, and upstream 5xx it answered with 403 (these count as 4xx). |
| **Endpoints** (API Discovery) | The endpoints the rise is on. |
| **Attacks** | The attacks Elchi [followed on the service](/observability/threats) in the window. One near the onset is named beside the cause, never as the verdict. |
| **Access lines** | Response flags (`UF`, `UH`, `NR`, `UT`, …), status codes and upstream hosts of the lines with the symptom, from up to two clients. |

The window is the last hour by default and at most six hours. The symptom is 5xx, or 4xx when you ask about 4xx. The whole read takes at most 20 seconds; each source says whether it was read, partly read or unavailable.

To keep the evidence as a record with notes and a status, use **Investigate** on the service: it opens the [incident room](/observability/incidents), which reads the same evidence and also works without AI.

### How a change is judged

A change is ranked by three conditions, never by a point total:

1. it reaches the service;
2. it was made at most 10 minutes before the onset;
3. it fits what is seen: a response flag, a counter, the hosts, a NACK.

**High** confidence needs all three, **medium** the last two. A change that was not made near the onset is never the verdict, however well it fits.

| Verdict | Meaning |
|---|---|
| A change explains it | A change meets the conditions above. |
| No change explains it: the upstream is failing | The rise is real, and no change near it fits. |
| No rise in this window | The symptom did not rise. |
| Too little traffic to tell | Too few requests in the window. |
| No clear cause in the evidence | None of the above. |

### The evidence card

The card is drawn from the evidence itself, never from the model's answer, so a wrong answer never hides it:

- **Evidence · *service***, the verdict, and when it began (*Began 17:08 UTC · 5xx 0.0% → 77.0%*);
- a line of the failing share per minute, with the onset and the suspect changes marked;
- **Likely cause** (or **Changes before it**): up to three changes with their confidence, the reasons and what changed;
- configurations a proxy refused, unhealthy hosts, and the access lines' flags;
- **Read:** and **Not read:** the sources, with the reason one was not read.

### Undo a suspect change

- A published change offers **Open previous version as draft**. It opens the resource in its editor as it was in the listener's revision before the change, unsaved, with the banner *Previous version opened as a draft: as in revision N of the listener* and the fields it puts back. Review it, then **Save & Publish**: the save is recorded as this restore. A version that cannot be put back (a secret, a resource deleted or hidden from you, a body naming resources deleted since, one already as now) says why.
- An endpoint drain links to **Endpoint Control** to enable the address; a cluster switch links to **Cluster Endpoints** to switch back.
- Viewers do not get the draft button.

### Who sees what

Owners and Admins see every change and who made it. Editors and Viewers see only changes to resources they can read, without who made them (the Changes report is for Owners and Admins).

### Requirements

- `VICTORIAMETRICS_URL` on the controller, for the metrics series. The installers set it; see the [configuration reference](./configuration-reference.md#victoriametrics). Without it the card lists *metrics* under **Not read** (*not configured (VICTORIAMETRICS_URL)*), and the series comes from the collector's ClickHouse when that is configured.
- Connected clients that run the service, for the live hosts and the access lines.

### Evidence without a model

`POST /api/v3/ai/triage/evidence` returns the same evidence without asking any model:

```json
{ "project": "<project id>", "service": "billing", "symptom": "5xx",
  "since": "2026-12-18T16:00:00Z", "until": "2026-12-18T17:00:00Z" }
```

`version`, `symptom`, `since`, `until` and `no_clients` (skip the live hosts and access lines) are optional. Any project member may call it; the evidence is what the caller may read. It counts against the analyses' limit (429), answers 404 for a service the caller cannot read, and 400 for a window that ends before it starts or is longer than six hours. It needs no AI gateway.

## Operator notes

A note says what you know and Elchi cannot measure: *drained on purpose for maintenance until 2027-01-10*, *every listener sits behind Cloudflare, which ends TLS*. AI analyses read the notes of what they look at, and teammates see them.

- **Note for AI and teammates** is shown on every resource page (a note on that resource, whatever its version) and on the AI analyzer (the project's note). **Add** or **Edit**, then **Save note**; **Remove** deletes it.
- In an analysis, **Answer as a note** next to an item of *To be sure, it would need* opens the resource's note with that question. The next analysis reads the answer.

| | Resource note | Project note |
|---|---|---|
| Who reads it | Who may see the resource | Project members |
| Who writes it | Who may change the resource (not Viewers) | Owners and Admins |

- At most 500 characters; control and invisible characters are refused.
- A note set with `expires_at` (API) is deleted when it expires.
- Every change is audited (`PUT_OPERATOR_NOTE`, `DELETE_OPERATOR_NOTE`), and notes travel in project [backups](./backup-restore.md).
- API: `GET|PUT|DELETE /api/v3/notes?project=[&collection=&name=]`; `PUT` takes `{project, collection?, name?, text, expires_at?}`, and an empty text removes the note.

## Audit

| Action | Recorded for |
|---|---|
| `AI_ASSIST` | A first question to the assistant, with the page, the gateway and the model. A fault question also records the service and the verdict. |
| `AI_FOLLOW_UP` | A follow-up question, of the assistant or of an analysis. |
| `AI_BUILD` | A build's **Submit**. |
| `AI_TRIAGE` | A call to `POST /api/v3/ai/triage/evidence`. |
| `AI_ANALYZE`, `AI_ANALYZE_LOGS` | Analyses: see [AI-Powered Analysis](./ai-analysis.md). |
| `PUT_OPERATOR_NOTE`, `DELETE_OPERATOR_NOTE` | Operator notes. |

## API

| Route | What it does |
|---|---|
| `POST /api/v3/ai/assist` | A first question: `{project, gateway, model?, page, question, context?, selection?, focus?}`. Streams with `Accept: text/event-stream` (`partial`, `phase`, `triage`, `done`, `error`). |
| `POST /api/v3/ai/conversations/{id}/messages` | A follow-up, as for the analyses. |
| `POST /api/v3/ai/patch-preview`, `POST /api/v3/ai/create-preview` | Check a change to a resource, or a new resource, and return the draft. Nothing is written. |
| `POST /api/v3/ai/build/preview`, `…/build/edit`, `…/build/execute`, `GET …/build/runs/{id}` | The build review, its renames, **Publish now** and **Deploy now**, **Submit** (202 with the run), and the run's steps. |
| `POST /api/v3/ai/triage/evidence` | The fault evidence, without a model. |
