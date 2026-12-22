---
title: "Staging, Activate and the Guard"
sidebar_label: "Staging and Activate"
description: "Every Shield change goes to staging first: edges compare it with production on live traffic, golden requests gate it, Activate promotes it, a guard watches."
sidebar_position: 7.5
---

A Shield change can block traffic that matters. A CRS update can do it too, as one did when a ruleset release blocked every ordinary request. So Shield does not send your edits straight to the edges. Every edit goes to **staging**. What the edges enforce is **production**, and production changes only when you **Activate**.

:::info[Requirements]
Staging, the shadow comparison, the golden-request check and the guard need **elchi-shield v1.5.0 or later** on the edges. The staging report and the guard's decisions are read from **ClickHouse**, the same one the Security Events use. An edge with an older Shield takes production as before, without the checks. The Activate dialog names such edges and asks you to confirm.

The edges write the staging report, their heartbeat and the guard's decisions to four ClickHouse tables of their own: `elchi_shield_stage`, `elchi_shield_stage_diff`, `elchi_shield_activation` and `elchi_shield_guard`. The installers (Docker, standalone and the Helm chart) grant the edges' ClickHouse user what it needs on them. An installation set up before that grant existed gets it at its next upgrade: Docker `upgrade.sh`, standalone `get.sh --upgrade`, or `helm upgrade` for the chart. Until then its edges run staging but report nothing, and the report says *0 edges comparing*.
:::

## Staging and production

These edits change staging:

- saving, restoring or deleting a policy;
- the project defaults;
- the CRS version;
- the golden requests.

Production is a frozen copy of staging, taken when you activated it. The policy list shows both:

> **Production:** activation #7 by alice — 3 applied · 1 pending
> **Staging:** 2 changes not in production &nbsp; [Review and activate]

**Review and activate** lists what staging changes against production:

- policies added, changed or removed (with a side-by-side **Compare**);
- the project defaults;
- the CRS version;
- the golden requests.

Production does not change until you press **Activate** there.

The first time staging is used in a project, production is what the edges already run. Nothing is pushed to the edges because of it.

## What the edges do with staging

Every push carries two sets:

- **Production**, which the edge enforces.
- **Staging**, as a **candidate**. Only the files that differ from production are shipped.

Shield loads the candidate beside production. For each request production decides, Shield also sends the request through the candidate, off the request path, and compares the two verdicts. The candidate never answers a request.

The **Activate** dialog shows the result, summed over the edges:

- requests compared;
- requests the candidate would **newly block**, with the rules that cause it and how many distinct clients sent them;
- requests it would **newly let through**;
- example requests (method, host, path, client). Request bodies are never stored.

Some comparisons cannot be made from what production saw:

| Counted as | When |
|---|---|
| **not comparable** | The candidate needs the request body and production never read it. The body was compressed, cut at a size limit, or rewritten by redaction. |
| **not comparable** | Production's verdict came from a rate limit or a replay check. The candidate is judged against fresh state, so the two cannot be compared. |
| **skipped** | The edge was busy. The comparison queue and its memory are bounded, and requests are skipped rather than slowed down. The dialog shows the skipped share; the figures are then a sample. |

Responses are not compared.

Each edge reports once a minute. Right after a save, an edge still on the previous staging is listed under *Not comparing* as *still on the previous staging*: that is the normal wait, not a fault.

## Golden requests

Golden requests are requests you write down together with what must happen to each:

- **pass**: the request must get through;
- **block**: the request must be blocked.

Before a set serves traffic, each edge sends every golden request through it.

- **Required:** if the request does not get its outcome, the edge refuses the set and keeps running what it runs. The activation's history row shows the edge as *refused*, with the request and the rules.
- **Warn** (the default): the mismatch is reported only.

Two built-in checks always run, golden requests or not:

- **The CRS check.** A set of ordinary requests (browser and API calls, a form post, an OPTIONS preflight) must pass the CRS release that production selects. The check uses a separate engine with the ruleset's default settings, so a policy that is stricter on purpose (for example, GET only) is not refused because of it.
- **The method check.** The methods a policy allows must not be refused by the CRS's method rule.

Golden requests are edited on the **Golden requests** tab and saved to staging like policies. A request has a method, host, path with query, headers, an optional body and an optional client IP (sent as `X-Forwarded-For`). The limits are 200 requests and 64 KiB per body.

### What staging does with each golden request

Each edge that loaded staging also sends every golden request through it and reports the outcome within about a minute of a save (**elchi-shield v1.6.0 or later**). You see it before you activate:

- The **Golden requests** tab has an **On staging** column: *as expected on 3 edges*, or what went wrong, such as *let through on 1 of 3 edges — must be blocked*. *No result yet* means no edge has reported on this staging: it was saved a moment ago, or the edges run an older Shield.
- **Activations → Pending** and the Activate dialog list the requests that do not come out as expected on staging. A **Required** one is also the reason the edges would refuse the set.

A path holds no spaces: write a space as `%20` (for example `/search?q=a%20b`).

## Activate

**Activate** freezes staging and makes it production in one step. It is project-wide: every staged change goes live together — every policy, the project defaults, the golden requests and the CRS version, whoever saved them — on all of the project's connected edges. There is no per-policy activation.

What waits is reviewed on **Activations → Pending**: each change with who saved it and when, **Compare** (a policy's production and staging files side by side, opened on the file that changed), and the live-traffic check. Changes are judged by content: a policy saved again with the content production already runs (v7 over v5, nothing different) is not a change, and the editor says that policy is live. Compare and History show secret values (HMAC and JWT secrets, API keys, passwords, private keys) as a short fingerprint, such as `•••••• (3fa2c1)`: a changed secret still shows as changed, but its value is not on the screen. **Activate N changes** there asks for a short confirmation: what goes live, on how many edges, anything that would stop it (an edge that already knows it would refuse the set, heavy blocking, an older shield), and the way back. A note and the guard's options are folded under *Options*.

Every Shield screen shows what the edges run beside the tabs: the live activation, or how many staged changes are not live yet with a **Review and activate** link to Activations → Pending. The policy editor says whether that policy is live, staged ahead of production, or not live at all. If someone else activated, or staging changed after you opened the dialog, Activate refuses and shows you the current state.

The dialog can ask for decisions:

- **Edges with an older Shield.** They take production without the checks. Tick *Activate on them anyway* to go on.
- **Heavy blocking.** If the edges saw staging newly block 20% or more of the requests they compared, type **I understand** to activate it.
- **The new blocks are intended.** The guard below will not count blocks by the rules you mark.
- **Heavy blocking is expected.** The guard only reports this activation and never reverts it.

An edge that already loaded staging has run its checks on it. If a required golden request or the built-in CRS check fails there, the dialog names the edge and the reason (*1 edge would refuse this set and keep running production*). You can still activate. That edge then keeps the production it runs.

During a one-edge CRS trial, Activate is refused. Promote or roll back the trial first.

## After an activation: the guard

For a while after an edge applies an activation (10 minutes by default), the edge keeps the set it replaced. It sends live traffic through that previous set too, and compares: what does the new set block that the old one let through?

It acts only when **all** of these hold, in **two consecutive minutes**:

- at least 200 requests were compared in the minute;
- at least 2% of what the old set let through is blocked now, and at least 5 requests;
- the newly blocked requests come from at least 10 distinct clients, and at least 5% of the clients seen in that minute.

The criteria can be changed per project. On the **Activations** tab, an Admin uses **Change** next to the mode. The editor takes minutes and percentages; an empty field keeps the default, and **Reset to defaults** clears every field. The API is `PUT /api/v3/shield/guard`. The edges take new criteria with the next activation.

What happens then depends on the mode, set on the **Activations** tab (turning on Revert asks first):

| Mode | What happens |
|---|---|
| **Report** (default) | The edge records *would revert*. Nothing changes. |
| **Revert** | The edge goes back to the previous set at once and refuses the reverted activation's set until a new activation arrives. The control plane then rolls the whole fleet back, but only while production is still that activation and it was not itself a rollback. The rollback appears in the history as made by *shield-guard*. |
| **Off** | No guard. |

:::warning[The guard cannot tell an attack from a breakage]
A rule that stops an attack from many addresses looks, to the guard, like a rule that breaks many customers. Reverting it reopens what you closed.

That is why report is the default. Each *would revert* in the guard's list can be marked **Yes: it broke clients** or **No: expected blocks**. The tab then shows how often the guard was right. Turn Revert on when that record says it should be.
:::

The guard records *insufficient evidence* and never reverts when all traffic comes from one or two addresses. This happens, for example, behind a proxy whose `X-Forwarded-For` Shield is not told to trust. In that case the newly blocked clients cannot be told apart.

:::warning[The client address must come from the connection]
Shield counts clients, applies rate limits and IP rules by the client address. With **Use Remote Address** off on the HTTP connection manager (the Envoy default), Envoy takes that address from the request's own `X-Forwarded-For`. A client can then pick any address it likes: it escapes the rate limit, matches or dodges IP rules, and makes a few machines look like many clients to the guard.

The HCM editor warns about this on a listener with API Security on. For clients that connect directly, turn **Use Remote Address** on. Behind a load balancer, turn it on and set **XFF Num Trusted Hops** to the number of proxies in front, and leave Shield's own `--xff-trusted-hops` at 0: set in both places, every client looks like the load balancer.
:::

A rollback is never watched, so the guard cannot start a chain of reverts.

If Shield restarts or is updated inside the window, the previous set is gone. The guard then records *interrupted*.

The guard's decisions wait on the edge until ClickHouse takes them, so an outage delays them but does not lose them.

## Rollback

Every activation is kept on the **Activations** tab, with:

- who made it and when;
- its note;
- each edge's word on it: *applied*, *refused* (with the reason), *waiting*, *on another activation*, *older Shield* (it does not report) or *offline*.

**Roll back to this** makes an earlier activation's set production again, as a new activation. Staging is not touched.

## Backups

A project backup carries the project's Shield configuration as one set:

- policies with their history;
- golden requests;
- production's sets, the activations and which one is production.

A restore into a project that already has a Shield configuration keeps that one and skips the backup's. Use **Sync** after a restore to send production to the edges.

## Limits

- Staging and production travel in one push of at most 3 MiB of inline content. When both do not fit, the candidate is left out (the dialog says *omitted*) and production still goes out.
- Policy files may not use the directories `candidate/`, `golden/` or `.elchi/`. These hold the staging contract on the edge.
- An edge restored from its last-good copy after a restart has the policy files of that copy but not their data files (as before).

## API

| Method | Path | |
|---|---|---|
| GET | `/api/v3/shield/staging?project=` | production, staging, the changes, each edge's word |
| GET | `/api/v3/shield/staging/report?project=` | the edges' comparison of staging with production |
| POST | `/api/v3/shield/activate` | `{project, expected_activation, expected_staging, note, accept_legacy, expect_heavy, accepted_rules, confirm}` |
| POST | `/api/v3/shield/rollback` | `{project, expected_activation, to, note, accept_legacy}` |
| GET | `/api/v3/shield/activations?project=` | the history; `/activations/:id` adds each edge's word |
| GET / PUT | `/api/v3/shield/golden` | the staged golden requests (YAML) |
| GET / PUT | `/api/v3/shield/guard` | the guard's mode and criteria, the edges' decisions |
| PUT | `/api/v3/shield/guard/events/:event_id` | classify a decision: `breakage`, `expected` or `unsure` |
