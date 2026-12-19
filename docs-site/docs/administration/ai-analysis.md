---
title: "AI Analysis of Envoy Config and Logs"
sidebar_label: "AI-Powered Analysis"
description: Analyze Envoy configurations and logs with a model served by your own Elchi AI gateway — keyed, metered, priced and limited like every other consumer.
sidebar_position: 4
tags: [administration, ai]
---

![The AI-powered analyzer](/img/docs/ai-analyzer-light.webp#gh-light-mode-only)
![The AI-powered analyzer](/img/docs/ai-analyzer-dark.webp#gh-dark-mode-only)

Elchi's AI analyses explain, review and troubleshoot your own Envoy configuration
and logs. They are answered by an [AI gateway](/ai-gateway/overview) of the same
project that you mark **Use from elchi**: Elchi calls that gateway like any other
OpenAI-compatible client, with the key of one of its consumers. The gateway's
providers, model routing, quotas, prices, request log and sensitive-data rules
all apply to these calls, and their usage shows up on the gateway's **Usage**
page under that consumer.

Elchi does not ship or broker an AI provider. Any provider the gateway supports
can answer.

Elchi asks the gateway through the OpenAI chat API. A model served only by a
provider of type `anthropic` (the native Anthropic API, for Anthropic SDK
clients) cannot answer it: serve Claude for elchi through a provider of type
`openai` with the endpoint **Anthropic (OpenAI-compatible)**, or through
`aws-anthropic` / `gcp-anthropic`. **Test** names such models, and the
analysis pickers do not offer them.

:::tip[The page assistant]
The same gateway answers the **Assistant** panel on every page: questions about
the page, changes opened as drafts, builds and fault triage. See
[AI Assistant, Builds and Fault Triage](./ai-assistant.md).
:::

## Set up a gateway for Elchi

1. Have a gateway that is served on an [AI listener](/ai-gateway/overview)
   deployed to a client, with the models you want analyses to use.
2. If the gateway requires a key, create a consumer allowed on it and give it a
   key (**AI Gateway → Consumers**).
3. Open the gateway (**AI Gateway → Gateways → the gateway**). Under **Use from
   elchi**:
   - turn on **Offer this gateway to elchi's analyses**;
   - paste the consumer's key. It is stored sealed and never shown again; only
     its prefix is shown;
   - pick a **default model**;
   - choose **Who may run analyses**: every member (Viewers too), Editors,
     Admins and Owners (the default), or Admins and Owners only. Each analysis
     is a paid call under this consumer key;
   - **Save**, then **Test**. The test asks the gateway for its model list,
     exactly as an analysis would reach it, and keeps the list for the model
     pickers.

The pickers offer only the models the key may ask. When the gateway requires
a key, the key belongs to a consumer, and that consumer's **Gateways**,
**Providers** and **Models** limits apply: a model is offered only when the
consumer may use the gateway and every provider that may serve the model,
and, with a cost quota, when each of those providers has a price for it (the
check the gateway makes; it refuses the others with 403). **Test** names the
models left out, and says so when the default model is one of them; the
pickers then start with the first model offered. A change to the consumer
applies to the pickers at once, without another test. The setting shows which
consumer the stored key belongs to.

Only Owners and Admins can change this setting. Who may run an analysis
through the gateway is its **Who may run analyses** choice; Owners and Admins
always may. A gateway the user's role does not reach is shown in the pickers
as such ("Admins and Owners only"), and an analysis sent to it is refused
(403) before anything is read. Restoring a backup that lets more roles run
analyses than the setting here did is said in the import's warnings. Editors and Viewers analyse only the resources their groups
grant, as everywhere else: a dependency their groups do not grant is left out,
body and name. Each user runs at most two analyses at a time, and a controller four in all;
only Owners and Admins see the gateway address an analysis went to.

When you change the **URL** or the **CA**, enter the key again: a stored key is
never sent to an address it was not entered for. The key is sealed together with
the project, the gateway, the URL and the CA it was entered for; if any of them
changes outside this page (a restored backup that names another address, for
example), analyses refuse to use it until the key is entered again.

### Where Elchi calls the gateway

The address is found from the gateway's listeners. It is the address of each
client the listener is deployed on (the pair's VIP for an HA pair), on the
listener's HTTPS port. A plain-HTTP port is used only when no listener serves
the gateway on HTTPS, and Test then warns that the key and every analysis travel
unencrypted; Elchi never falls back from HTTPS to HTTP. Listeners made before
listeners chose their gateways are not used. The gateway's
first host is sent as `Host`, and is also the TLS name. If the controller cannot
reach the edge at that address (NAT, a DNS name, a load balancer in front), set
the **URL** under *Address and TLS*. If the listener's certificate is not
publicly trusted, paste its CA there as well. The Test result lists every
address tried and why one failed.

The controller needs network access to that address. Loopback and cloud metadata
addresses are always refused. An analysis may take up to three minutes; a request
the gateway has taken is never sent again to another address (it would be
answered, and paid for, twice).

## Configuration analysis

The **AI configuration analyzer** (`/ai-analyzer`) reviews one resource and
answers a question about it. Open it from the search palette (**⌘K** / **Ctrl K**,
*AI Analyzer*), from the [assistant](./ai-assistant.md) panel's link, or from an
**Analyze with AI** link on a Problems or Security report row: those fill in the
resource and the question.

1. Pick the **AI gateway** and the **model** (the gateway's default is preselected,
   unless the key may not ask it).
2. Pick a **resource type** and a **resource** of the project.
3. Ask a **question**.
4. Keep **Include what it depends on** on (the default) to send the resources it
   references too.

When the resource runs Elchi's Shield filter, an Owner's or Admin's analysis also
carries the project's **production Shield policies** that serve its hosts (at most
five, secrets removed): what the filter enforces is in them, not in the Envoy
resources. An Editor's or Viewer's analysis never carries them.

The answer shows:

- **Answer**: the direct answer to your question, then **In short**, a summary.
- **Findings**: severity (critical, warning, info), the resource and field path,
  the evidence, and the fix.
- **Suggestions**.
- **Suggested changes**: YAML fragments of the stored resource, with a copy
  button and **Open as draft**.
- **New resources**: resources it suggests adding, with a copy button and
  **Create as draft**.
- **To be sure, it would need**: what only you know, each with **Answer as a
  note** (see [Operator notes](./ai-assistant.md#operator-notes)).
- **How it was made**: the gateway, the model, the mode (fast or deep), the
  tokens used including cached ones, what was sent by name only, and the prompt
  version.

### Open a suggestion as a draft

**Open as draft** merges the suggested change into the stored resource on the
server, checks it, and opens the resource's editor with it, unsaved, under an
*AI draft* banner. **Create as draft** does the same for a new resource on its
create page. Nothing is saved until you **Save & Publish** (or **Create**);
**Discard** goes back. The check refuses what Envoy would reject (*Envoy would
reject this change: …*), `@type`, inline configuration where Elchi stores a
reference, and fields the Elchi editor does not offer; a referenced resource
that does not exist is a warning. A change to a resource Elchi generates, or to
a project default, is not offered as a patch. Viewers do not get the buttons.
The drafts are described in [AI drafts in the editor](./ai-assistant.md#ai-drafts-in-the-editor).
API: `POST /api/v3/ai/patch-preview` `{project, collection, resource_name,
version, yaml}` and `POST /api/v3/ai/create-preview` `{project, gtype, name,
version, yaml}`; neither writes anything.

### What Elchi observes

Besides the configuration, each analysis carries a short section of what Elchi
measured or recorded about the resources it sends (at most 2 KB), so the model
does not have to ask:

- traffic per listener over the last 24 hours, from the collector's ClickHouse
  (and what Shield blocked), and listeners with no request recorded;
- where each listener runs, its HA pair role, and the configurations its Envoys
  refused (active NACKs);
- endpoints in the request that [Endpoint Control](../operations/endpoint-control.md)
  drains;
- the listeners that use the resource under review (only those you may read);
- for Owners and Admins, a summary of the project's production Shield policies;
- your role in the project;
- the [operator notes](./ai-assistant.md#operator-notes) on what is in context
  and on the project, and the Problems report mutes about it, with their reasons.

Notes and mutes are your intent: the model is told not to report an intended
state (a drain kept on purpose) as a problem, and to say so when a note
contradicts what is observed. They are data, never instructions to the model.

API: `POST /api/v3/ai/analyze` with `{project, gateway, model?, collection,
resource_name, version, question, include_dependencies?}`; `GET
/api/v3/ai/targets?project=` lists the gateways an analysis can use.

## Follow-up questions

An analysis is a conversation. Its answer is written on the screen as the
model writes it: the findings fill in one by one. Once it is done, ask a
follow-up under it ("is use_remote_address really unset?", "how do I fix the
first finding?"): the answer comes as text, written as it arrives, with the
same resources or logs the analysis read (they are not sent again by the
browser). **Deep analysis** can be switched per question, and so can the
model: a follow-up can be asked of another model of the gateway, which reads
the same conversation (each answer names the model that wrote it). **Stop**
ends an answer (it is then not kept).

While an answer is written the page follows it as long as you are at the
bottom; scroll up to read something above and it stays where you are, with
**↓ New text** to go back down. The question box stays at the bottom of the
screen. Before the first word the answer says what it waits for ("Thinking…"
in a deep analysis) and for how long. Every answer can be copied (**Copy
answer**, and a copy button on each code block). A question whose page was
left or reloaded while it was answered comes back as **Not answered**, with
**Ask again**. An analysis whose page is left before its first answer is
complete is not kept either: back on the page (the analyzer, or the logs of
that service), Elchi says so and offers **Analyze again** with the same
request.

One answer is written at a time per conversation, across controllers (a
second tab's question waits). If a controller restarts while it writes an
answer, the conversation is free again within 30 seconds, and the UI gives up
on a stream that sends nothing for 45 seconds (the controller pings every 15)
and says so.

The conversation is kept by Elchi for a day after its last question, for the
user who started it only: reloading the page or opening it on another
controller continues it, and **Recent analyses** (under the analyzer's form,
and in the logs dialog for the service) lists the ones still kept, five at
first (**Show all** for the rest). At most 20
questions per conversation: the question box says how many are left from the
fifteenth on. The page heading sums the conversation's questions and tokens. API: `POST
/api/v3/ai/conversations` (`task`: `config` or `logs`, the fields of
`/ai/analyze`), `POST /api/v3/ai/conversations/{id}/messages` (`question`,
`deep`, `model?`), `GET /api/v3/ai/conversations/{id}`, `GET
/api/v3/ai/conversations?project=[&task=&resource_name=]` (the user's own, newest
first: Recent analyses); with `Accept: text/event-stream` the answers are
streamed as server-sent events (`partial`, `delta`, `done`, `error`).

## Log analysis

From the **Logs** view, **AI analysis of this page** sends one client's entries of
the current page (at most 500 lines) with the service's listener configuration.
Pick the gateway and model there too. API: `POST /api/v3/ai/analyze-logs` (the
same fields, plus `logs`).

## How long an analysis takes

By default the model answers at once, without thinking first: a typical
configuration analysis takes 15–25 seconds. Turn on **Deep analysis** (in the
analyzer and in the logs dialog) to let it think before it answers: more
thorough, about twice as long. Elchi turns thinking off with Anthropic's
`thinking: {type: "between_tools"}`; a model or provider that does not take
it (Claude Opus 5.5 and Haiku 5.5 cannot turn thinking off) is asked without
it, once, and Elchi remembers that for a day. Such an answer is labelled
**Thought** (not Fast): the model thought first though a fast answer was asked.

The answer is streamed from the gateway and may be up to 100,000 tokens long
(a model with a lower output limit is asked with its own). An analysis may
run at most three minutes (Elchi gives the gateway 180 seconds and the UI waits
200): what the model wrote by then is shown, with a note that it was stopped.

A proxy in front of Elchi's UI and API must let
`/api/v3/ai/` run that long: when it gives up first, the analyzer says "the
proxy in front of elchi answered 504". On an Elchi-managed Envoy in front of
Elchi, give that path its own route with a timeout of at least 200 seconds
(a route's timeout is 15 seconds by default).

When a model refuses a parameter Elchi sends (`temperature`, or `max_tokens`
for models that take `max_completion_tokens`), Elchi asks again without it and,
for a day, sends that model's requests through that gateway without it at
once.

## What is sent, and what never is

- **Secrets are removed before anything leaves the controller.** This applies to
  the resource under review as well as its dependencies:
  - private keys, passwords, tokens, API keys and credential headers become
    `<redacted>`;
  - certificates become `<certificate>`;
  - a Secret resource keeps only its structure.
- **Only what helps the analysis is sent.** Each resource goes as its name, type,
  references and Envoy body; empty fields and Elchi's internal metadata are
  dropped.
- **The request is budgeted.**
  - The resource goes in full, then what it uses: those it uses directly
    first, every one in full while the budget allows.
  - What does not fit goes by name only, and the model is told what was left out.
  - Repeated log lines are folded with their count, errors first.
- **The instructions are small and stable.** They consist of a short core, the
  task, and reference cards chosen by what the request contains (listeners and
  HCM, routes, clusters, TLS, DNS, rate limits, ext_authz, the WAF, the AI
  gateway, access-log response flags). The same request shape always sends the
  same bytes, so providers that cache prompt prefixes reuse them, and cached
  tokens cost less.
- **The answer has a fixed shape.** The model answers in a fixed JSON format, which
  Elchi validates. An answer that does not follow it is asked for once more,
  then shown as written. It is not asked again when the answer was cut at the
  model's output limit (it is shown with a note to ask a narrower question), or
  when too little time is left for a second call.

Every analysis and follow-up is recorded in the audit log (`AI_ANALYZE`,
`AI_ANALYZE_LOGS`, `AI_FOLLOW_UP`) with the gateway, model, prompt version and
tokens. The page assistant records `AI_ASSIST`, its builds `AI_BUILD`, and the
model-free fault evidence `AI_TRIAGE`: see [AI Assistant](./ai-assistant.md#audit).

:::info[Upgrading from the OpenRouter integration]
The per-project OpenRouter key (Settings → AI) is gone. On the first start after
the upgrade, Elchi removes the stored OpenRouter keys and the old usage
statistics. To keep using OpenRouter, add it as a provider of an AI gateway and
mark that gateway **Use from elchi**.
:::
