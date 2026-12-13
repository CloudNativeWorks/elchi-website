---
title: "AI Analysis of Envoy Config and Logs (through your AI gateway)"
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
can answer, OpenRouter included (add it as an OpenAI-compatible provider).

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

**AI Analyzer** (the robot button in the header) reviews one resource and answers
a question about it:

1. Pick the **AI gateway** and the **model** (the gateway's default is preselected).
2. Pick a **resource type** and a **resource** of the project.
3. Ask a **question**.
4. Keep **Include what it depends on** on (the default) to send the resources it
   references too.

The answer shows:

- **Answer**: the direct answer to your question.
- **Summary**.
- **Findings**: severity (critical, warning, info), the resource and field path,
  the evidence, and the fix.
- **Suggestions**.
- **Suggested changes**: YAML fragments of the stored resource, with a copy button.
- **To be sure, it would need**.
- **How it was made**: the gateway, the model, and the tokens used, including
  cached ones.

API: `POST /api/v3/ai/analyze` with `{project, gateway, model?, collection,
resource_name, version, question, include_dependencies?}`; `GET
/api/v3/ai/targets?project=` lists the gateways an analysis can use.

## Log analysis

From the **Logs** view, **AI analysis of this page** sends one client's entries of
the current page (at most 500 lines) with the service's listener configuration.
Pick the gateway and model there too. API: `POST /api/v3/ai/analyze-logs` (the
same fields, plus `logs`).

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

Every analysis is recorded in the audit log (`AI_ANALYZE`, `AI_ANALYZE_LOGS`) with
the gateway, model, prompt version and tokens.

:::info[Upgrading from the OpenRouter integration]
The per-project OpenRouter key (Settings → AI) is gone. On the first start after
the upgrade, Elchi removes the stored OpenRouter keys and the old usage
statistics. To keep using OpenRouter, add it as a provider of an AI gateway and
mark that gateway **Use from elchi**.
:::
