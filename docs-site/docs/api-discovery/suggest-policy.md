---
title: Suggest a Shield Policy
description: "Turn a discovered API inventory into a draft Shield SecurityPolicy, the bridge from Elchi API Discovery to API security enforcement at the Envoy edge."
sidebar_position: 13
tags: [api-discovery, shield]
---

Once [API Discovery](/api-discovery/overview) has observed an API's real traffic,
it knows that API's operations, which ones carry authentication, which return PII,
and how each is scored for risk. **Suggest Policy** turns that knowledge into a
draft [Shield](/shield/overview) `SecurityPolicy` — so you protect an endpoint from
the inventory instead of authoring routes and engines by hand.

This is the bridge between the two halves of the platform: Discovery tells you
*what you have and where the risk is*; Shield *enforces* protections at the edge.
Suggest Policy connects them.

## Where it lives

There are two entry points, both producing the same result — a draft policy handed
to the [Shield policy editor](/shield/ui/policy-editor):

- **From API Discovery** — in the endpoints view, select one or more path groups
  and choose **Suggest Shield Policy**. Discovery builds a draft `SecurityPolicy`
  covering those operations, plus a rationale for each suggested protection.
- **From the Shield editor** — the **Import from Discovery** drawer lets you pick
  discovered endpoints without leaving the policy you are editing; the suggested
  routes and engines are **merged** into it.

## Where the suggestion goes

A host belongs to one policy of the project. The **Suggest Shield Policy** dialog builds the suggestion as it opens and chooses the destination from its hosts:

- **A policy already serves the hosts:** the suggestion is added to that policy, which is preselected. A new policy with the same host could not be saved, so *Create a new policy* is off.
- **The hosts belong to two or more policies:** the protections cannot all go into one of them, nor into a new one. The dialog lists each policy with its hosts: select the endpoints of one policy's hosts and suggest again.
- **No policy serves them:** a new draft policy. If a policy already has the suggested name, the dialog says so; give the draft another name before saving.

A suggested secret (for example a JWT HMAC secret) arrives as a `CHANGE_ME…` placeholder. The editor warns until it is replaced.

## What it suggests

The draft is derived from what Discovery actually observed, so the protections fit
the endpoints:

- **Routes** — one per selected operation (or path group), matched on the
  normalized path and method, mirroring the inventory.
- **Authentication** — where an operation is seen carrying (or expected to carry)
  auth, a matching Shield auth engine is proposed. Endpoints flagged
  `unauthenticated` or `auth_inconsistent` are called out.
- **Data protection** — operations that returned PII get a
  [DLP](/shield/policies/dlp) suggestion (redact the observed categories).
- **Object ownership** — for operations with an `{id}` segment, a JWT
  [`claim_bindings`](/shield/engines/jwt) entry can be proposed that requires the
  verified `sub` claim to equal that path segment — the edge hand-off for
  [BOLA](/api-discovery/consumers-and-enumeration#the-bola-detector).
- **Rate limiting / bot / WAF** — proposed against operations whose risk flags
  (rate anomalies, scanner traffic, injection-style probes) warrant them.

Each suggestion comes with a **rationale** — the risk flag or observation that
prompted it — shown in a panel above the Builder so you can accept, adjust, or drop
it before deploying.

:::info[The suggestion is a starting point, not a finished policy]
The draft is **not persisted server-side** — it opens in the editor as unsaved
work. Review every route and engine, then follow the standard
[rollout](/shield/policies/modes-and-postures): deploy in `mode: detect`, watch
[Security Events](/shield/ui/security-events), and promote to `block` once it's
clean. Positive-security suggestions (an [OpenAPI](/shield/engines/openapi-validation)
allow-list, IP allow-lists) especially need review — they block everything not
explicitly permitted.
:::

## Typical flow

1. Enable Discovery on the listener and let it observe traffic (see
   [API Discovery overview](/api-discovery/overview)).
2. Review the inventory and [risk scoring](/api-discovery/overview); decide which
   endpoints to protect first (usually the highest-exposure, highest-risk ones).
3. Select them and **Suggest Shield Policy** (or **Import from Discovery** inside
   an existing policy).
4. Review the draft and its rationale in the [policy editor](/shield/ui/policy-editor).
5. **Create in staging** in `detect` mode, then **Activate** to publish it to the edges
   (see [Staging and Activate](/shield/staging)); watch, tune, then switch to `block`.

## See also

- [Shield: getting started](/shield/getting-started) — writing and deploying a first policy.
- [Deploying policies to edges](/shield/deployment) — how a saved policy reaches every edge.
- [API Discovery overview](/api-discovery/overview) — how the inventory is built.
