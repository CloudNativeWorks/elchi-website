---
title: "Software: Update Envoy, Agent, WAF, AI Gateway"
sidebar_label: "Software"
description: "Move Envoy, elchi-client, elchi-shield and elchi-ai-gateway to a version on selected clients, one by one or in parallel, with stop on failure and put-back."
sidebar_position: 3.5
tags: [operations]
---

**Administration → Software** is where component versions change, for one client or the whole fleet. Pick a component, pick a version the release archive offers, select the clients, install. The page works the same on [Elchi OS](/elchi-os/overview) appliances and on Linux hosts installed with [`elchi-install.sh`](/installation/client/overview). Owners and admins can use it.

It covers four components:

| Component | What an install does |
|---|---|
| **Envoy** | Downloads the version next to the ones the client already has. Nothing restarts; a service moves to it when it is upgraded. |
| **Agent** (`elchi-client`) | The agent restarts. The client leaves the control plane for a few seconds and comes back; the proxies keep serving. |
| **WAF** (`elchi-shield`) | The new WAF loads its rules while the old one still inspects, then takes over: no new request passes uninspected. If the new one cannot start, the old one never stopped. Requests that were open at that moment stay with the old one, which leaves when they end, after 5 minutes at the latest; a request still open then goes on uninspected. Both run side by side meanwhile, which takes memory. Rate-limit counters start again from zero. The WAF is **restarted** instead when the client cannot do this: the WAF it runs or the one it moves to is v1.6.5 or older (so the first update to a newer one, and a move back to an old one, restart), its installer is older (on Elchi OS that comes with the OS release), or memory is short. During a restart requests pass uninspected for a few seconds (with the default WAF filter, which fails open; a filter set to fail closed refuses them). |
| **AI gateway** (`elchi-ai-gateway`) | The gateway restarts, with the extproc engine its binary names. AI requests are refused while it comes back (about 20–50 seconds). |

The client page shows the versions a client runs (Overview → Agent) but no longer changes them.

## How an install runs

1. **Versions.** The table lists what the release index offers and a client can install (the WAF's versions are those an agent release bundles), newest first, with its date and what goes with it ("bundles elchi-shield v1.3.2", "extproc v1.3.0"). For Envoy it says whether this control plane serves the version. Pick one.
2. **Clients.** Each row shows the platform, the connection, what runs now and where it stands against the picked version (on it, older, newer). **Not on <version>** filters to the clients that would change; **Select all not on …** selects them. A client that cannot take the install says why and cannot be selected — offline, already in a running rollout, the component not installed, or a host that needs the one-time upgrade below.
3. **How it rolls.** **At a time** (1–25) is how many clients install at once. **Stop on the first failure** (on by default) starts no further client after one fails — the second member of an HA pair included —; the running ones finish and the rest are reported *not attempted*.
4. **Install** asks once — targets, order, what restarts — then answers at once. The rollout runs on the control plane as a background job; the dialog closes and the page stays usable. Leave it and come back: everything is read from the job.

An HA pair's two members never install at the same time — also across two rollouts: a client whose partner is in a running rollout cannot be picked — and the standby goes first. If the standby fails, the active is not touched.

One rollout takes at most 1000 clients. At most two rollouts run at once on the control plane (each holds a background worker for as long as its clients take); a further one waits **queued** and starts when one ends. A client that went offline while its rollout waited is reported *not attempted*; the others still move.

**Put previous back** restores the binary from before this page first changed it: on Elchi OS the version the OS release ships, on a Linux host the binary that ran before the first install from here (or since the last `elchi-install.sh --upgrade`). After v1 → v2 → v3 from this page it goes back to v1, not v2. On a client this page never changed it does nothing and says so ("nothing to reset").

## On each client

The client's own installer, `elchi-component`, does the work as root, started by the agent as a one-shot systemd unit:

- it reads the release index and checks its signature with the Elchi release key, then the binary's sha256 from that index (the control plane only lists versions; each client verifies what it installs);
- on a Linux host the WAF first validates the host's current policies with the new binary — one that refuses them is never put in place (on Elchi OS a WAF that refuses them does not stay up and is rolled back);
- it keeps the previous binary, restarts the component (the WAF takes over without a restart where it can, see above), and waits until it stays up (its restart count holds for 20 s) and answers its own health check — the same rules as Elchi OS: the agent runs and is neither stopped nor refused by the control plane (an unreachable control plane is not the binary's fault), the WAF's HTTP server answers and its socket for Envoy accepts connections, the AI gateway is ready or has simply not been given a configuration yet;
- a binary that does not stay up is replaced by the previous one, and the step is reported **rolled back**. A failed **Put previous back** puts the binary that ran back on a Linux host (rolled back); on Elchi OS it stays on the release's binary and is reported failed without "rolled back";
- on a Linux host, a change cut off in the middle (the box reboots, the job is killed) is undone before anything else: by `elchi-component-recover.service` at the next boot, before the components start, or by the next request, whichever comes first;
- on a Linux host it keeps its records under `/var/lib/elchi-component` (root-owned; its scratch directory root-only); a binary that `elchi-install.sh --upgrade` replaced since is recognised by its checksum, so **Put previous back** never undoes that upgrade. `elchi-install.sh --upgrade` waits for a move in progress before it replaces the agent;
- it reads a proxy from `/etc/elchi/environment` (`HTTPS_PROXY=…`) and the index from `/etc/elchi/component.conf` (`ELCHI_COMPONENT_INDEX=https://…`, written by the installer when the operator set an https `ELCHI_ARCHIVE_INDEX_URL` of a mirror that also serves `index.json.asc`); otherwise `https://archive.elchi.io/index.json`.

The step's last line is what the client says, shown under **Rollouts** next to the version before and after:

| Exit | Meaning |
|---|---|
| 0 | done |
| 1 | the request stopped unexpectedly, or its unit did not start |
| 2 | refused (input) |
| 3 | verification failed (signature or checksum), or the release index could not be read |
| 4 | not offered (unknown version; on Elchi OS also an AI gateway whose engine is missing), or (Linux) the WAF refused the host's policies |
| 5 | not enough resources (disk) |
| 6 | busy, not installed, or nothing to fall back to |
| 7 | did not start; the previous binary is back (see **Put previous back** above for a failed reset on Elchi OS) |

## Rollouts

The **Rollouts** panel lists the project's ten newest and every rollout still running or queued, refreshing every 5 seconds while one runs (every 30 seconds otherwise). Expand a row for one line per client and step. **Stop** ends a running rollout: no new client or step starts, the running steps finish (a client in the middle of an install still puts its old binary back by itself if the new one does not come up), and the rollout ends *stopped* — unless the stop lands while the last steps run, which then finish normally. A rollout is also a [job](/observability/background-jobs) (`COMPONENT_ROLLOUT`), with its own page.

A client already in a running rollout cannot be added to another one; other clients can roll at the same time. **Stop** on a rollout that is still queued cancels it before it starts. A rollout is not retried from its job page: start it again here (the page checks that none of its clients is busy).

## A Linux host installed before central updates

Hosts installed with an earlier `elchi-install.sh` do not have `elchi-component` yet. The page lists them and gives the command; run it once on each:

```bash
curl -fsSL https://raw.githubusercontent.com/CloudNativeWorks/elchi-archive/main/deploy/client/get.sh | sudo bash -s -- --upgrade
```

`--upgrade` installs `elchi-component`, its request unit and the release key (with `gnupg`, `gpgv` and `file` if missing; a host that cannot install them still gets the helper, and its agent does not offer central updates until they are there) and restarts the agent, which then registers as able to take central updates. The command takes the installer of the newest published `elchi-client` release: it brings `elchi-component` from the first release that ships it (v2.2.1 and earlier do not). The agent offers central updates only on an amd64 host that has `gpgv`, `gpg`, `python3`, `curl` and `file`. Elchi OS appliances get it with the OS release.

An Elchi OS client takes central updates from release 0.9.0 on (its agent,
elchi-client v2.3.0, carries them). An appliance on 0.9.0 or later whose agent
is older was pinned on its console (`system component install`): pins follow OS
upgrades. The page names those clients; run `system component reset
elchi-client` on each console once (an HA pair: the standby first) and the
release's own agent comes back. An appliance on an older release needs an OS
upgrade first.

The control plane may run several controllers: a rollout runs on whichever controller's worker claims it, and its commands reach each client through the controller that holds that client's connection.

## The component helper

The helper (`elchi-component`, its request unit and the release key) does the
moves on a Linux host. Each agent carries the helper of its own release and
reports two numbers at registration: the helper's revision installed on the
host and the one it carries. When the installed one is older, the page names
the client ("runs an older component helper than its agent carries") with a
command for each, pinned to the agent it runs (`--client-version=`), so only
the helper changes: run it once. From then on, an agent install from this
page brings the helper along — the new agent hands it over (as its own user:
it has not passed its health hold yet) and the helper installs itself before
the agent starts again, never over a newer one. When the new agent does not
come up, the helper from before goes back with the previous agent. An
agent without a helper of its own (an older release) leaves the installed
helper as it is. Elchi OS brings its helper with the OS release.

## API

| Call | |
|---|---|
| `GET /api/v3/software/catalog?project=` | the four components' offers and the project's clients with their versions |
| `GET /api/v3/software/envoy?project=` | the Envoy versions each connected client holds |
| `POST /api/v3/software/rollouts` | `{project, client_ids, steps:[{component, action: install\|reset, version}], concurrency, stop_on_failure}` → `202 {job_id}`; `409 {job_id, busy_client_ids}` when a client (or its HA partner) is in a running rollout — the ids that one rollout holds; `409 {message}` while another rollout of the project is being started (try again) |
| `POST /api/v3/software/rollouts/{job_id}/stop?project=` | stop a running rollout (`202 {stop_requested}`), or cancel a queued one (`202 {cancelled: true}`) |
